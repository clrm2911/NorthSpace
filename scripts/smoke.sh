#!/usr/bin/env bash
# Prueba de humo del API v1 con curl (spec §6). Corte A: auth, espacios y fuentes.
# Uso: scripts/smoke.sh [URL base]   (por defecto http://localhost:3000/api/v1, con `npm run dev` corriendo)
# Requiere curl y node. Crea dos usuarios smoke.*@example.com que quedan en la BD (no hay endpoint para borrarlos).
set -uo pipefail

BASE="${1:-http://localhost:3000/api/v1}"
DIR="$(mktemp -d)"
trap 'rm -rf "$DIR"' EXIT
node "$(dirname "$0")/fixtures.mjs" "$DIR" >/dev/null

fallos=0
STATUS="" BODY=""

# req MÉTODO RUTA [TOKEN] [JSON]  |  upload ESPACIO TOKEN ARCHIVO   → deja STATUS y BODY
req() {
  local args=(-s -o "$DIR/body" -w '%{http_code}' -X "$1" "$BASE$2")
  [[ -n "${3:-}" ]] && args+=(-H "authorization: Bearer $3")
  [[ -n "${4:-}" ]] && args+=(-H 'content-type: application/json' --data "$4")
  STATUS=$(curl "${args[@]}"); BODY=$(cat "$DIR/body")
}
upload() {
  STATUS=$(curl -s -o "$DIR/body" -w '%{http_code}' -X POST "$BASE/espacios/$1/fuentes" -H "authorization: Bearer $2" -F "archivo=@$DIR/$3")
  BODY=$(cat "$DIR/body")
}
# campo RUTA.CON.PUNTOS del JSON en BODY (sin jq)
campo() {
  node -e 'const v=process.argv[1].split(".").reduce((o,k)=>o?.[k],JSON.parse(process.argv[2]));console.log(typeof v==="object"?JSON.stringify(v):v)' "$1" "$BODY"
}
# check DESCRIPCIÓN STATUS_ESPERADO [CAMPO VALOR_ESPERADO]
check() {
  local ok=1 extra=""
  [[ "$STATUS" == "$2" ]] || ok=0
  if [[ $ok == 1 && -n "${3:-}" ]]; then
    local real; real=$(campo "$3")
    [[ "$real" == "$4" ]] || { ok=0; extra=" ($3=$real, se esperaba $4)"; }
  fi
  if [[ $ok == 1 ]]; then echo "✓ $1"; else echo "✗ $1 → HTTP $STATUS$extra: ${BODY:0:200}"; fallos=$((fallos + 1)); fi
}

sello="$(date +%s)$RANDOM"
EA="smoke.a.$sello@example.com"; EB="smoke.b.$sello@example.com"
PASS="clave-segura-1"

echo "== Auth ($BASE)"
req POST /auth/register "" "{\"email\":\"$EA\",\"password\":\"$PASS\",\"name\":\"Smoke A\"}"; check "register A" 201
req POST /auth/register "" "{\"email\":\"${EA^^}\",\"password\":\"$PASS\",\"name\":\"Otro\"}"; check "register correo repetido (mayúsculas) → 409" 409 error.codigo EMAIL_YA_REGISTRADO
req POST /auth/register "" "{\"email\":\"$EB\",\"password\":\"$PASS\",\"name\":\"Smoke B\"}"; check "register B" 201
TB=$(campo accessToken)
req POST /auth/login "" "{\"email\":\"$EA\",\"password\":\"$PASS\"}"; check "login A" 200
TA=$(campo accessToken)
req POST /auth/login "" "{\"email\":\"$EA\",\"password\":\"incorrecta\"}"; check "login con clave mala → 401" 401 error.codigo NO_AUTENTICADO
req GET /auth/me "$TA"; check "me" 200 email "$EA"
req GET /auth/me; check "me sin token → 401" 401

echo "== Espacios"
req POST /espacios "$TA" '{"nombre":"Compiladores","materia":"Ingeniería de Sistemas"}'; check "crear espacio" 201 fuentesCount 0
E=$(campo id)
req POST /espacios "$TA" '{"nombre":""}'; check "nombre vacío → 400" 400 error.codigo VALIDACION
req GET /espacios "$TA"; check "listar espacios" 200 0.id "$E"
req GET "/espacios/$E" "$TB"; check "B ve el espacio de A → 404" 404 error.codigo NO_ENCONTRADO
req GET /espacios/no-es-uuid "$TA"; check "id no-UUID → 404" 404
req PATCH "/espacios/$E" "$TA" '{"nombre":"Compiladores II"}'; check "renombrar" 200 nombre "Compiladores II"

echo "== Fuentes"
upload "$E" "$TA" apuntes.txt; check "subir TXT → listo" 202 estado listo
upload "$E" "$TA" analisis-lexico.pdf; check "subir PDF → listo" 202 estado listo
FP=$(campo id)
upload "$E" "$TA" escaneado.pdf; check "PDF sin texto → error" 202 estado error
upload "$E" "$TA" programa.exe; check "tipo no soportado → 415" 415 error.codigo TIPO_NO_SOPORTADO
upload "$E" "$TA" grande.txt; check "archivo > límite → 413" 413 error.codigo ARCHIVO_MUY_GRANDE
upload "$E" "$TB" apuntes.txt; check "B sube al espacio de A → 404" 404
req GET "/espacios/$E/fuentes" "$TA"; check "listar fuentes" 200 1.nombreArchivo analisis-lexico.pdf
req GET "/espacios/$E" "$TA"; check "detalle con fuentes" 200 fuentesCount 3
req DELETE "/fuentes/$FP" "$TB"; check "B borra fuente de A → 404" 404
req DELETE "/fuentes/$FP" "$TA"; check "borrar fuente" 204
req DELETE "/espacios/$E" "$TA"; check "borrar espacio" 204
req GET "/espacios/$E" "$TA"; check "espacio borrado → 404" 404

echo
if [[ $fallos == 0 ]]; then echo "OK: todo en verde"; else echo "FALLARON $fallos"; fi
exit $(( fallos > 0 ))
