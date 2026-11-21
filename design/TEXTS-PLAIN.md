# Простой английский: фаза 1 (документ на одобрение)

Версия 22.11.2026, сборка main (v5.44). **Игра не тронута**: `work/*.tsv`, `core.js`, `ui.js`, лист, Notion, `play/` не менялись. Всё ниже — предложение; применять только после «да» Никиты.

Повод: тестер v5.42 бросил игру из-за текста (`design/PLAYTEST-tester-22.11.md`, п. 4): «larder… вижу впервые… надо на человекочитаемый… видно что аишка писала». Никита 22.11: «Да, текста надо править».

Приложение: `design/TEXTS-PLAIN-rows.tsv` — все 1411 строк с уровнем (`30min` / `later` / `terminal`), классом (G1–G4, ok), найденным жаргоном и EN. Это рабочий список для фазы 2; уровень и класс — мои оценки, ошибочные поправляются прямо в файле.

## 1. Как собрана выборка

**Строки.** `node tools/texts-ja-export.js` (берёт `lb-texts` из сборки, оставляет ключи, которые есть в коде; `texts/ja/src.tsv` после прогона откатил, в коммит не входит). Итого **1411 строк**: UI 1084, LOG 150, MSG 130, VOICE 43, RES 4. Не вошли 528 строк листа, которых код не вызывает (471 UI, 17 MSG, 40 GUIDE) — их игрок не увидит. RU брал через `tools/texts-find.js` (тот же `lb-texts`; `work/*.html` напрямую не читал).

**Что «первые 30 минут».** Путь игрока восстановил по коду, а не по замеру: порядок подсказок помощника `TMSG` в `work/ui.js` (m0 → m1 → m2 → m3 → m4 → m8 → mM → mO → m9 → m10 → m11 → m12 → m14 → m15 → m17 → m16) и проводник `tools/pw-tut.js` (идёт до шага 11, затем ждёт конца гида). Туда вошло всё, что эти шаги показывают или открывают:

- окно запуска и меню (`open.c1–c6`, `mn_*`), помощник (`tut_*`);
- плитки ресурсов, их подсказки (`c*`) и разбор потока (`fl_*`);
- вкладки Earth, Worlds, Yard, Fleet, Tech;
- окна мира: свободный, колония, works, выработанный (`u_*`, `h_world/free/works_*`);
- тревоги `a_*` и `u_a*`, предупреждения событий, причины отказа кнопок (MSG), приказы смены (`ord_*`);
- журнал первых событий (запуск, посадка, доставка, смена 1) и голоса (`VOICE`) к ним.

**Уровень B («позже»).** Ковчег, Ночь, дверь, хабы, наборы машин, мятеж, взлом, настройки. Их показывает та же гид-цепочка (`m18–m28`), но после первого часа.

**Терминал запуска (`tm_*`, 137 строк).** Игровая имитация консоли: это декорация, а не интерфейс, правке не подлежит (из жаргона там лишь `pods/capsules` и `yards` в 5 строках — они совпадают с игровыми терминами).

**Что это не:** живой прогон не делал. Оценка «первые 30 минут» завышена: 867 строк — всё, что игрок *может* увидеть, а не то, что увидит каждый. Короткие подписи без жаргона (498 строк) переписывать не надо — см. раздел 6.

| Таблица | 30 мин | позже | терминал | всего |
|---|---|---|---|---|
| UI | 650 | 297 | 137 | 1084 |
| LOG | 101 | 49 | — | 150 |
| MSG | 85 | 45 | — | 130 |
| VOICE | 27 | 16 | — | 43 |
| RES | 4 | — | — | 4 |
| **Итого** | **867** | **407** | **137** | **1411** |

## 2. Словарь: одна вещь — одно слово

Каноническое слово берётся с плитки или кнопки, где оно уже стоит. Числа — строк EN, где слово встречается (в скобках — из них в первых 30 минутах). Одна строка может содержать несколько слов.

| Вещь | Канон | Что встречается сейчас | RU |
|---|---|---|---|
| еда | **Food** (см. вопрос 1) | rations 41 (33) · food 5 (5) · larder 8 (5) · stores 9 (6) | **Еда.** Сейчас: провизия 18, рацион 22, склад/кладовые 20, паёк 3, еда 3 — всё в «еда» |
| люди | **People** | hands 22 (18) · population / `{pop}` 9 · survivors 3 · souls 1 | **Люди.** Убрать «руки» (17 строк RU) и «душ». Экипаж и поселенцы остаются только как роли (см. ниже) |
| экипаж | **Crew** (люди на судне) | crew 31 | экипаж — уже единообразно |
| поселенцы | **Settlers** (люди, летящие основать колонию) | settlers 20 | поселенцы — ок |
| судно | **Ship** (см. вопрос 2) | hull 209 (158) · ship 15 (5) | **Судно.** Сейчас в RU «корпус» 102 строки, «судно» 103, «корабль» 2 — свести к «судно» (так же в `design/LORE.md`) |
| класс судна | Courier / Hauler / Freighter | 47, везде одинаково | остаётся |
| топливо, металл, детали | Fuel, Metal, Parts | единообразно (плитки) | остаётся |
| мир / колония | **World** — место на карте; **colony** — мир, где живут люди | settlement 8 (8) | settlement → colony |
| рейс | **Trip** (существительное), **fly** (глагол) | crossing 8 · run 33 · flight 22 · sail 17 · trip 3 | рейс. «Перелёт»/«переход» → «рейс». `sail` оставить только для ковчега |
| залежь | **Deposit** | seam 27 (21) · deposit 3 · stock 4 | залежь. «Жила мертва» → «залежь исчерпана» |
| расход Земли | **Uses** («Earth uses {n} a year») | burn 19 (17) · eat 8 | тратит / расходует. «Жжёт» убрать |
| улучшение мира | **Upgrade**, уровень N | kit 11 · package 6 · machines 20 · tier 18 · upgrade 5 | улучшение, уровень N. «Набор», «пакет», «машины» → одно слово |
| где ждёт судно | **Waiting at Earth** | pier 32 (19) · dock 16 · yard 38 (32) | «ждёт на Земле». «Пирс», «причал» (40 строк RU) убрать. «Yard» остаётся названием вкладки |
| вместимость | **Capacity** | hold 35 · cap 3 · capacity 1 | вместимость |
| пульт | **HELM** | Helm 43 · Desk 5 · Institute 1 | пульт (48 строк RU). «Стол», «Институт» убрать (см. раздел 6) |

**Остаётся как имена мира, не трогать:** Night, Ark, ring (кольца 1–N), HELM, Generation I–VII, Drive N, Earth, Yard / Fleet / Tech / Worlds / Ark (вкладки), Hermes / Sisyphus / Atlas, Eos…Nyx (доли), Courier / Hauler / Freighter, Exchange, Hub, Convoy, Wake / Sleep on, hack / SERPENT / HIVE.

**Сомнительные — рекомендация:**

| Слово | Строк | Рекомендация |
|---|---|---|
| line (линия мира) | 115 | Оставить: это механика. Определить один раз в первой подсказке: «line — the regular route between a world and Earth». Не писать «run», «carry route», «feeds» |
| chart (verb) / charted | 38 | **Заменить на survey** (кнопка уже называется Survey). Существительное chart → map |
| works / industrial world | 35 + 7 | **Factory** (RU «завод» уже стоит). Вопрос 3 |
| drive programme | 19 (13) | **Drive research**: понятнее B1 и совпадает с вкладкой Tech. «Programme» — BrE и абстрактно. Вопрос 4 |
| shift | 38 | Оставить (B1: рабочая смена), один раз объяснить: «a shift is 80 years» |
| evacuate / lift | 24 | Evacuate оставить; «lift / lifted off» → evacuate / evacuated |
| pod / capsule / hex / hive | 38 | Ковчег (уровень B). Один термин: **pod**; hive/hex остаются как название экрана |
| convoy, hub, exchange | 33 / — / — | Оставить: короткие, понятные, механики |

## 3. Список жаргона

Строк EN с термином. «30» — из них в первых 30 минутах. Ключи по звёздочке — в первых 30 минутах. Полный список — в `TEXTS-PLAIN-rows.tsv`, колонка `jargon`.

| Термин | Всего | 30 | Ключи (`*` = 30 минут) |
|---|---|---|---|
| larder | 8 | 5 | LOG.shift_hungry\*, LOG.food_horizon\*, UI.u_birthsHint\*, UI.h_earth_1\*, UI.h_earth_2\*, LOG.desk_silent, LOG.mutiny_warn, UI.a_mutinysoon |
| souls | 1 | 0 | UI.statSouls |
| berth | 6 | 1 | LOG.crew_wait\*, LOG.ark_block, LOG.shift_night, LOG.shift_dusk, LOG.shift_dusk2, UI.bigArk |
| man her | 1 | 1 | MSG.crew\* |
| short-legged | 1 | 1 | MSG.range\* |
| commissioned | 1 | 1 | LOG.drive_mark\* |
| desk | 5 | 5 | UI.chronTag\*, UI.gDone\*, UI.open.c3\*, UI.open.c4\*, UI.open.c5\* |
| written off / struck off | 4 | 3 | LOG.ship_written_off\*, LOG.epitaph\*, VOICE.written_off.1\*, LOG.shift_dusk2 |
| crossing | 8 | 8 | UI.crossings\*, MSG.fuel\*, UI.a_crew\*, LOG.crew_lost\*, UI.u_crossings\*, UI.u_dh4\*, UI.h_free_3\*, UI.h_free_4\* |
| on the air / carrier | 6 | 5 | LOG.ship_missing\*, LOG.ship_returns\*, VOICE.ship_missing.2\*, VOICE.crash.1\*, VOICE.disaster.2\*, LOG.relay_up |
| sign on | 4 | 3 | UI.a_crew\*, LOG.crew_wait\*, MSG.orderNight\*, UI.tut_mRare |
| laid down / laid out | 7 | 5 | LOG.ship_ordered\*, LOG.yard_line\*, LOG.yard_renew\*, MSG.ok_build\*, MSG.ok_order\*, LOG.kit_ordered, UI.hk_m2 |
| worked out | 11 | 9 | UI.a_lastload\*, UI.ghostWorld\*, UI.a_dry\*, UI.depleted\*, LOG.depleted\*, UI.u_workedOut\*, UI.u_dryShort\*, UI.nar_N06_1\*, UI.h_world_3\*, MSG.hubFoundGhost, UI.tut_mGhost |
| hands (= people) | 22 | 18 | UI.a_nolineShort\*, UI.a_idlehands\*, UI.crewTitle\*, LOG.scrapped\*, LOG.ship_written_off\*, LOG.shift_calm\*, LOG.shift_grow3\*, MSG.crew\*, UI.cPeople\*, UI.a_crew\*, LOG.crew_wait\*, UI.a_bigger\*, MSG.short_people\*, MSG.fewhands\*, UI.h_earth_1\*, UI.h_world_4\*, UI.h_works_4\*, UI.h_free_2\*, UI.a_nightrecall, UI.arkdHost, UI.a_arkd_host, LOG.shift_long3 |
| aboard | 15 | 5 | LOG.shift_idle3\*, VOICE.evacuated.1\*, VOICE.evacuated.2\*, VOICE.ship_missing.2\*, VOICE.written_off.1\*, UI.statSouls, LOG.ark_sailed, LOG.ark_grounded, UI.kitAboard, UI.tut_m19, UI.nar_N13a, UI.nar_aboard, UI.hk_m2, UI.h_ark_2, UI.h_ark_5 |
| stands / stand idle (machines, works) | 12 | 8 | LOG.ship_ready\*, MSG.needreach\*, UI.u_aKitFuel\*, UI.u_aFixFree\*, UI.u_kitIdle\*, UI.u_kitDregs\*, LOG.order_done_hull\*, VOICE.written_off.2\*, UI.kitStarved, UI.a_kitfuel, UI.tut_m20, LOG.hub_built |
| bare / spent / dregs | 13 | 11 | LOG.shift_shrink2\*, UI.cFuel\*, UI.cSurvey\*, UI.open.c1\*, MSG.needsettled\*, UI.u_noFreeBody\*, UI.u_evacQWait\*, LOG.evac_auto\*, LOG.evac_wait\*, UI.u_evacQFuel\*, UI.u_evacQLate\*, UI.tut_m22, MSG.ok_evacQ |
| lift / lifted | 24 | 18 | LOG.launch_evac\*, LOG.evacuated\*, LOG.evac_partial\*, LOG.epitaph\*, MSG.evacuating\*, MSG.ok_evac\*, MSG.evacNoHull\*, UI.evacShort\*, UI.evacNoCourierHint\*, MSG.evacCourier\*, MSG.ok_evac_short\*, UI.u_stEvacOut\*, UI.u_lastLift\*, UI.u_aLift\*, UI.h_world_5\*, LOG.evac_auto\*, UI.ghostWorld\*, VOICE.seam_less.2\*, … |
| burn / burns | 19 | 17 | UI.a_feedslow\*, UI.a_feed\*, UI.burnTitle\*, UI.cMetal\*, UI.cFood\*, UI.open.c2\*, LOG.spoil_start\*, UI.u_alCrisis\*, UI.u_burns\*, UI.tut_m2\*, UI.u_aForge\*, UI.u_kitIdle\*, UI.u_feedQ\*, UI.h_earth_2\*, UI.h_earth_4\*, UI.h_world_6\*, UI.h_works_3\*, UI.tut_m13, UI.kitFuel |
| seam | 27 | 21 | см. TSV (`jargon` = seam) |
| hull | 209 | 158 | механическая замена на ship (вопрос 2) |
| yard (кроме вкладки Yard) | 38 | 32 | «the yards» → «the Yard» / «shipyard», в тексте — «ships are built» |
| pier | 32 | 19 | → «at Earth» |
| works | 35 | 29 | → «factory» (вопрос 3) |
| chart | 38 | 26 | → «survey» / «map» |
| programme | 19 | 13 | → «research» (вопрос 4) |
| settlement | 8 | 8 | → «colony» |

**Итого по строкам.** Идиом и книжных слов (`hands, souls, berth, larder, seam, burn, short-legged, man her, commissioned, desk, written off, aboard, worked out, laid down, stands idle, crossing, on the air, sign on, lift, bare/spent`): **171 строка, из них 128 в первых 30 минутах** (из них 32 — литературные строки класса G3, остальные 139 — класс G1).

## 4. Образец: 30 строк «было → стало»

Правила: слова уровня B1, сначала число, потом действие; короче оригинала (исключение — где вводится термин); `{x}` без изменений; один предмет — одно слово из словаря. Ориентировочный лимит: тревога ≤ 70 знаков, отказ кнопки ≤ 60, подсказка помощника ≤ 2 предложения. RU пишу в форме «вы» (в листе она преобладает: 49 строк против 27 «ты» — вопрос 6).

**Тревоги `a_*`**

| Ключ | Было (EN / RU) | Стало (EN / RU) |
|---|---|---|
| UI.a_starving | EARTH IS STARVING — {n} left and falling. Get rations home.<br>ЗЕМЛЯ ГОЛОДАЕТ — осталось {n} и убывает. Вези провизию домой. | Earth is starving: {n} people left. Bring food home.<br>Земля голодает: осталось людей: {n}. Привезите еду. |
| UI.a_cold | No metal at home. The yards are running slow.<br>Дома нет металла. Верфи работают вполсилы. | Earth has no metal. Ships are built slower.<br>На Земле нет металла. Суда строятся медленнее. |
| UI.a_lastload | {p} is worked out but {n} still sits on the surface. Send a hull for it.<br>{p} выработана, но на поверхности ещё {n}. Пошли за этим корпус. | {p} is used up, but {n} is still on the surface. Send a ship for it.<br>{p} исчерпана, но на поверхности ещё {n}. Отправьте за ним судно. |
| UI.a_idlehands | {n} hands sitting at Earth with nothing to do. Build hulls or chart further out — both spend them.<br>{n} рук сидят на Земле без дела. Строй корпуса или черти дальше — и то и другое их тратит. | {n} people on Earth have no work. Build ships or survey a new ring.<br>{n} человек на Земле без дела. Стройте суда или разведайте новое кольцо. |
| UI.a_feedslow | {p} has been idle {n} years — the line feeds it slower than it burns. Add a hull.<br>{p} простаивает {n} лет — линия кормит медленнее, чем он жжёт. Добавь корпус. | {p} has not worked for {n} years: its line brings too little. Add a ship.<br>{p} не работает {n} лет: линия возит слишком мало. Добавьте судно. |
| UI.a_dry | {p} is worked out. {n} hull(s) still fly there for nothing.<br>{p} выработана. {n} корпус(ов) летают туда впустую. | {p} is used up. Ships still flying there: {n}.<br>{p} исчерпана. Судов, летящих туда зря: {n}. |
| UI.a_pile | {p} is piling up {n} — the hulls on that line cannot carry it all.<br>На {p} копится {n} — корпуса на линии столько не увозят. | {n} is waiting at {p}: its ships cannot carry it all. Add a ship.<br>На {p} ждёт {n}: судна не успевают всё вывезти. Добавьте судно. |
| UI.a_crew | {n} hull(s) wait at the pier with no hands to sign on. The crossings take crews; Earth is not replacing them.<br>Корпусов ждёт на пирсе без экипажа: {n}. Перелёты забирают людей, Земля их не восполняет. | Ships waiting for a crew: {n}. Earth has no people to spare.<br>Судов ждёт экипаж: {n}. У Земли нет лишних людей. |

**Плитка, подсказка плитки, справка**

| Ключ | Было | Стало |
|---|---|---|
| UI.u_foodUntil (плитка) | Rations last until<br>Рационов хватит до | Food lasts until<br>Еды хватит до |
| UI.h_earth_2 (справка Earth) | Rations last until — the year the larder is empty at today's burn.<br>Рационов хватит до — год, когда склады опустеют при нынешнем расходе. | Food lasts until — the year it runs out if nothing changes.<br>Еды хватит до — год, когда она кончится, если ничего не менять. |
| UI.h_earth_4 | Earth burns — what home uses up every year, whatever you do.<br>Земля тратит — что дом расходует каждый год, что бы вы ни делали. | Earth uses — what Earth needs each year. You cannot change it.<br>Земля тратит — сколько ей нужно каждый год. От вас это не зависит. |
| UI.cFood (подсказка плитки) | Earth burns rations too. Hunger kills faster than anything else.<br>Провизию Земля тоже сжигает. Голод убивает быстрее всего. | Earth uses food too. Hunger kills fastest.<br>Земля тоже тратит еду. Голод убивает быстрее всего. |

**Помощник (обучение)**

| Ключ | Было | Стало |
|---|---|---|
| UI.tut_m0 | Earth eats more every year. Rations run out in {y}.<br>Земля ест больше с каждым годом. Рационы кончатся в {y}-м. | Earth needs more food every year. Food runs out in {y}.<br>Земле нужно всё больше еды. Еда кончится в {y}-м году. |
| UI.tut_m2 | Settlers cost people and fuel. Every flight burns fuel.<br>Поселенцы стоят людей и топлива. Каждый рейс жжёт топливо. | Settlers cost people and fuel. Every trip uses fuel.<br>Поселенцы стоят людей и топлива. Каждый рейс расходует топливо. |
| UI.tut_m4 (вводит «line») | They've landed. Put a hull on the line — it brings {p}'s rations home.<br>Сели. Поставьте судно на линию — оно повезёт рационы {p} домой. | They landed. Put a ship on the line — the route to Earth. It brings {p}'s food home.<br>Высадились. Поставьте судно на линию — маршрут до Земли. Оно привезёт еду с {p}. |
| UI.tut_m11 | {p} gives {m} a year, its line carries {c}. The rest waits on the surface — another hull carries more.<br>{p} даёт {m} в год, линия увозит {c}. Остальное ждёт на поверхности — ещё одно судно увезёт больше. | {p} makes {m} a year; its ships carry {c}. The rest waits. Add a ship.<br>{p} даёт {m} в год, суда увозят {c}. Остальное ждёт. Добавьте судно. |
| UI.tut_m12 | Parts are home. Works make them from metal and rations — without rations they stop.<br>Детали дома. Заводы делают их из металла и рационов — без рационов встают. | Parts have arrived. A factory makes them from metal and food. No food — no parts.<br>Детали пришли. Завод делает их из металла и еды. Нет еды — нет деталей. |

**Отказы кнопок (MSG)**

| Ключ | Было | Стало |
|---|---|---|
| MSG.crew | Not enough hands at Earth to man her.<br>На Земле не хватает рук, чтобы её укомплектовать. | Not enough people on Earth for the crew.<br>На Земле не хватает людей для экипажа. |
| MSG.range | That hull is short-legged for a ring that far out. A bigger class, or a newer generation, can make it.<br>Этому корпусу не хватает дальности до этого кольца. Нужен класс побольше или новое поколение. | This ship cannot fly that far. Use a bigger class or a newer generation.<br>Это судно не долетит так далеко. Нужен класс побольше или новое поколение. |
| MSG.metal | Not enough metal ON SITE. Ship metal there first.<br>Не хватает металла НА МЕСТЕ. Сначала привези туда металл. | Not enough metal on that world. Send metal there first.<br>На этом мире мало металла. Сначала отправьте туда металл. |
| MSG.short_people | Not enough free hands at Earth — {n} short. Earth keeps {k} for itself.<br>На Земле не хватает свободных рук — недостаёт {n}. {k} Земля оставляет себе. | {n} more people needed. Earth keeps {k} for itself.<br>Нужно ещё {n} человек. {k} Земля оставляет себе. |
| MSG.needreach | Needs {n} live worlds — you have {r}. A world is live while a colony still stands on it.<br>Нужно живых миров: {n} — у тебя {r}. Мир живой, пока на нём стоит колония. | Needs {n} worlds with people — you have {r}.<br>Нужно миров с людьми: {n}, у вас {r}. |

**Журнал и отчёт смены (LOG)**

| Ключ | Было | Стало |
|---|---|---|
| LOG.shift_calm | SHIFT {n} TAKES THE HELM. {c} worlds answering, {h} hands at home. The previous shift left the lines running and nothing else.<br>СМЕНА {n} ПРИНИМАЕТ ПУЛЬТ. Отвечают миров: {c}, дома {h} рук. Прошлая смена оставила линии и больше ничего. | Shift {n} begins. Worlds: {c}. People on Earth: {h}.<br>Началась смена {n}. Миров: {c}. Людей на Земле: {h}. |
| LOG.shift_hungry | SHIFT {n} TAKES THE HELM with the larders empty. The last operator's note is one line: rations first.<br>СМЕНА {n} ПРИНИМАЕТ ПУЛЬТ при пустых складах. Записка прошлого оператора в одну строку: сначала провизия. | Shift {n} begins. Earth has no food. Bring food first.<br>Началась смена {n}. На Земле нет еды. Сначала привезите еду. |
| LOG.launch_colony | Hull {n} away to {p} with {people} settlers.<br>Корпус {n} ушёл к {p}, на борту {people} поселенцев. | Ship {n} left for {p} with {people} settlers.<br>Судно {n} вылетело к {p}: {people} поселенцев. |
| LOG.delivered | Hull {n} home. {m} metal, {f} rations, {u} fuel, {t} parts, {p} people.<br>Корпус {n} дома. {m} металла, {f} пайка, {u} топлива, {t} деталей, {p} людей. | Ship {n} arrived: {m} metal, {f} food, {u} fuel, {t} parts, {p} people.<br>Судно {n} прибыло: металл {m}, еда {f}, топливо {u}, детали {t}, люди {p}. |
| LOG.ship_missing | HULL {n} OVERDUE ON THE {p} RUN. No carrier.<br>КОРПУС {n} НЕ ВЫШЕЛ НА СВЯЗЬ НА ЛИНИИ {p}. Несущей нет. | Ship {n} is late on the {p} line. No signal.<br>Судно {n} опаздывает на линии {p}. Нет сигнала. |
| LOG.ship_written_off | Hull {n} written off. {c} hands lost with her.<br>Корпус {n} списан. Вместе с ним {c} рук. | Ship {n} is lost. {c} people died.<br>Судно {n} потеряно. Погибло людей: {c}. |

**Окно мира**

| Ключ | Было | Стало |
|---|---|---|
| UI.u_dryLead | The seam is dead: {n} {r} still on the surface. Haul it home, then evacuate.<br>Жила мертва: на поверхности ещё {n} ({r}). Вывезите, потом эвакуируйте. | Deposit used up. {n} {r} still on the surface: bring it home, then evacuate.<br>Залежь исчерпана. На поверхности ещё {n} ({r}): вывезите, потом эвакуируйте. |
| UI.u_worksIdle | The works stand — no metal or rations on site.<br>Завод стоит — на месте нет металла или рационов. | The factory is stopped: no metal or food on site.<br>Завод остановлен: на месте нет металла или еды. |

**Примечания к образцу.**
- Два замечания по числам. В `a_starving` `{n}` — число людей на Земле (core.js:2093), в оригинале «left» без единицы; в `a_idlehands` `{n}` — тоже люди. Единицу для каждого `{n}` в фазе 2 сверяю по коду.
- `LOG.delivered` в RU сейчас «пайка» (родительный «пайка» вместо «еды»): пример того, как у одного ресурса бывает пять названий.
- Литература (`shift_*`, `VOICE`, `epitaph`, `open.c*`, `nar_*`): образец показывает только отчёт смены. Предлагаю в фазе 2 оставить **по одной** короткой строке на событие, а голоса и эпитафии (≈100 строк) — переписать так же коротко или отложить (вопрос 5).

## 5. Проверка и порядок фазы 2

**Объём (оценка):**

| Класс | 30 мин | позже | что делать |
|---|---|---|---|
| G1 идиомы и книжные слова | 106 | 33 | переписать вручную |
| G2 только замена слова (hull / works / chart / pier / yard / programme / settlement / hold) | 204 | 56 | почти механически (hull → ship и т.п.), но каждую строку перечитать |
| G3 литература (VOICE, `shift_*`, `open.c*`, `nar_*`, `epitaph`, голоса событий) | 57 | 65 | сократить до факта; часть решает Никита (вопрос 5) |
| G4 длинные (>110 знаков) без жаргона | 2 | 5 | сократить |
| **к правке** | **369** | **159** | **528 строк EN + столько же RU** |
| без правки (короткие подписи без жаргона) | 498 | 248 | оставить; единообразие слов проверит скрипт |
| терминал `tm_*` | — | — | 137 строк не трогать (кроме `rations` → `food` в `tm_store_i3`, если принят вопрос 1) |

RU правится вместе с EN в той же таблице; отдельно — единые слова RU (еда, судно, люди, залежь, завод) и форма «вы»/«ты».

**Порядок:** волна 1 — G1 + G3 первых 30 минут (163 строки), на них смотрит Никита; волна 2 — G2 первых 30 минут (204 строки); волна 3 — «позже» (159 строк). После каждой волны — сборка и проверка. Правки идут отдельной сессией по `work/new-texts.tsv` / `changed-texts.tsv` (правила `texts-add`: CSV в `texts/`, `append_values` в лист, `texts-check.js`); код трогается только там, где слово зашито в ключ или строку внутри `ui.js` (проверю grep).

**Как проверять:**
1. **Длина:** скрипт сравнивает новую и старую строку; длиннее оригинала — в список на ручной разбор (исключение — строка, вводящая термин). Лимиты: тревога ≤ 70 знаков, отказ кнопки ≤ 60, подсказка помощника ≤ 2 предложения.
2. **Словарь:** grep по `TEXTS-PLAIN-rows.tsv` и по сборке: в первых 30 минутах 0 вхождений `hull, hands, souls, berth, larder, seam, burn, short-legged, man her, commissioned, desk, written off, aboard, worked out, laid down, crossing, carrier, pier`; `rations` / `works` / `chart` / `programme` — по принятым решениям. Для RU — `корпус, рук-, душ, провиз, рацион, паёк, пирс` = 0.
3. **Незнакомые слова:** все слова новых строк сверяются с частотным списком английского (берётся любой открытый список частотных слов; в репозитории его нет, нужно добавить скрипт); редкие — вручную.
4. **Текстовые инварианты:** `node tools/texts-check.js` (паритет `{x}`, дубли, круговой тест, ключи в коде), `bash tools/regress.sh smoke`, затем `full`. Сценарии `pw*.js`, которые ищут строки по тексту (62 файла упоминают `rations/hull/hands`), придётся обновить (агент `regress`).
5. **Браузер:** `node tools/playtest.js --viewport 390x844` — снимки Earth, Worlds, Yard, Fleet, Tech, окна мира и свободного мира, ленты тревог и отчёта смены; смотрю обрезание и переносы (ширина телефона, у Никиты — как у тестера).
6. **Живая проверка:** файл в `play/` Никита пересылает тому же тестеру и спрашивает, на каком слове он споткнулся — единственная проверка на «читается ли» вне нас.

**Риски фазы 2:**
- **Японская сборка** (`texts/ja/ja-*.txt`) переведена с текущего EN: после правок 528+ строк перевод устарел, нужен повторный прогон `texts-ja-export` и перевод изменённых строк.
- **Пересечение с `new-texts.tsv`** других сессий: фаза 2 идёт одной сессией, остальные не трогают тексты.
- Переписывание «по-человечески» может убрать тон (Никита хвалил музыку, интерфейс — тон текста нигде не хвалили). Решение по литературе — его.

## 6. Вопросы Никите (решения, меняющие ощущение)

1. **Еда: Food или Rations?** Плитка сейчас «Rations» (в RU «Рационы»). Рекомендую **Food** — его не нужно объяснять и перевод очевиден; «rations» оставляет полувоенный тон. Меняется заголовок плитки и 41 строка.
2. **Судно: Ship вместо Hull?** Рекомендую **Ship** (в RU — «судно»; лор уже так говорит). «Hull» — корпус, на кнопках и в журнале оно читается как нелепость. Меняется 209 строк (158 в первых 30 минутах), кнопки «Add a hull» / «Order a hull» / «Build a free hull».
3. **Works → Factory?** Рекомендую. «Works» в таком значении британское, редкое для B1. RU («завод») не меняется.
4. **«Drive programme» → «Drive research»?** Рекомендую: совпадает с вкладкой Tech, нет BrE-написания. Меняется 19 строк, кнопка START остаётся.
5. **Литература.** 122 строки (`shift_*`, `VOICE`, `epitaph`, `open.c*`, `nar_*`, голоса событий): (а) сократить до факта + число, как в образце; (б) оставить 8–10 самых любимых (какие — скажи), остальное — до факта; (в) не трогать. Рекомендую (б): тестер читал, а не любовался.
6. **RU: «вы» или «ты».** Сейчас 49 строк на «вы» и 27 на «ты» (`a_starving`: «Вези…», `tut_m4`: «Поставьте…»). Рекомендую «вы» — преобладает, и подсказки помощника уже так.
7. **Лор в открытии** (не из задачи, нашёл по ходу): `open.c3–c5` до сих пор говорят «Institute» и «desk», а лор 20.10 (`design/LORE.md`) заменил Институт Пультом (HELM). `nar_N07` и `nar_N09_1` говорят «физики», по лору расчёты делает пульт. Чинить вместе с проходом или отдельно?

## 7. Что не проверено

- «Первые 30 минут» — оценка по коду, не по живой партии. 867 строк — верхняя граница.
- Классы G1–G4 присвоены по списку слов и длине, глазами просмотрены только строки образца. Неверные классы поправятся при чтении волны 1.
- Новые строки образца в игре не запускались, на экране не смотрелись: ширину на 390 px не знаю.
- `{n}` в образце проверен по коду только для `a_starving`, `a_idlehands`.
- Чужие допущения: что тестер читал английскую версию (RU в игре не показывается — «игра только на английском», RU — перевод в таблице).
