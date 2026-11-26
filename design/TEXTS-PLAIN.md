# Простой английский: фаза 1 (документ на одобрение)

Версия 22.11.2026 (v3: словарь утверждён Никитой, волны 1–2 применены), сборка main v5.44. **Статус:** волны 1 и 2 (строки первых 30 минут) применены в ветке `claude/texts-plain-94f1a2` через `work/changed-texts.tsv`; журнал применённого — `design/TEXTS-PLAIN-applied.tsv` (было → стало, EN и RU, волна). Волна 3 (всё остальное) **не сделана**. `core.js`, `ui.js`, лист, Notion, `play/`, эталон ботов не тронуты. §2–§3 — утверждённый словарь; §4–§8 — что сделано и что осталось.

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
| **рейс** | crossing 8 (8) | trip 3 (2) · «run» как рейс ≈ 5 · flight как рейс ≈ 10 | подписи «Crossings» (`crossings`, `u_crossings`) | **flight** — решение Никиты 22.11 («Рейс flight, оставляем»; моя рекомендация crossing снята) | crossing, trip, run (как существительные) → flight, ≈ 18 строк. Глаголы fly / sail остаются; «Return flight» вместо «round trip» |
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
| **расход Земли** | uses / eats | burn 14 (14, см. §3) | «Earth burns every year» (`burnTitle`, `u_burns`) | **uses** — моя рекомендация, отступление от правила «плитка»: burn в этом значении я сам записал в украшения (Никита не называл; ошибку в первой версии исправил). Принято Никитой 22.11 вместе со всем словарём | burn → use, 14 строк. «Burns fuel» (топливо сжигается буквально) остаётся |

**Остаются как есть:** line (линия, 115 строк — механика), shift, programme (кнопка «Start the programme», синонимов нет), courier / hauler / freighter, fuel, metal, parts; имена мира: Night, Ark, ring, HELM, Generation, Drive N, Earth, Exchange, Hub, Convoy, Wake / Sleep on, вкладки Yard / Fleet / Tech / Worlds / Ark.

### RU: те же канонические слова

В RU расхождений больше, чем в EN. Каноном берём то, что на плитке / кнопке:

| Вещь | RU сейчас (строк) | Канон | Заменить |
|---|---|---|---|
| еда | плитка «Провизия»; провизия 18 · рацион 22 · склад / кладовые 20 · паёк 3 · еда 3 | **провизия** | рацион (в т. ч. `u_foodUntil` «Рационов хватит до»), паёк, склад / кладовые (когда про еду), еда |
| люди | «Люди» на плитке; рук 17 · душ 1 | **люди** | рук, душ |
| судно | кнопки «Добавить судно»; судно 103 · **корпус 102** · корабль 2 | **судно** | корпус, корабль (≈ 104) |
| причал | «У причала»; причал 24 · пирс 16 | **причал** | пирс |
| рейс | «Перелёты» и «Переходы» (две подписи!); рейс 15 · перелёт 5 · переход 2 | **рейс** (= flight) | перелёт, переход, обе подписи → «Рейсы» |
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
| desk / takes the desk | 5 (5) | UI.chronTag\*, UI.gDone\*, UI.open.c3\*, UI.open.c4\*, UI.open.c5\* | HELM (`open.c3–c5` — Institute / desk → HELM, сделано по решению Никиты) |
| written off / struck off | 4 (3) | LOG.ship_written_off\*, LOG.epitaph\*, VOICE.written_off.1\*, LOG.shift_dusk2 | lost |
| commissioned | 1 (1) | LOG.drive_mark\* | ready |
| laid down / fitted out / standing by | 8 (6) | LOG.ship_ordered\*, LOG.yard_line\*, LOG.yard_renew\*, LOG.ship_ready\*, MSG.ok_build\*, MSG.ok_order\*, LOG.kit_ordered, UI.hk_m2 | ordered / built / ready |
| on the air / No carrier | 6 (5) | LOG.ship_missing\*, LOG.ship_returns\*, VOICE.ship_missing.2\*, VOICE.crash.1\*, VOICE.disaster.2\*, LOG.relay_up | in contact / No signal |
| sign on («no hands to sign on») | 3 (2) | UI.a_crew\*, LOG.crew_wait\*, MSG.orderNight\* | join the crew |
| berth (в экипаже / на ковчеге) | 6 (1) | LOG.crew_wait\*, LOG.ark_block, LOG.shift_night, LOG.shift_dusk, LOG.shift_dusk2, UI.bigArk | places / pods |
| bare / dregs (мир пуст) | 7 (5) | LOG.shift_shrink2\*, UI.cFuel\*, UI.cSurvey\*, UI.open.c1\*, MSG.needsettled\*, UI.u_noFreeBody\*, UI.u_kitDregs\* | empty / used up |
| stand / stands idle (про работу) | 12 (8) | LOG.ship_ready\*, UI.u_aKitFuel\*, UI.u_aFixFree\*, UI.u_kitIdle\*, UI.u_worksIdle\*, MSG.needreach\*, LOG.order_done_hull\*, VOICE.written_off.2\*, UI.kitStarved, UI.a_kitfuel, LOG.hub_built, UI.tut_m20 | не применялось: «stand» — слово плитки (`u_tierStand`, `u_ws_starve`), значит это термин, а не украшение; остаётся |

Всего **62 строки** с украшениями (47 в первых 30 минутах, 15 позже). Полный список — `TEXTS-PLAIN-rows.tsv`, колонки `class=D`, `words`.

RU-украшения (по тому же принципу): «жжёт / сжигает» про расход, «нанести на карту», «вычеркнут с карты», «заложен» (про строительство судна), «в эфире / несущей нет», «подписаться некому», «списан». Точный список выпишу вместе с волной 1.



## 4. Решения Никиты по словарю (22.11)

Словарь §2 принят как рекомендован, **кроме одного слова:** рейс = **flight** (не crossing; trip / crossing / run → flight). RU: провизия, люди, судно, рейс, залежь, выработан, колония, разведать, завод, тратит, Пульт. Остальные вопросы первой версии (rations, hull, seam / worked out, survey / map, works, burn → use) закрыты этим же ответом.

**Лор.** Institute / desk → HELM сделано в `open.c3–c5`. Строки «физики» (`nar_N07`, `nar_N09_1`) **не тронуты** — они в списке на решение (§7).

## 5. Что применено (волны 1–2)

Правки лежат в `work/changed-texts.tsv` (колонки table, key, en, ru; строки, которые там уже были, заменены на месте). Полный журнал «было → стало» с колонкой волны — `design/TEXTS-PLAIN-applied.tsv`.

| | строк |
|---|---|
| волна 1 — украшения первых 30 минут (класс D) | **47** |
| волна 2 — только RU (EN уже канонический): корпус → судно, рацион → провизия, пирс → причал, жила → залежь | **95** |
| волна 2 — синонимы EN (и RU вместе с ними) | **93** |
| **всего изменено** | **235** (EN изменён в 140 строках, RU в 207) |

Из 93 строк EN-синонимов 6 нашлись вторым проходом: классификатор их пропустил (`LOG.depleted`, `MSG.depleted`, `MSG.needsettled`, `UI.h_free_1`, `UI.u_stEvacOut`, `UI.evacW_orderC`). Что осталось на волну 3: **63 строки** уровня «позже» (ковчег, Ночь, хабы, наборы машин, мятеж) — не трогал.

### Характерные пары

| Ключ | Было (EN / RU) | Стало (EN / RU) |
|---|---|---|
| `UI.h_earth_2` | Rations last until — the year the larder is empty at today's burn.<br>Рационов хватит до — год, когда склады опустеют при нынешнем расходе. | Rations last until — the year they run out at today's use.<br>Провизии хватит до — год, когда она кончится при нынешнем расходе. |
| `MSG.crew` | Not enough hands at Earth to man her.<br>На Земле не хватает рук, чтобы её укомплектовать. | Not enough people at Earth to crew her.<br>На Земле не хватает людей, чтобы укомплектовать судно. |
| `MSG.range` | That hull is short-legged for a ring that far out. A bigger class, or a newer generation, can make it.<br>Этому корпусу не хватает дальности до этого кольца. Нужен класс побольше или новое поколение. | That hull cannot reach a ring that far out. A bigger class, or a newer generation, can make it.<br>Этому судну не хватает дальности до этого кольца. Нужен класс побольше или новое поколение. |
| `LOG.ship_written_off` | Hull {n} written off. {c} hands lost with her.<br>Корпус {n} списан. Вместе с ним {c} рук. | Hull {n} lost. {c} people went with her.<br>Судно {n} потеряно. Вместе с ним {c} человек. |
| `UI.a_idlehands` | {n} hands sitting at Earth with nothing to do. Build hulls or chart further out — both spend them.<br>{n} рук сидят на Земле без дела. Строй корпуса или черти дальше — и то и другое их тратит. | {n} people sitting at Earth with nothing to do. Build hulls or survey further out — both spend them.<br>{n} человек сидят на Земле без дела. Строй суда или разведывай дальше — и то и другое их тратит. |
| `UI.open.c3` | A hundred nations would race each other to the same rocks. So there is one Institute, and at its centre one desk. It answers to no government, and it never sleeps.<br>Сто стран гонялись бы за одними и теми же камнями. Поэтому Институт один, и в его центре — один пульт. Он не подчиняется ни одному правительству и никогда не спит. | A hundred nations would race each other to the same rocks. So there is one HELM. It answers to no government, and it never sleeps.<br>Сто стран гонялись бы за одними и теми же камнями. Поэтому Пульт один. Он не подчиняется ни одному правительству и никогда не спит. |
| `LOG.ship_missing` | HULL {n} OVERDUE ON THE {p} RUN. No carrier.<br>КОРПУС {n} НЕ ВЫШЕЛ НА СВЯЗЬ НА ЛИНИИ {p}. Несущей нет. | HULL {n} OVERDUE ON THE {p} LINE. No signal.<br>СУДНО {n} НЕ ВЫШЛО НА СВЯЗЬ НА ЛИНИИ {p}. Сигнала нет. |
| `UI.u_dryLead` | The seam is dead: {n} {r} still on the surface. Haul it home, then evacuate.<br>Жила мертва: на поверхности ещё {n} ({r}). Вывезите, потом эвакуируйте. | The seam is worked out: {n} {r} still on the surface. Haul it home, then evacuate.<br>Залежь выработана: на поверхности ещё {n} ({r}). Вывезите, потом эвакуируйте. |
| `UI.a_crew` | {n} hull(s) wait at the pier with no hands to sign on. The crossings take crews; Earth is not replacing them.<br>Корпусов ждёт на пирсе без экипажа: {n}. Перелёты забирают людей, Земля их не восполняет. | {n} hull(s) wait at the pier with no people to join the crew. The flights take crews; Earth is not replacing them.<br>Судов ждёт на причале без экипажа: {n}. Рейсы забирают людей, Земля их не восполняет. |
| `LOG.shift_hungry` | SHIFT {n} TAKES THE HELM with the larders empty. The last operator's note is one line: rations first.<br>СМЕНА {n} ПРИНИМАЕТ ПУЛЬТ при пустых складах. Записка прошлого оператора в одну строку: сначала провизия. | SHIFT {n} TAKES THE HELM with no rations in store. The last operator's note is one line: rations first.<br>СМЕНА {n} ПРИНИМАЕТ ПУЛЬТ без провизии. Записка прошлого оператора в одну строку: сначала провизия. |
| `UI.crossings` | Crossings<br>Перелёты | Flights<br>Рейсы |
| `UI.cFood` | Earth burns rations too. Hunger kills faster than anything else.<br>Провизию Земля тоже сжигает. Голод убивает быстрее всего. | Earth uses rations too. Hunger kills faster than anything else.<br>Провизию Земля тоже тратит. Голод убивает быстрее всего. |

## 6. Счёт слов до и после

Считал скриптом по строкам листа без терминала `tm_*` (1802 строки): «30 мин» — выборка первых 30 минут (867 строк), «вся игра» — все 1802. Регулярные выражения грубые: «hand» в «by hand», «ship» в «Ship metal» (глагол), «lift» в «Lifting off» (буквальный взлёт), «burn» про топливо (оставлено намеренно) тоже считаются.

**EN — слова, которые должны уйти**

| слово | 30 мин до | 30 мин после | вся игра до | вся игра после |
|---|---|---|---|---|
| food | 5 | 0 | 5 | 0 |
| larder | 5 | 0 | 8 | 3 |
| hands | 20 | 2 | 43 | 25 |
| ship (noun) | 5 | 3 | 17 | 15 |
| crossing | 8 | 0 | 14 | 6 |
| trip | 2 | 0 | 10 | 8 |
| deposit | 2 | 0 | 7 | 5 |
| dead/exhausted/spent/bare seam | 20 | 3 | 34 | 17 |
| settlement | 8 | 0 | 12 | 4 |
| chart | 26 | 0 | 58 | 32 |
| industrial | 6 | 0 | 13 | 7 |
| lift | 20 | 1 | 32 | 13 |
| desk | 5 | 0 | 21 | 16 |
| Institute | 1 | 0 | 2 | 1 |
| burn | 17 | 3 | 26 | 12 |
| kit | 3 | 0 | 20 | 17 |

**EN — слова канона**

| слово | 30 мин до | 30 мин после | вся игра до | вся игра после |
|---|---|---|---|---|
| rations | 33 | 39 | 56 | 62 |
| people | 39 | 54 | 72 | 87 |
| hull | 158 | 160 | 294 | 296 |
| flight | 3 | 13 | 4 | 14 |
| seam | 21 | 22 | 37 | 38 |
| worked out | 9 | 21 | 16 | 28 |
| colony | 5 | 13 | 14 | 22 |
| survey | 12 | 27 | 27 | 42 |
| map | 2 | 12 | 6 | 16 |
| works | 29 | 35 | 42 | 48 |
| evacuate | 13 | 30 | 19 | 36 |
| HELM | 21 | 26 | 46 | 51 |
| use/uses | 2 | 15 | 2 | 15 |
| package | 2 | 5 | 7 | 10 |

**RU — слова, которые должны уйти**

| слово | 30 мин до | 30 мин после | вся игра до | вся игра после |
|---|---|---|---|---|
| рацион | 20 | 0 | 25 | 5 |
| паёк | 2 | 0 | 4 | 2 |
| еда | 3 | 0 | 3 | 0 |
| рук (руки) | 15 | 1 | 26 | 12 |
| корпус | 91 | 0 | 176 | 85 |
| корабль | 2 | 0 | 3 | 1 |
| перелёт | 5 | 0 | 10 | 5 |
| переход | 2 | 0 | 3 | 1 |
| жила | 16 | 0 | 27 | 11 |
| мёртв | 6 | 1 | 10 | 5 |
| поселение | 8 | 0 | 13 | 5 |
| нанести | 16 | 0 | 30 | 14 |
| промышленн | 6 | 0 | 12 | 6 |
| пирс | 8 | 0 | 19 | 11 |
| сжигает/жжёт | 11 | 3 | 21 | 13 |
| Институт | 1 | 0 | 2 | 1 |

**RU — слова канона**

| слово | 30 мин до | 30 мин после | вся игра до | вся игра после |
|---|---|---|---|---|
| провизия | 14 | 39 | 30 | 55 |
| люди | 48 | 59 | 93 | 104 |
| судно | 52 | 135 | 87 | 170 |
| рейс | 8 | 12 | 22 | 26 |
| залежь | 7 | 22 | 13 | 28 |
| выработан | 18 | 24 | 36 | 42 |
| колония | 5 | 13 | 14 | 22 |
| разведать | 13 | 28 | 29 | 44 |
| завод | 29 | 35 | 43 | 49 |
| причал | 15 | 23 | 33 | 41 |
| тратит | 5 | 13 | 9 | 17 |
| Пульт | 26 | 26 | 66 | 66 |
| эвакуир | 13 | 26 | 19 | 32 |


**Остатки в первых 30 минутах, оставленные намеренно:** `burn` про топливо (`tut_m2`, `h_world_6`, `u_kitIdle`: «burns fuel»); `hand` в «by hand» (`copyfail`, `u_aKitFuelC`); `ship` как глагол («Ship metal there first», «mine and ship») и плейсхолдер `{ship}`; `lift` как буквальный взлёт (`VOICE.evacuated.1`); `dock` как действие «пристыковаться» (`u_dock`, `queued`); «stores» в `u_ringBody` и `u_hubStore` — не про еду; «spent» про топливо и почву (`cFuel`, `open.c1`).

## 7. Что не сделано и что на решение

- **Волна 3** — 63 строки уровня «позже» и остатки в колонке «вся игра» из §6 (hands 25, chart 32, desk 16, kit 17, корпус 85 и т. д.).
- **Строки «физики»** (`nar_N07`, `nar_N09_1`) и лор-текст, противоречащий Пульту. `open.c3` по-прежнему говорит «сто стран»: по лору 20.10 страны не было; смысл не менял, как просили. Решение: чинить в волне 3 или отдельно.
- **Длиннее оригинала более чем на 10 %** (6 EN-строк): `u_lastLift` (Last lift → Last evacuation), `u_aLift`, `u_seamDead`, `u_aDead`, `u_aDry` (dead → worked out), `fl_kit` (Kits → Packages). Слово канона длиннее украшения; смотрел на 390 px (см. §8).
- **Лист и `texts/`:** не трогал. `texts-check` предупреждает: 4 строки `texts-v5.44-append.csv` (`UI.ord_rwYard`, `UI.fl_kit`, `UI.fl_eat`, `LOG.drive_mark`) отличаются от сборки, лист получит старый текст, пока итерацию не закроют. `UI.fl_drive` не трогал (его правит `claude/v545-costs-178ff3`): конфликт слияния возможен в `work/changed-texts.tsv`.
- **Японская сборка** (`texts/ja/`): 140 изменённых EN-строк надо перевести заново.
- **Код** (`core.js`, `ui.js`): игровых строк, зашитых в код, с этими словами не нашёл (grep по `larder|chart|crossing|settlement|Institute|hands|industrial world|burn`: только комментарии). Подсказки обучения `TMSG` лежат в таблице UI и правятся там же.
- **Сборки** `work/page.html`, `work/artifact.html`, `work/long-night.html` в коммит не включены: build.py пересобирает их при проверках; `play/` не тронут.

## 8. Проверки

- **Сборка** `cd work && py -3 ../tools/build.py`: 1939 строк, изменено 395, плейсхолдеры `{x}` совпадают (build.py проверяет EN и RU).
- **`node tools/texts-check.js`:** ошибок 0, предупреждений 4 (3 — старые «не использовано в коде / динамические ключи»; 1 — 4 строки `texts-v5.44-append.csv` отличаются от сборки, см. §7). Lint: ошибок 0.
- **`bash tools/regress.sh smoke`:** PASS (30/30).
- **`bash tools/regress.sh full --quiet` (до правки сценариев):** 96 PASS · 24 FAIL. `fuzz` 12/12 чисто, `sim` PASS и **= эталон** (idle 0/8, greedy 0/8, rush 6/8, serial 8/8, ark 6/8, bank 7/8), эталон не трогал. 13 сценариев упали на старых строках ожидания: `pw24 pw36 pw37 pw40 pw47 pw48 pw50 pw57 pw58 pw59 pw62 pw66` — ожидания привязаны к словам (`kit weighs`, `the yards lay one down`, `to lift`, `THE LARDERS`, `Last lift`, `the works burn`, `Chart ring`, счёт строк `desk` и т. д.); `pw20` и краш страницы в `pw62` не воспроизвелись в чистом прогоне (первый раз шли параллельно с другим прогоном).
- **Сценарии обновлены** (12 файлов `tools/pw*.js`, 25 строк: регулярки и имена проверок под новые слова, смысл проверок тот же). Два исправления вне правила «слово»: в `pw40` в JS-строке `new RegExp('Last …\s*')` терялся пробел — поправлено на `\s*`; в `pw66` негатив про «seam dead» усилен до `seam is (dead|worked out)`. Правки `pw57` и `pw59` под «machines stop» я откатил: «stand» — слово канона (плитка `u_tierStand`, `u_ws_starve` «works stand»), значит `u_kitIdle` и `u_kitDregs` остаются «stand».
- **Повторный прогон после правок:** `smoke pw20 pw24 pw36 pw37 pw40 pw47 pw48 pw50 pw57 pw58 pw59 pw62 pw66` — все PASS. Полный `full` после правки сценариев целиком **не гонял**; остальные сценарии прошли в первом `full` на тех же текстах.
- **`/playtest` на 390x844, 3 минуты** (`work/playtest/2026-11-22-02-25-mobile/`): жива, год 225, crit 0, warn 3 (две обрезанные строки журнала голосов `span.ltl`: «Down. 18 of us, one dome…» и «Hull 13. I took the bridge…» — текст EN не менялся; бейдж советника 0 ≠ 1 строка). Снимки на 390 px — страница масштабируется целиком, мелкий текст на них не читается; слова проверял по тексту страницы в сценариях, а не по снимкам. Ширину правленых строк на экране я глазами **не** подтвердил.

