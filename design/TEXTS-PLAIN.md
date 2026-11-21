# Простой английский: фаза 1 (документ на одобрение)

Версия 22.11.2026 (v2: пересобран после уточнения Никиты), сборка main v5.44. **Игра не тронута**: `work/*.tsv`, `core.js`, `ui.js`, лист, Notion, `play/` не менялись. Всё ниже — предложение; применять только после «да» Никиты.

Повод: тестер v5.42 бросил игру из-за текста (`design/PLAYTEST-tester-22.11.md`, п. 4): «larder… вижу впервые… надо на человекочитаемый… видно что аишка писала». Никита 22.11: «Да, текста надо править».

**Уточнение Никиты (22.11), на нём построена эта версия:** «нужно меньше синонимов. Иначе теряется суть. Если брать жаргон, то везде и использовать одинаковые слова. Я не думаю, что грамматически неправильно ты написал». Значит:
1. Главное — **одна вещь = одно слово везде**. Жаргон разрешён, если он один во всей игре. Канон по умолчанию — слово, которое уже стоит на плитке или кнопке.
2. Отдельно — **украшения**: редкие слова, которые не термины (larder, burn в смысле «расход», souls aboard…). У них простой синоним ничего не теряет.
3. Грамматику, тон мира (Night, Ark, HELM, смены) и стиль строк не трогаем. Меняются слова, а не предложения.

Приложение: `design/TEXTS-PLAIN-rows.tsv` — все 1411 строк с уровнем (`30min` / `later` / `terminal`), классом (`D` украшение, `U` синоним, `keep` не трогать) и найденными словами. Рабочий список для фазы 2; уровень и класс — мои оценки, ошибки поправляются прямо в файле.

## 1. Как собрана выборка

**Строки.** `node tools/texts-ja-export.js` (берёт `lb-texts` из сборки, оставляет ключи, которые вызывает код; `texts/ja/src.tsv` после прогона откатил, в коммит не входит). **1411 строк**: UI 1084, LOG 150, MSG 130, VOICE 43, RES 4. Не вошли 528 строк листа, которых код не вызывает (471 UI, 17 MSG, 40 GUIDE). RU брал через `tools/texts-find.js`; `work/*.html` напрямую не читал.

**Что «первые 30 минут».** Путь игрока восстановлен по коду, а не по замеру: порядок подсказок помощника `TMSG` в `work/ui.js` (m0 → m1 → m2 → m3 → m4 → m8 → mM → mO → m9 → m10 → m11 → m12 → m14 → m15 → m17 → m16) и проводник `tools/pw-tut.js`. В выборку вошло всё, что эти шаги показывают или открывают: окно запуска и меню (`open.c*`, `mn_*`), помощник (`tut_*`), плитки ресурсов и их подсказки (`c*`, `fl_*`), вкладки Earth / Worlds / Yard / Fleet / Tech, окна мира (свободный, колония, works, выработанный), тревоги `a_*` и `u_a*`, события пространства, причины отказа (MSG), приказы смены (`ord_*`), журнал первых событий и голоса к ним. Уровень B («позже»): ковчег, Ночь, дверь, хабы, наборы машин, мятеж, взлом, настройки. Терминал запуска (`tm_*`, 137 строк) — декорация, не интерфейс; не трогаем.

**Это оценка, не замер:** живой партии не гонял. 867 строк — всё, что игрок *может* увидеть в первые 30 минут, а не то, что увидит каждый.

| Таблица | 30 мин | позже | терминал | всего |
|---|---|---|---|---|
| UI | 650 | 297 | 137 | 1084 |
| LOG | 101 | 49 | — | 150 |
| MSG | 85 | 45 | — | 130 |
| VOICE | 27 | 16 | — | 43 |
| RES | 4 | — | — | 4 |
| **Итого** | **867** | **407** | **137** | **1411** |

## 2. Словарь: одна вещь — одно слово

Числа — строк EN с этим словом (в скобках — из них в первых 30 минутах). Одна строка может попасть в несколько клеток. «На плитке / кнопке» — что игрок видит как постоянную подпись. **Рекомендация по умолчанию — слово с плитки / кнопки**; отступаю от неё только там, где это отмечено.

| Вещь | Жаргон | Простое | На плитке / кнопке сейчас | Рекомендация (канон) | Заменить |
|---|---|---|---|---|---|
| **еда** | rations 41 (33) | food 5 (5) · stores / provisions 7 (6) · larder 8 (5, см. §3) | плитка «Rations», `u_foodUntil` «Rations last until», RES «rations» | **rations** | food, stores, larder → rations (≈ 20 строк). Тестер споткнулся о larder, а не о rations |
| **люди** | hands 22 (18) | people 67 (39) | плитка «People», `u_peopleW` «people»; но `crewTitle` «Hands at home», `cPeople` «Hands.» | **people** (плитка) | hands → people (22 строки). Роли остаются: crew (на судне), settlers (летят основать колонию) |
| **судно** | hull 209 (158) | ship (существительное) ≈ 4 (4) | кнопки «Add a hull», «Order a hull», «Build a free hull», вкладка «Fleet» | **hull** (кнопки) | ship-существительное → hull: `a_fuel`, `open.c2`, `nar_N05_1`, `nar_N11`. Глагол «ship goods to» не синоним и остаётся |
| **рейс** | crossing 8 (8) | trip 3 (2) · «run» как рейс ≈ 5 · flight как рейс ≈ 10 | подписи «Crossings» (`crossings`, `u_crossings`) | **crossing** (подпись) | trip, flight, run (как существительные) → crossing, ≈ 18 строк. Глаголы fly / sail остаются. Альтернатива «trip» — вопрос 3 |
| **залежь** | seam 27 (21) | deposit 3 · stock 4 | «Seam lasts» (`u_deposit`), «Stockyard · seam» | **seam** | deposit, stock (в смысле запаса в земле) → seam, 7 строк |
| **конец залежи** | worked out 11 (9) | dead 14 · exhausted 2 · spent 6 · bare 7 · empty (про мир) | метка «worked out» (`u_workedOut`, `depleted`); «Seam exhausted» (`alertDepleted`), «The seam is dead» (`u_seamDead`) | **worked out** | dead, exhausted, spent, bare → worked out, ≈ 20 строк |
| **колония** | colony 6 (5) | settlement 8 (8) | «Found a colony» (`u_found`); «Settlements founded», «Evacuate settlement» | **colony** | settlement → colony, 8 строк (2 подписи + 6 строк) |
| **разведка** | survey 18 (12) | chart 38 (26) | кнопка «Survey» (`u_survey`); но цель «Chart ring {n}», подпись «Rings charted» | **survey** (кнопка). Существительное «the chart» → **map** | chart (глагол, «charted») → survey, 38 строк |
| **завод** | works 35 (29) | industrial world 7 (6) | «Works» (`u_kWorks`) и «Industrial world» (`kWorks`) | **works** | industrial world → works, 7 строк |
| **улучшение** | package 6 (2) · kit 11 (3) | machines 20 · tier 18 · upgrade 5 | вкладка «Upgrade»; кнопки «Forge package {t}»; «Order the first upgrade package» | вещь — **package**, вкладка — Upgrade, работающее — machines (это состояние, не синоним) | kit → package, ≈ 11 строк; tier остаётся «уровнем» |
| **где ждёт судно** | pier 32 (19) | dock 16 · «the yards» как место ожидания | «At the pier» (`u_atPier`); вкладка «Yard» | **pier** — ждёт; **Yard** — строится | «order one in the dock» → «in the Yard» (3 строки). «Docks / docking» (прибывает) остаётся |
| **вместимость** | hold 35 (23) | cap 3 · capacity 1 | «Hold» (`u_hold`, `h_yard_1`) | **hold** | cap, capacity → hold, 4 строки |
| **эвакуация** | evacuate | lift / lifted 24 (18) | кнопки «Evacuate»; но подпись «Last lift» | **evacuate** | lift → evacuate; «Last lift» → «Last evacuation» (24 строки) |
| **Пульт** | HELM 43 | Desk 5 (5) · Institute 1 | «HELM» (`mn_pult`); но `chronTag` «Desk», `gDone` «Open the desk» | **HELM** | desk → HELM, 5 строк. Institute — вопрос 8 |
| **расход Земли** | uses / eats | burn 14 (14, см. §3) | «Earth burns every year» (`burnTitle`, `u_burns`) | **uses** — отступаю от правила «плитка», потому что Никита назвал это украшением (вопрос 7) | burn → use, 14 строк. «Burns fuel» (топливо сжигается буквально) остаётся |

**Остаются как есть:** line (линия, 115 строк — механика), shift, programme (кнопка «Start the programme», синонимов нет), courier / hauler / freighter, fuel, metal, parts; имена мира: Night, Ark, ring, HELM, Generation, Drive N, Earth, Exchange, Hub, Convoy, Wake / Sleep on, вкладки Yard / Fleet / Tech / Worlds / Ark.

### RU: те же канонические слова

В RU расхождений больше, чем в EN. Каноном берём то, что на плитке / кнопке:

| Вещь | RU сейчас (строк) | Канон | Заменить |
|---|---|---|---|
| еда | плитка «Провизия»; провизия 18 · рацион 22 · склад / кладовые 20 · паёк 3 · еда 3 | **провизия** | рацион (в т. ч. `u_foodUntil` «Рационов хватит до»), паёк, склад / кладовые (когда про еду), еда |
| люди | «Люди» на плитке; рук 17 · душ 1 | **люди** | рук, душ |
| судно | кнопки «Добавить судно»; судно 103 · **корпус 102** · корабль 2 | **судно** | корпус, корабль (≈ 104) |
| причал | «У причала»; причал 24 · пирс 16 | **причал** | пирс |
| рейс | «Перелёты» и «Переходы» (две подписи!); рейс 15 · перелёт 5 · переход 2 | **рейс** | перелёт, переход, обе подписи |
| залежь | «Залежи хватит»; жила 21 · залежь 8 | **залежь** | жила |
| конец залежи | «выработан»; выработ- 22 · мёртв- 8 | **выработан** | «жила мертва» и т. п. |
| колония | «Основать колонию»; колония 6 · поселение 8 | **колония** | поселение |
| разведка | кнопка «Разведать»; разведка 19 · «нанести на карту» (≈ 43 вместе с картой) | **разведать** | «нанести (на карту)», «черти» |
| завод | «Завод» на кнопке; завод 41 | **завод** | «промышленный мир» (7) |
| расход | «сжигает» 12 | **тратит** | сжигает, жжёт (когда не про топливо) |
| Пульт | «Пульт» 48 | **Пульт** | «Институт», «стол» (1 + 1) |

## 3. Украшения: редкие слова, не термины

Простой синоним ничего не теряет. Список — все строки с этими словами (`*` = в первых 30 минутах).

| Слово | Строк | Ключи | Чем заменить |
|---|---|---|---|
| larder | 8 (5) | LOG.shift_hungry\*, LOG.food_horizon\*, UI.u_birthsHint\*, UI.h_earth_1\*, UI.h_earth_2\*, LOG.desk_silent, LOG.mutiny_warn, UI.a_mutinysoon | rations («with no rations in store») |
| burn = расход (не топливо) | 14 (14) | UI.burnTitle\*, UI.u_burns\*, UI.cMetal\*, UI.cFood\*, UI.h_earth_2\*, UI.h_earth_4\*, UI.a_feed\*, UI.a_feedslow\*, UI.u_feedQ\*, UI.h_works_3\*, UI.u_aForge\*, UI.u_alCrisis\*, UI.open.c2\*, LOG.spoil_start\* | use(s) |
| souls aboard | 1 | UI.statSouls | people aboard |
| short-legged | 1 (1) | MSG.range\* | cannot reach / too short-ranged |
| man her | 1 (1) | MSG.crew\* | crew her |
| desk / takes the desk | 5 (5) | UI.chronTag\*, UI.gDone\*, UI.open.c3\*, UI.open.c4\*, UI.open.c5\* | HELM (`open.c3–c5` — вопрос 8) |
| written off / struck off | 4 (3) | LOG.ship_written_off\*, LOG.epitaph\*, VOICE.written_off.1\*, LOG.shift_dusk2 | lost |
| commissioned | 1 (1) | LOG.drive_mark\* | ready |
| laid down / fitted out / standing by | 8 (6) | LOG.ship_ordered\*, LOG.yard_line\*, LOG.yard_renew\*, LOG.ship_ready\*, MSG.ok_build\*, MSG.ok_order\*, LOG.kit_ordered, UI.hk_m2 | ordered / built / ready |
| on the air / No carrier | 6 (5) | LOG.ship_missing\*, LOG.ship_returns\*, VOICE.ship_missing.2\*, VOICE.crash.1\*, VOICE.disaster.2\*, LOG.relay_up | in contact / No signal |
| sign on («no hands to sign on») | 3 (2) | UI.a_crew\*, LOG.crew_wait\*, MSG.orderNight\* | join the crew |
| berth (в экипаже / на ковчеге) | 6 (1) | LOG.crew_wait\*, LOG.ark_block, LOG.shift_night, LOG.shift_dusk, LOG.shift_dusk2, UI.bigArk | places / pods |
| bare / dregs (мир пуст) | 7 (5) | LOG.shift_shrink2\*, UI.cFuel\*, UI.cSurvey\*, UI.open.c1\*, MSG.needsettled\*, UI.u_noFreeBody\*, UI.u_kitDregs\* | empty / used up |
| stand / stands idle (про работу) | 12 (8) | LOG.ship_ready\*, UI.u_aKitFuel\*, UI.u_aFixFree\*, UI.u_kitIdle\*, UI.u_worksIdle\*, MSG.needreach\*, LOG.order_done_hull\*, VOICE.written_off.2\*, UI.kitStarved, UI.a_kitfuel, LOG.hub_built, UI.tut_m20 | stopped / not working |

Всего **62 строки** с украшениями (47 в первых 30 минутах, 15 позже). Полный список — `TEXTS-PLAIN-rows.tsv`, колонки `class=D`, `words`.

RU-украшения (по тому же принципу): «жжёт / сжигает» про расход, «нанести на карту», «вычеркнут с карты», «заложен» (про строительство судна), «в эфире / несущей нет», «подписаться некому», «списан». Точный список выпишу вместе с волной 1.

## 4. Образец: 38 строк «было → стало»

Правило образца: меняются **слова** (унификация синонимов и украшения), предложения и порядок слов остаются. Если строка уже каноническая — не трогаю. Канон: rations, people, hull, crossing, seam, worked out, colony, survey, works, package, pier, hold, evacuate, HELM, use. RU: провизия, люди, судно, рейс, залежь, выработан, колония, разведать, завод, пакет, причал, трюм, эвакуировать, Пульт, тратить. Плейсхолдеры `{x}` без изменений.

| Тип · ключ | Было (EN / RU) | Стало (EN / RU) | Что сделано |
|---|---|---|---|
| Справка · `UI.h_earth_2` (**строка тестера**) | Rations last until — the year the larder is empty at today's burn.<br>Рационов хватит до — год, когда склады опустеют при нынешнем расходе. | Rations last until — the year they run out at today's use.<br>Провизии хватит до — год, когда она кончится при нынешнем расходе. | larder → rations; burn → use; RU рацион → провизия, склады → она |
| Плитка · `UI.u_foodUntil` | Rations last until<br>Рационов хватит до | Rations last until *(не меняется)*<br>Провизии хватит до | в EN слово уже канон; в RU рацион → провизия |
| Плитка · `UI.burnTitle` | Earth burns every year<br>Земля сжигает каждый год | Earth uses every year<br>Земля тратит каждый год | украшение burn → use |
| Плитка · `UI.u_burns` | Earth burns each year<br>Земля сжигает за год | Earth uses each year<br>Земля тратит за год | украшение |
| Справка · `UI.h_earth_4` | Earth burns — what home uses up every year, whatever you do.<br>Земля тратит — что дом расходует каждый год, что бы вы ни делали. | Earth uses — what home uses up every year, whatever you do.<br>Земля тратит — что дом расходует каждый год, что бы вы ни делали. *(RU не меняется)* | burn → use |
| Подсказка плитки · `UI.cFood` | Earth burns rations too. Hunger kills faster than anything else.<br>Провизию Земля тоже сжигает. Голод убивает быстрее всего. | Earth uses rations too. Hunger kills faster than anything else.<br>Провизию Земля тоже тратит. Голод убивает быстрее всего. | burn → use |
| Подсказка плитки · `UI.cPeople` | Hands. Settlers and crews come from here, and only from here.<br>Люди. Поселенцы и экипажи берутся отсюда, и только отсюда. | People. Settlers and crews come from here, and only from here.<br>*(RU не меняется)* | hands → people (плитка называется People) |
| Тревога · `UI.a_idlehands` | {n} hands sitting at Earth with nothing to do. Build hulls or chart further out — both spend them.<br>{n} рук сидят на Земле без дела. Строй корпуса или черти дальше — и то и другое их тратит. | {n} people sitting at Earth with nothing to do. Build hulls or survey further out — both spend them.<br>{n} человек сидят на Земле без дела. Строй суда или разведывай дальше — и то и другое их тратит. | hands → people; chart → survey; RU рук → человек, корпус → судно, черти → разведывай |
| Тревога · `UI.a_crew` | {n} hull(s) wait at the pier with no hands to sign on. The crossings take crews; Earth is not replacing them.<br>Корпусов ждёт на пирсе без экипажа: {n}. Перелёты забирают людей, Земля их не восполняет. | {n} hull(s) wait at the pier with no people to join the crew. The crossings take crews; Earth is not replacing them.<br>Судов ждёт на причале без экипажа: {n}. Рейсы забирают людей, Земля их не восполняет. | hands → people; sign on → join the crew; RU корпус → судно, пирс → причал, перелёт → рейс |
| Тревога · `UI.a_feed` | {p} is an industrial world with nothing to burn. Run a line from Earth.<br>{p} — промышленный мир, а плавить нечего. Протяни линию от Земли. | {p} is a works with nothing to use. Run a line from Earth.<br>{p} — завод, а плавить нечего. Протяни линию от Земли. | industrial world → works; burn → use |
| Тревога · `UI.a_feedslow` | {p} has been idle {n} years — the line feeds it slower than it burns. Add a hull.<br>{p} простаивает {n} лет — линия кормит медленнее, чем он жжёт. Добавь корпус. | {p} has been idle {n} years — the line feeds it slower than it uses. Add a hull.<br>{p} простаивает {n} лет — линия кормит медленнее, чем он тратит. Добавь судно. | burn → use; RU корпус → судно, жжёт → тратит |
| Тревога · `UI.a_survey` | You can chart ring {n}.<br>Можно нанести на карту кольцо {n}. | You can survey ring {n}.<br>Можно разведать кольцо {n}. | chart → survey; RU нанести на карту → разведать |
| Тревога · `UI.a_chartfull` | Every charted world is settled. Chart further out.<br>Все нанесённые миры заселены. Черти дальше. | Every surveyed world is settled. Survey further out.<br>Все разведанные миры заселены. Разведай дальше. | chart → survey |
| Цель · `UI.o_survey` | Chart ring {n}<br>Нанесите кольцо {n} | Survey ring {n}<br>Разведайте кольцо {n} | chart → survey |
| Отказ · `MSG.crew` | Not enough hands at Earth to man her.<br>На Земле не хватает рук, чтобы её укомплектовать. | Not enough people at Earth to crew her.<br>На Земле не хватает людей, чтобы её укомплектовать. | hands → people; man her → crew her |
| Отказ · `MSG.range` | That hull is short-legged for a ring that far out. A bigger class, or a newer generation, can make it.<br>Этому корпусу не хватает дальности до этого кольца. Нужен класс побольше или новое поколение. | That hull cannot reach a ring that far out. A bigger class, or a newer generation, can make it.<br>Этому судну не хватает дальности до этого кольца. Нужен класс побольше или новое поколение. | short-legged → cannot reach; корпус → судно |
| Отказ · `MSG.short_people` | Not enough free hands at Earth — {n} short. Earth keeps {k} for itself.<br>На Земле не хватает свободных рук — недостаёт {n}. {k} Земля оставляет себе. | Not enough free people at Earth — {n} short. Earth keeps {k} for itself.<br>На Земле не хватает свободных людей — недостаёт {n}. {k} Земля оставляет себе. | hands → people |
| Результат · `MSG.ok_survey` | Ring {s} charted. New worlds are on the map.<br>Кольцо {s} нанесено. На карте новые миры. | Ring {s} surveyed. New worlds are on the map.<br>Кольцо {s} разведано. На карте новые миры. | chart → survey; «the map» остаётся |
| Подпись · `UI.statSec` | Rings charted<br>Колец нанесено | Rings surveyed<br>Колец разведано | chart → survey |
| Плитка мира · `UI.kWorks` | Industrial world<br>Промышленный мир | Works<br>Завод | industrial world → works (на кнопке уже «Works») |
| Тревога · `UI.alertWorks` | First industrial world<br>Первый промышленный мир | First works<br>Первый завод | то же |
| Подпись · `UI.statCol` | Settlements founded<br>Основано поселений | Colonies founded<br>Основано колоний | settlement → colony |
| Кнопка · `UI.evac` | Evacuate settlement<br>Эвакуировать поселение | Evacuate colony<br>Эвакуировать колонию | то же |
| Подпись · `UI.u_lastLift` | Last lift<br>Последний рейс | Last evacuation<br>Последняя эвакуация | lift → evacuate |
| Справка · `UI.h_world_5` | Last lift — the year a courier must leave to bring everyone home before the Night.<br>Последний рейс — год, когда курьер должен вылететь, чтобы вывезти всех до Ночи. | Last evacuation — the year a courier must leave to bring everyone home before the Night.<br>Последняя эвакуация — год, когда курьер должен вылететь, чтобы вывезти всех до Ночи. | lift → evacuate; в RU «рейс» освобождается для crossing |
| Окно мира · `UI.u_seamDead` | The seam is dead<br>Жила мертва | The seam is worked out<br>Залежь выработана | dead → worked out; жила → залежь |
| Окно мира · `UI.alertDepleted` | Seam exhausted<br>Залежь выработана | Seam worked out<br>Залежь выработана *(не меняется)* | exhausted → worked out |
| Журнал · `LOG.ship_ordered` | Hull {n} laid down.<br>Корпус {n} заложен. | Hull {n} ordered.<br>Судно {n} заказано. | laid down → ordered |
| Журнал · `LOG.ship_ready` | Hull {n} fitted out and standing by.<br>Корпус {n} достроен и ждёт. | Hull {n} is ready.<br>Судно {n} готово. | fitted out / standing by → ready |
| Журнал · `LOG.ship_written_off` | Hull {n} written off. {c} hands lost with her.<br>Корпус {n} списан. Вместе с ним {c} рук. | Hull {n} lost. {c} people lost with her.<br>Судно {n} потеряно. Вместе с ним {c} человек. | written off → lost; hands → people |
| Журнал · `LOG.ship_missing` | HULL {n} OVERDUE ON THE {p} RUN. No carrier.<br>КОРПУС {n} НЕ ВЫШЕЛ НА СВЯЗЬ НА ЛИНИИ {p}. Несущей нет. | HULL {n} OVERDUE ON THE {p} LINE. No signal.<br>СУДНО {n} НЕ ВЫШЛО НА СВЯЗЬ НА ЛИНИИ {p}. Сигнала нет. | run → line; carrier → signal |
| Журнал · `LOG.drive_mark` | GENERATION {n} DRIVE COMMISSIONED. New hulls in the yards; rings up to {s} within reach.<br>ДВИГАТЕЛЬ ПОКОЛЕНИЯ {n} ВВЕДЁН. Новые корпуса на верфях; кольца до {s} в досягаемости. | GENERATION {n} DRIVE READY. New hulls in the yards; rings up to {s} within reach.<br>ДВИГАТЕЛЬ ПОКОЛЕНИЯ {n} ВВЕДЁН. Новые суда на верфях; кольца до {s} в досягаемости. | commissioned → ready |
| Отчёт смены · `LOG.shift_hungry` | SHIFT {n} TAKES THE HELM with the larders empty. The last operator's note is one line: rations first.<br>СМЕНА {n} ПРИНИМАЕТ ПУЛЬТ при пустых складах. Записка прошлого оператора в одну строку: сначала провизия. | SHIFT {n} TAKES THE HELM with no rations in store. The last operator's note is one line: rations first.<br>СМЕНА {n} ПРИНИМАЕТ ПУЛЬТ без запасов провизии. Записка прошлого оператора в одну строку: сначала провизия. | larder → rations; тон «TAKES THE HELM» сохранён |
| Отчёт смены · `LOG.shift_calm` | SHIFT {n} TAKES THE HELM. {c} worlds answering, {h} hands at home. The previous shift left the lines running and nothing else.<br>… дома {h} рук. … | … {h} people at home. …<br>… дома {h} человек. … | hands → people |
| Подпись · `UI.statSouls` | Souls aboard<br>Душ на борту | People aboard<br>Людей на борту | украшение |
| Подпись · `UI.chronTag` | Desk<br>Пульт | HELM<br>Пульт *(RU не меняется)* | desk → HELM |
| Кнопка · `UI.gDone` | Open the desk<br>Открыть пульт | Open the HELM<br>Открыть пульт *(RU не меняется)* | desk → HELM |
| Окно мира · `UI.evacW_order` | Order one in the dock, or lower a standing order to free a hull.<br>Закажи корпус в доке или убавь постоянный приказ, чтобы освободить один. | Order one in the Yard, or lower a standing order to free a hull.<br>Закажи судно на верфи или убавь постоянный приказ, чтобы освободить одно. | «the dock» → «the Yard» (место, где строят) |

Без изменений остаются, например, `a_starving`, `a_cold`, `a_pile`, `tut_m0`, `tut_m2`, `tut_m4`, `tut_m11`, `tut_m12`, `tut_m14`, `MSG.cost`, `MSG.fuel`, `MSG.metal`: слова в них уже канонические. Так выглядит основная масса первых 30 минут: правка точечная, а не переписывание.

## 5. Объём фазы 2 и проверка

**Объём (оценка, считал скриптом по словам, глазами проверил только образец):**

| | 30 мин | позже | всего |
|---|---|---|---|
| строк с **украшениями** (§3) | 47 | 15 | **62** |
| строк только с **синонимами** (§2), без украшений | 108 | 48 | **156** |
| **к правке в EN** | **155** | **63** | **218** |
| не трогаем | 712 | 344 | 1056 |
| терминал `tm_*` | — | — | 137 (не трогаем; разве что `rations` в `tm_store_i3`, если канон станет food) |

Верхняя граница: клетка «kit / machines / tier» (42 строки в синонимах) включает работающие «machines» и «tier N», которые остаются; реальная правка ближе к 200. RU — отдельный счёт: расхождения слов в RU (корпус 102, рацион 22, рук 17, пирс 16, жила 21, нанести/черти ≈ 20, поселение 8, сжигает 12, промышленный 7, переход/перелёт 7) — до ≈ 230 строк, потому что RU на кнопках уже каноничен и многие RU-строки правятся без EN.

Первая версия документа считала 528 строк: она включала переписывание литературы (`shift_*`, `VOICE`, `epitaph`, `nar_*`) и замену hull → ship. По уточнению Никиты это снято: тон и стиль остаются.

**Порядок:** волна 1 — украшения первых 30 минут (47 строк): они и вызвали жалобу; волна 2 — синонимы первых 30 минут (108); волна 3 — всё остальное (63). После каждой — сборка и проверка. Правит одна сессия по `work/changed-texts.tsv` (правила `texts-add`: CSV в `texts/`, `append_values` в лист, `texts-check.js`); код трогается только там, где слово зашито в ключ или строку внутри `ui.js` (проверю grep).

**Как проверять:**
1. **Словарь (главная проверка, скрипт):** по сборке считаются все слова из §2 и §3. Цель — по каждой вещи ровно одно слово из канона: `hands, souls, larder, short-legged, man her, desk, written off, commissioned, carrier, chart(ed), settlement, industrial world, lift(ed)` = 0; в RU `корпус, рацион, рук-, пирс, жила, поселение, нанес-` = 0. Один и тот же скрипт можно оставить в `tools/` и гонять в `regress`.
2. **Длина:** новая строка не длиннее оригинала более чем на 10 % (правка слов длину почти не меняет; проверка ловит случайные вставки).
3. **Инварианты:** `node tools/texts-check.js` (паритет `{x}`, дубли, круговой тест, ключи в коде), `bash tools/regress.sh smoke`, затем `full`. Сценарии `pw*.js`, которые ищут строки по тексту (62 файла упоминают `rations / hull / hands`), придётся обновить (агент `regress`).
4. **Браузер:** `node tools/playtest.js --viewport 390x844` — снимки Earth, Worlds, Yard, Fleet, Tech, окон мира, ленты тревог. Слова в основном короче или равны старым, но «hands → people» и «industrial world → works» меняют ширину, поэтому смотрю на 390 px переносы и обрезание.
5. **Живая проверка:** файл в `play/` Никита пересылает тому же тестеру: на каком слове он споткнулся теперь.

**Риски:**
- **Японская сборка** (`texts/ja/ja-*.txt`) переведена с текущего EN: изменённые ≈ 218 строк надо перевести повторно (`texts-ja-export` покажет diff).
- Замена hull → ship из первой версии **снята** по уточнению; если Никита выберет «ship» (вопрос 2), объём вырастет до ≈ 360 строк.
- Правки идут по тексту, который могут трогать другие сессии (`new-texts.tsv`): фаза 2 идёт одной сессией.

## 6. Вопросы Никите

Рекомендации — по правилу «слово на плитке / кнопке»; отступления помечены.

1. **Еда: rations или food?** Рекомендую **rations** (плитка, RU «Провизия» уже согласована с лором). Меняется ≈ 20 строк. Если хочется food: 41 строка и плитка.
2. **Судно: hull или ship?** Рекомендую **hull** (все кнопки; 209 строк против ≈ 4). RU на кнопках уже «судно», корпус из RU-строк убираем.
3. **Рейс: crossing или trip?** Рекомендую **crossing** (подпись «Crossings»): меняется ≈ 18 строк. «Trip» проще, но тогда подписи и 8 строк переименовываются сильнее.
4. **Залежь: seam или deposit; конец — worked out?** Рекомендую **seam** и **worked out** (метки). «Deposit / stock» и «dead / exhausted / spent» уходят.
5. **Разведка: survey или chart?** Рекомендую **survey** (кнопка): chart меняется в 38 строках; существительное «chart» → «map». Альтернатива — переименовать кнопку в «Chart» и оставить 38 строк, тогда меняются только `survey` (18 строк) и кнопка.
6. **Завод: works.** Рекомендую **works** (кнопка), «industrial world» (7 строк) уходит.
7. **«Burn» про расход Земли → «use»** (14 строк, две плитки). Это единственное отступление от правила «плитка»: сейчас плитка говорит «Earth burns», а украшением его назвал Никита. Если оставить burn везде, придётся менять 8 строк «eats / uses up».
8. **Лор в открытии** (нашёл по ходу): `open.c3–c5` говорят «Institute» и «desk», а лор 20.10 (`design/LORE.md`) заменил Институт Пультом (HELM); `nar_N07` и `nar_N09_1` говорят «физики», по лору расчёты ведёт пульт. Чинить вместе с проходом или отдельно?

## 7. Что не проверено

- «Первые 30 минут» — оценка по коду, а не по живой партии.
- Классы и счётчики получены регулярными выражениями по списку слов; на глаз просмотрены только строки образца. Расхождения вскроются на волне 1.
- Новые строки образца в игре не запускались, ширину на 390 px не проверял.
- RU-строки образца — мои варианты; грамматику оригинала сохранял, но падежи после замены (корпус → судно, рук → человек) проверит носитель.
