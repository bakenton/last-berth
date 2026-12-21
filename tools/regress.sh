#!/bin/bash
# LAST BERTH — регресс одной командой.
#   bash tools/regress.sh smoke            один сквозной сценарий (~1 мин)
#   bash tools/regress.sh full             все живые сценарии + боты; дробится по бюджету вызова, см. --resume
#   bash tools/regress.sh pw24 pw26 sim    только указанные (fuzz — бот-хаос по ядру, входит в full)
# Флаги: --quiet (зелёные — одно слово, красные — подробно), --shots (скриншоты ложатся в work/.run/*.png), --resume (продолжить прерванный full), --fresh (work из live/index.html
#        заново — правки core/ui в work будут потеряны), --rebaseline (записать текущие цифры ботов как эталон)
# Вывод: одна строка на сценарий; при падении — до 10 упавших проверок. Полные логи: work/logs/<имя>.log
# Бутстрап идемпотентен: work/ (live.html, core.js, ui.js, page.html). Playwright и Chromium — из node_modules репозитория
# (один раз: npm i && npx playwright install chromium). Работает в Linux и в Git Bash на Windows.
# Переменные: LB_WORK (рабочая папка), LB_CHROMIUM (свой браузер), PYTHON (интерпретатор), BUDGET (секунд на вызов, 0 = без лимита).
set -u
T="$(cd "$(dirname "$0")" && pwd)"; LB="$(dirname "$T")"; W="${LB_WORK:-$LB/work}"
R="$W/.run"; LOG="$W/logs"; ST="$LOG/full.state"; BUDGET=${BUDGET:-0}; T0=$(date +%s)
# python: PYTHON, иначе python3, иначе py -3 (на Windows python3 — заглушка магазина); вывод и файлы — utf-8
if [ -n "${PYTHON:-}" ]; then PY="$PYTHON"; elif python3 -c 1 2>/dev/null; then PY=python3; else PY="py -3"; fi
export PYTHONUTF8=1 PYTHONIOENCODING=utf-8
command -v node >/dev/null || PATH="/c/Program Files/nodejs:$PATH"
np() { if command -v cygpath >/dev/null; then cygpath -m "$1"; else echo "$1"; fi; }   # путь в виде, который понимает node
# Живые сценарии (full). Правка списка — после решения по аудиту (last-berth/AUDIT.md).
# v4.35 (16.10): сценарии переведены на новый интерфейс (окна, вкладки, тосты); убраны из full, т.к. проверяют удалённое:
#   pw15 (док и рейка), pw16 и pw17 (пролог), pw23 (шесть вступительных карточек), pw34 (знак кольца, #nofree, рейка, телефон F-01..F-08),
#   pw35 (панель флота с полосами v4.17 — заменена окном мира и вкладкой Fleet), pw39 (журнал, ячейка Земли, док у подвала). Файлы не удалены.
FULL="smoke fuzz pw9 pw13 pw18 pw19 pw20 pw21 pw22 pw24 pw25 pw26 pw27 pw28 pw29 pw30 pw31 pw32 pw33 pw36 pw37 pw38 pw40 pw41 pw43 pw44 pw46 pw47 pw48 pw49 pw50 pw51 pw52 pw53 pw54 pw55 pw56 pw57 pw58 pw59 pw60 pw61 pw62 pw63 pw64 pw65 pw66 pw67 pw68 pw69 pw70 pw71 pw72 pw73 pw74 pw75 pw76 pw79 pw80 pw81 pw82 pw83 pw84 pw85 pw86 pw87 pw88 pwalx sim"
SIM_ARGS="4500 11,22,33,44,55,66,77,88"   # F-20: to the Night and past it — a style is judged by whether the ark sails
SHOTS=0 RESUME=0 FRESH=0 REBASE=0 QUIET=0 NAMES=()
for a in "$@"; do case "$a" in
  --shots) SHOTS=1;; --resume) RESUME=1;; --fresh) FRESH=1;; --rebaseline) REBASE=1;; --quiet) QUIET=1;;
  smoke) NAMES+=(smoke);; full) MODE=full; NAMES+=($FULL);; -h|--help) sed -n 2,11p "$0"; exit 0;;
  *) NAMES+=("$a");; esac; done
[ ${#NAMES[@]} -eq 0 ] && { sed -n 2,11p "$0"; exit 2; }
MODE=${MODE:-list}
mkdir -p "$W" "$LOG" "$R"

# ---------- бутстрап ----------
$PY - "$LB/live/index.html" "$W" "$FRESH" <<'PY' || exit 1
import sys,os,re,shutil
src,W,fresh=sys.argv[1],sys.argv[2],sys.argv[3]=='1'
L=os.path.join(W,'live.html'); cut=lambda s:re.findall(r'<script>\n(.*?)</script>',s,re.S)
rd=lambda p:open(p,encoding='utf-8').read()
def reset():
    shutil.copyfile(src,L); b=cut(rd(L)); assert len(b)==2,'live.html: ждал два <script> (core, ui)'
    for n,x in zip(('core.js','ui.js'),b): open(os.path.join(W,n),'w',encoding='utf-8').write(x)
have=all(os.path.exists(os.path.join(W,n)) for n in ('live.html','core.js','ui.js'))
if fresh or not have: reset(); sys.exit()
if rd(src)!=rd(L):
    b=cut(rd(L)); clean=b==[rd(os.path.join(W,'core.js')),rd(os.path.join(W,'ui.js'))]
    if clean: reset(); print('work: live.html обновлён из live/index.html')
    else: print('WARN: live/index.html отличается от work/live.html, а в work есть правки core/ui — сверь; --fresh сбросит правки')
PY
for f in new-texts.tsv changed-texts.tsv; do [ -f "$W/$f" ] || : > "$W/$f"; done
( cd "$W" && node --check core.js && node --check ui.js && $PY "$T/build.py" ) > "$LOG/build.log" 2>&1 \
  || { echo "BUILD FAIL — $(tail -3 "$LOG/build.log" | tr '\n' ' ')"; exit 1; }
grep -q "added 0 · already baked 0 · changed 0" "$LOG/build.log" || echo "build: $(tail -1 "$LOG/build.log")"
# MAP.md — оглавление кода; пересобирается, только если core.js/ui.js новее
[ "$W" = "$LB/work" ] && { [ "$W/core.js" -nt "$LB/MAP.md" ] || [ "$W/ui.js" -nt "$LB/MAP.md" ]; } && $PY "$T/map.py" "$W" | tr -d '\r' > "$LB/MAP.md"

# статика: ESLint (no-undef и др.) и тексты (паритет, круговой тест); ошибка = стоп до браузера. Подробности: node tools/lint.js --all · node tools/texts-check.js
if [ -d "$LB/node_modules/eslint" ]; then
  sl=$(node "$(np "$T")/lint.js" "$(np "$W")" 2>&1); sr=$?
  st=$(node "$(np "$T")/texts-check.js" "$(np "$W")/page.html" 2>&1); sx=$?
  if [ $sr -ne 0 ] || [ $sx -ne 0 ]; then echo "STATIC FAIL"; [ $sr -ne 0 ] && echo "$sl" | head -15; [ $sx -ne 0 ] && echo "$st" | grep -v '^  warn' | head -15; exit 1; fi
  echo "static OK — $(echo "$sl" | head -1 | cut -c1-70) · $(echo "$st" | head -1 | cut -c1-70)"
else echo "static: пропущено — нет eslint (npm i)"; fi

need_browser=0; for n in "${NAMES[@]}"; do [ "$n" != sim ] && [ "$n" != fuzz ] && need_browser=1; done
if [ $need_browser = 1 ]; then
  ( cd "$LB" && node -e "require('playwright')" ) 2>/dev/null || { echo "RUNTIME FAIL — нет playwright: в корне репозитория npm i && npx playwright install chromium"; exit 1; }
  cat > "$R/pw-shim.js" <<JS
// generated by regress.sh: playwright from the repository's node_modules; screenshots are no-ops unless --shots
// the game takes its first language from the browser: scenarios expect English on any machine unless they ask for a locale themselves
const pw=require('$(np "$LB")/node_modules/playwright'); const L=pw.chromium.launch.bind(pw.chromium);
const wrap=p=>{ if(!process.env.LB_SHOTS){ p.screenshot=async()=>Buffer.alloc(0) } return p };
pw.chromium.launch=async(o={})=>{ const b=await L(o);
  const np=b.newPage.bind(b); b.newPage=async(o={})=>wrap(await np({locale:'en-US',...o}));
  const nc=b.newContext.bind(b); b.newContext=async(o={})=>{ const c=await nc({locale:'en-US',...o}); const cp=c.newPage.bind(c); c.newPage=async(...x)=>wrap(await cp(...x)); return c };
  return b };
module.exports=pw;
JS
  # сценарии ждут плоскую папку (pw11.js, fonts-local.css рядом) — копии в work/.run; пути берутся из LB_WORK / LB_PLAYWRIGHT
  for f in "$T"/pw*.js "$T"/smoke.js; do [ -f "$f" ] || continue; cmp -s "$f" "$R/$(basename "$f")" || cp "$f" "$R/"; done
  cmp -s "$T/fonts-local.css" "$R/fonts-local.css" || cp "$T/fonts-local.css" "$R/"
fi

# ---------- прогон ----------
# free-form сценарии (без PASS/FAIL) проверяются по tools/regress-expect.tsv: имя \t описание \t регэксп по логу
judge() {  # $1 name, $2 log, $3 exit code → печатает строку итога и до 10 упавших
  local n=$1 f=$2 rc=$3
  if grep -qE '^(PASS|FAIL) ' "$f"; then
    local p=$(grep -c '^PASS ' "$f") t=$(grep -cE '^(PASS|FAIL|ERROR) ' "$f")
    local was=$(grep "^$n " "$LOG/counts" 2>/dev/null | tail -1 | cut -d' ' -f2); was=${was:-0}; case " ${COUNTS_RESET:-} " in *" $n "*) was=0;; esac   # COUNTS_RESET="pw46" — сброс базы проверок, когда правило ушло и проверку убрали (назвать в отчёте)
    if [ "$p" = "$t" ] && [ "$rc" = 0 ] && [ "$t" -ge "$was" ]; then echo "$n $p/$t PASS"; echo "$n $t" >> "$LOG/counts"
    else echo "$n $p/$t FAIL"; grep -E '^(FAIL|ERROR) ' "$f" | head -10 | cut -c1-200 | sed 's/^/  /'
      [ "$t" -lt "$was" ] && echo "  проверок $t, в прошлом зелёном прогоне было $was — сценарий оборвался раньше"
      [ "$rc" != 0 ] && echo "  exit $rc: $(grep -m2 -E '(Error|Timeout|exceeded|ERR_|waiting for)' "$f" | tr '\n' ' ' | cut -c1-200)"; fi
  else
    $PY - "$n" "$f" "$rc" "$T/regress-expect.tsv" <<'PY'
import sys,re
def crash(log):
    L=[x.strip() for x in log.splitlines() if re.search(r'(Error|Timeout|exceeded|ERR_|waiting for)',x)]
    return ' | '.join(L[:2])[:200] or ' | '.join(log.strip().splitlines()[-2:])[:200]
n,f,rc,ex=sys.argv[1:]; log=open(f,encoding='utf-8',errors='replace').read()
rules=[l.rstrip('\n').split('\t') for l in open(ex,encoding='utf-8') if l.startswith(n+'\t')]
fails=[]
if rc!='0': fails.append('exit %s: %s'%(rc,crash(log)))
for r in rules:
    d,rx=r[1],r[2]; k=int(r[3]) if len(r)>3 and r[3] else 1
    if rx.startswith('!'):
        if re.search(rx[1:],log,re.M): fails.append(d)
    elif len(re.findall(rx,log,re.M))<k: fails.append(d)
if not rules: fails.append('нет правил в tools/regress-expect.tsv')
t=len(rules)+1; p=max(0,t-len(fails))
print('%s %d/%d %s'%(n,p,t,'PASS' if not fails else 'FAIL'))
for x in fails[:10]: print('  '+x[:200])
PY
  fi
}
run_fuzz() {  # бот-хаос по ядру: случайные действия + инварианты (NaN, отрицательные запасы, исключения)
  ( cd "$W" && timeout 120 node "$T/fuzz.js" core.js 2000 ) > "$LOG/fuzz.log" 2>&1; local rc=$?
  if [ $rc = 0 ]; then echo "fuzz PASS — $(tail -1 "$LOG/fuzz.log")"; else echo "fuzz FAIL — $(grep -m1 FAIL "$LOG/fuzz.log" | cut -c1-120)"; grep -A3 -m2 '^FAIL' "$LOG/fuzz.log" | cut -c1-200; fi
}
run_sim() {
  ( cd "$W" && timeout 170 node "$T/sim.js" core.js $SIM_ARGS ) > "$LOG/sim.log" 2>&1; local rc=$?
  $PY - "$LOG/sim.log" "$rc" "$T/sim-baseline.tsv" "$REBASE" <<'PY'
import sys,os
f,rc,base,reb=sys.argv[1:]; L=open(f).read().splitlines()
if rc!='0' or len(L)<6: print('sim FAIL exit',rc,'—',' | '.join(L[-2:])[:200]); sys.exit()
hd=L[1].split('\t'); body=[r for r in L[2:] if r.strip()]; rows={r.split('\t')[0]:dict(zip(hd,r.split('\t'))) for r in body}
def let(b):
    a,n=map(int,rows[b]['alive'].split('/')); return 'L' if a==0 else ('W' if 2*a>=n else '?')
# F-20 (Nikita, 05.10; 06.10): idle and greedy are the floor and must lose; the ark runner must sail on at least half the seeds; rush/serial are reported only
sail=lambda b:int(rows[b]['sailed'].split('/')[0]); n=int(rows['idle']['alive'].split('/')[1])
styles=[b for b in rows if b=='ark']
floor=all(sail(b)==0 and rows[b]['alive'].startswith('0/') for b in ('idle','greedy') if b in rows)
weak=[b for b in styles if 2*sail(b)<n]
inv=floor and not weak
cur='\n'.join([L[1]]+body)+'\n'
if reb=='1' or not os.path.exists(base): open(base,'w',newline='\n').write(cur); note='эталон записан'
else:
    B=open(base).read(); note='= эталон' if B==cur else 'ОТЛИЧАЕТСЯ от эталона (diff: work/logs/sim.log vs tools/sim-baseline.tsv)'
st='FAIL' if 'ОТЛИЧ' in note else 'PASS'
print('sim %s  ушли на ковчеге: %s · %s · инвариант %s'%(st,' '.join('%s %s'%(b,rows[b]['sailed']) for b in rows),note,
      'OK' if inv else 'НЕ выполнен ('+('пол не держится' if not floor else 'не доходят: '+', '.join(weak))+')'))
PY
}
run_one() {  # $1 name → строка итога в stdout
  local n=$1
  if [ "$n" = sim ]; then run_sim; return; fi
  if [ "$n" = fuzz ]; then run_fuzz; return; fi
  [ -f "$R/$n.js" ] || { echo "$n ? нет tools/$n.js"; return; }
  local t1=$(date +%s)
  ( cd "$R" && LB_WORK="$(np "$W")" LB_PLAYWRIGHT="$(np "$R/pw-shim.js")" LB_SHOTS=$([ $SHOTS = 1 ] && echo 1) timeout $([ "$n" = pw41 ] && echo 300 || { [ "$n" = pw87 ] && echo 600 || { [ "$n" = pw88 ] && echo 300 || { [ "$n" = pw62 ] && echo 900 || echo 165; }; }; }) node "$n.js" ) > "$LOG/$n.log" 2>&1; local rc=$?
  echo "$n $(( $(date +%s)-t1 ))" >> "$LOG/durations"
  judge "$n" "$LOG/$n.log" "$rc"
}
est() { local d=$(grep "^$1 " "$LOG/durations" 2>/dev/null | tail -1 | cut -d' ' -f2); echo "${d:-40}"; }

if [ "$MODE" = full ]; then
  [ $RESUME = 1 ] || : > "$ST"
  for n in "${NAMES[@]}"; do
    grep -q "^$n " "$ST" 2>/dev/null && continue
    if [ "$BUDGET" -gt 0 ] && [ $(( $(date +%s)-T0+$(est "$n") )) -gt "$BUDGET" ]; then
      echo "full: готово $(grep -c '^[^ ]' "$ST")/${#NAMES[@]} — бюджет вызова исчерпан, продолжить: bash tools/regress.sh full --resume"; exit 3; fi
    run_one "$n" >> "$ST"
  done
  # итог: считаются строки сценариев (с начала строки), не строки подробностей
  if [ $QUIET = 1 ]; then grep -v '^[^ ]* [0-9]*/[0-9]* PASS' "$ST"; echo "full: $(grep -c '^[^ ].* PASS' "$ST") PASS · $(grep -c '^[^ ].* FAIL' "$ST") FAIL"; else cat "$ST"; fi; ! grep -q "FAIL" "$ST"
else
  bad=0; for n in "${NAMES[@]}"; do out=$(run_one "$n"); if [ $QUIET = 1 ] && echo "$out" | head -1 | grep -q ' PASS'; then echo "$(echo "$out" | head -1 | cut -d' ' -f1) PASS"; else echo "$out"; fi; echo "$out" | head -1 | grep -q FAIL && bad=1; done; exit $bad
fi
