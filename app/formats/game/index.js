// «Заместитель Пилата» — кампания «20 историй», формат «Заместитель Пилата» (bsa.game).
// Сборка: node formats/game/build20.mjs. Логика партии — дословно play() из narrative/pilate20/sim.mjs (вставляется на место @SIM).
// Здесь только переходник: кадры симулятора → экраны sections[0] (контракт экрана v7, см. ENGINE.md).
// Ход хранится журналом: [{t:'seed',seed}, действия…]; состояние — повтором журнала.
(function (BSA) {
  'use strict';
  const DATA = {"title":"Заместитель Пилата","source":"source/BSA_Pilate_20_Stories.md","setting":"Авторские игровые истории о Кесарии Приморской. Евангельская весть в R02 и F05 — об исцелении слуги сотника (Мф. 8:5–13, Лк. 7:1–10).","initial_stats":{"pilate":50,"treasury":50,"order":50,"communities":50},"initial_wallet":40,"salary":{"deputy_prefect":100,"gate_chief":40,"gate_special":70},"remittances":[{"key":"housing","label":"Семье на жильё","amount":16,"required":true,"missed":null},{"key":"bread","label":"На хлеб","amount":10,"missed":null,"required":true},{"key":"fuel","label":"На дрова и масло","amount":6,"surcharge":[0,2,4,6,8],"missed":["Теперь Ливия спит рядом со мной. Так в комнате теплее.","Топим только одну комнату. Ливия говорит, что так даже уютнее, но я вижу, как она кутается.","Масла почти не осталось. Вечерами мы сидим без огня и вспоминаем тебя."],"saving":1},{"key":"physician","label":"Лекарю для Ливии","amount":8,"missed":["В этот раз я купила только то, что лекарь назначил прежде.","Лекарь спрашивал, почему мы давно не приходили. Я сказала, что жду твоего письма.","Я больше не могу откладывать его приход. Завтра попрошу соседку одолжить нам немного серебра."],"saving":1}],"rome":{"label":"Дорога Ливии в Рим","target":198},"months":{"deputy_screens":[26,28],"gates_at":3,"count":3,"days":30},"demotion_orders":{"pilate":{"0":"Пилат больше вам не верит: ваши решения слишком часто шли против него. Из претории вас убирают. Ваше место теперь у городских ворот.","100":"В претории шепчутся, что Кесарией правите вы, а не префект. Пилат такого не прощает. Ваше место теперь у городских ворот."},"treasury":{"0":"Казна пуста, и гарнизону нечем платить. Префект отнимает у вас ключи от сундуков. Ваше место теперь у городских ворот.","100":"Сундуки ломятся, а город чинит дороги своими руками. Из Рима спрашивают, куда уходят деньги. Префект убирает вас от казны. Ваше место теперь у городских ворот."},"order":{"0":"На улицах драки, у ворот толпа, стража не справляется. Префект решил, что вы не удержали город. Ваше место теперь у городских ворот.","100":"Солдаты на каждом углу, город молчит и копит злобу. Префект боится бунта от вашей строгости. Ваше место теперь у городских ворот."},"communities":{"0":"Общины Кесарии жалуются на вас в один голос. Префект не хочет ссориться со всем городом из-за одного человека. Ваше место теперь у городских ворот.","100":"Общины носят вам дары наперебой, и префект спрашивает, чей вы человек: его или их. Ваше место теперь у городских ворот."}},"stories":[{"id":"P01","title":"Цена дешёвого зерна","start":"P01_A"},{"id":"P02","title":"После шторма","start":"P02_A"},{"id":"P03","title":"Пурпурная вода","start":"P03_A"},{"id":"P04","title":"Слишком смешная пьеса","start":"P04_A"},{"id":"P05","title":"Работы в субботу","start":"P05_A"},{"id":"P06","title":"Дорога через оливковую рощу","start":"P06_A"},{"id":"P07","title":"Серебро, которого не хватает","start":"P07_A"},{"id":"P08","title":"Должность для сына","start":"P08_A"},{"id":"P09","title":"Пять императоров на одной площади","start":"P09_A"},{"id":"P10","title":"Семена следующего года","start":"P10_A"},{"id":"P11","title":"Вода для бедного квартала","start":"P11_A"},{"id":"P12","title":"Беглец из Галилеи","start":"P12_A"},{"id":"P13","title":"Перстень с орлом","start":"P13_A"},{"id":"P14","title":"Письмо, которое никто не понял","start":"P14_A"},{"id":"P15","title":"Семнадцать ослов","start":"P15_A"},{"id":"G01","title":"Повитуха у закрытых ворот","start":"G01_A"},{"id":"G02","title":"Три письма с одной печатью","start":"G02_A"},{"id":"G03","title":"Человек, которого ищут","start":"G03_A"},{"id":"G04","title":"Паломники и погребальная процессия","start":"G04_A"},{"id":"G05","title":"Гусь, который не желает покидать город","start":"G05_A"}],"nodes":[{"id":"P01_A","story_id":"P01","required_role":"deputy_prefect","speaker":"Деметрий","speaker_role":"купец","portrait_key":"demetrios_grain_merchant","text":"Господин, гарнизон Кесарии ест много хлеба, а я продаю зерно дешевле всех. Отдайте все поставки мне одному, без других купцов, и казна сбережёт серебро. По рукам?","choices":[{"label":"Нет","next":"P01_C","effects":[{"type":"stat","key":"communities","delta":5},{"type":"flag","key":"grain_contract","value":"open"}]},{"label":"Да","next":"P01_B","effects":[{"type":"stat","key":"treasury","delta":10},{"type":"stat","key":"communities","delta":-5},{"type":"flag","key":"grain_contract","value":"exclusive"}]}],"start":true,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":3,"honest_choice":0,"labels":["Отказать","По рукам"]},{"id":"P01_B","story_id":"P01","required_role":"deputy_prefect","speaker":"Иаков","speaker_role":"торговец зерном","portrait_key":"jacob_grain_merchant","text":"С тех пор как всё зерно гарнизону возит Деметрий, мой склад стоит пустой. Даже мыши ушли. Пустите других купцов снова к поставкам?","choices":[{"label":"Нет","next":"P01_D","effects":[{"type":"stat","key":"communities","delta":-10},{"type":"flag","key":"grain_contract","value":"exclusive"}]},{"label":"Да","next":"P01_E","effects":[{"type":"stat","key":"communities","delta":5},{"type":"flag","key":"grain_contract","value":"open"},{"type":"flag","key":"demetrios","value":-5}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":2,"labels":["Нет","Пустить"]},{"id":"P01_C","story_id":"P01","required_role":"deputy_prefect","speaker":"Деметрий","speaker_role":"купец","portrait_key":"demetrios_grain_merchant","text":"Пусть другие купцы останутся. Отдайте мне хотя бы половину поставок зерна. Цена прежняя. Уговорились?","choices":[{"label":"Нет","next":"P01_E1","effects":[{"type":"flag","key":"grain_half","value":false}]},{"label":"Да","next":"P01_F","effects":[{"type":"stat","key":"treasury","delta":5},{"type":"flag","key":"grain_contract","value":"half"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":3,"labels":["Отказать","Уговорились"]},{"id":"P01_D","story_id":"P01","required_role":"deputy_prefect","speaker":"Деметрий","speaker_role":"купец","portrait_key":"demetrios_grain_merchant","text":"Все поставки зерна остались за мной, как вы решили. Но в Александрии зерно подорожало, и вам придётся платить мне больше. Согласны?","choices":[{"label":"Нет","next":"P01_G","other_cards":[1,3],"effects":[{"type":"stat","key":"order","delta":-5},{"type":"flag","key":"grain_supply","value":"at_risk"}]},{"label":"Да","next":"P01_H","effects":[{"type":"stat","key":"treasury","delta":-10},{"type":"flag","key":"grain_price","value":"raised"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"urgent":true,"min_days_before_next":2,"labels":["Отказать","Платить больше"]},{"id":"P01_E","story_id":"P01","required_role":"deputy_prefect","speaker":"Иаков","speaker_role":"торговец зерном","portrait_key":"jacob_grain_merchant","text":"Вы снова пустили нас к поставкам наравне с Деметрием. Мы, купцы, сложились и отдадим зерно ещё дешевле. Примете?","choices":[{"label":"Нет","next":"P01_E2","effects":[{"type":"flag","key":"grain_contract","value":"open"}]},{"label":"Да","next":"P01_E3","effects":[{"type":"stat","key":"treasury","delta":10},{"type":"stat","key":"communities","delta":5},{"type":"flag","key":"grain_contract","value":"coalition"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":2,"labels":["Отказать","Принять"]},{"id":"P01_F","story_id":"P01","required_role":"deputy_prefect","speaker":"Деметрий","speaker_role":"купец","portrait_key":"demetrios_grain_merchant","text":"На половине поставок я заработал на второй корабль. Хотите, буду возить гарнизону и оливковое масло?","choices":[{"label":"Нет","next":"P01_E4","effects":[{"type":"flag","key":"oil_contract","value":false}]},{"label":"Да","next":"P01_E5","effects":[{"type":"stat","key":"order","delta":5},{"type":"stat","key":"treasury","delta":-5},{"type":"flag","key":"oil_contract","value":true}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":2,"labels":["Не нужно","Возить масло"]},{"id":"P01_G","story_id":"P01","required_role":"deputy_prefect","speaker":"Смотритель запасов","speaker_role":"смотритель запасов гарнизона","portrait_key":"garrison_supply_keeper","text":"Вы не подняли Деметрию цену, и он перестал возить зерно. В амбаре гарнизона уже видно дно. Разорвём его договор и купим у других?","choices":[{"label":"Нет","next":"P01_E6","effects":[{"type":"stat","key":"order","delta":-15},{"type":"stat","key":"pilate","delta":-10},{"type":"flag","key":"grain_supply","value":"shortage"}]},{"label":"Да","next":"P01_E2","effects":[{"type":"stat","key":"treasury","delta":-10},{"type":"stat","key":"order","delta":5},{"type":"flag","key":"grain_contract","value":"open"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"labels":["Ждать","Разорвать"]},{"id":"P01_H","story_id":"P01","required_role":"deputy_prefect","speaker":"Казначей","speaker_role":"казначей","portrait_key":"treasurer","text":"Вы стали платить Деметрию больше. А я сверил его счета: в Александрии он покупает по прежней цене. Разорвём договор и потребуем вернуть переплату?","choices":[{"label":"Нет","next":"P01_E7","effects":[{"type":"stat","key":"treasury","delta":-10},{"type":"stat","key":"pilate","delta":-10},{"type":"flag","key":"treasurer","value":-5}]},{"label":"Да","next":"P01_E8","effects":[{"type":"stat","key":"treasury","delta":5},{"type":"stat","key":"pilate","delta":5},{"type":"flag","key":"grain_contract","value":"cancelled"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":2,"labels":["Оставить","Потребовать"]},{"id":"P01_E1","story_id":"P01","required_role":"any","speaker":"Деметрий","speaker_role":"купец","portrait_key":"demetrios_grain_merchant","text":"Раз вы не дали мне даже половины поставок, повезу зерно в Птолемаиду. Там тоже едят хлеб, господин","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P01_E2","story_id":"P01","required_role":"any","speaker":"Смотритель запасов","speaker_role":"смотритель запасов гарнизона","portrait_key":"garrison_supply_keeper","text":"Сегодня к амбарам пришли повозки сразу от четырёх купцов. Если один снова поднимет цену, без хлеба мы не останемся","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P01_E3","story_id":"P01","required_role":"any","speaker":"Иаков","speaker_role":"торговец зерном","portrait_key":"jacob_grain_merchant","text":"Впервые мы с соседями работаем вместе, а не сбиваем друг другу цены. Жена говорит, я стал лучше спать","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P01_E4","story_id":"P01","required_role":"any","speaker":"Деметрий","speaker_role":"купец","portrait_key":"demetrios_grain_merchant","text":"Половина поставок за мной, а масло я теперь продаю горожанам. Дела идут, господин, дела идут","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P01_E5","story_id":"P01","required_role":"any","speaker":"Казначей","speaker_role":"казначей","portrait_key":"treasurer","text":"Деметрий возит гарнизону и зерно, и масло, а другие купцы остались на рынке. Пока это выгодно всем. Пока","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P01_E6","story_id":"P01","required_role":"any","speaker":"Смотритель запасов","speaker_role":"смотритель запасов гарнизона","portrait_key":"garrison_supply_keeper","text":"Договор с Деметрием ещё в силе, а зерна от него нет. Солдаты уже спрашивают, не будут ли им платить мукой из обещаний","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P01_E7","story_id":"P01","required_role":"any","speaker":"Казначей","speaker_role":"казначей","portrait_key":"treasurer","text":"Мы так и платим Деметрию лишнее. Молюсь, чтобы Пилат не заглянул в эти счета","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P01_E8","story_id":"P01","required_role":"any","speaker":"Иаков","speaker_role":"торговец зерном","portrait_key":"jacob_grain_merchant","text":"Договор Деметрия разорван. Наши склады снова открыты, и мы повезём гарнизону зерно по честной цене","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P02_A","story_id":"P02","required_role":"deputy_prefect","speaker":"Смотритель гавани","speaker_role":"смотритель гавани","portrait_key":"harbour_master","text":"Половину западного причала унесло в море. Два больших корабля стоят на рейде, а грузчики сидят без работы. Дадите денег на починку?","choices":[{"label":"Нет","next":"P02_C","effects":[{"type":"stat","key":"order","delta":-10},{"type":"flag","key":"west_pier","value":"closed"}]},{"label":"Да","next":"P02_B","effects":[{"type":"stat","key":"treasury","delta":-10},{"type":"flag","key":"west_pier","value":"repair"}]}],"start":true,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":2,"labels":["Отложить","Починить"]},{"id":"P02_B","story_id":"P02","required_role":"deputy_prefect","speaker":"Плотник","speaker_role":"корабельный плотник","portrait_key":"shipwright","text":"Мы чинили причал, как вы велели, и нашли гниль под настилом. Залатаем сверху, и следующий шторм унесёт всё снова. Оплатите новое основание?","choices":[{"label":"Нет","next":"P02_E1","effects":[{"type":"stat","key":"order","delta":-10},{"type":"flag","key":"west_pier","value":"patched"}]},{"label":"Да","next":"P02_E2","effects":[{"type":"stat","key":"treasury","delta":-5},{"type":"stat","key":"order","delta":10},{"type":"flag","key":"west_pier","value":"reinforced"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":5,"labels":["Залатать","Укрепить"]},{"id":"P02_C","story_id":"P02","required_role":"deputy_prefect","speaker":"Береника","speaker_role":"судовладелица","portrait_key":"berenice_shipowner","text":"Раз казна не дала денег на причал, мы, хозяева кораблей, починим его сами. Только разгружаться там первыми будем мы. Согласны?","choices":[{"label":"Нет","next":"P02_E3","effects":[{"type":"stat","key":"treasury","delta":-5},{"type":"stat","key":"communities","delta":-10},{"type":"flag","key":"west_pier","value":"closed"}]},{"label":"Да","next":"P02_D","effects":[{"type":"stat","key":"treasury","delta":5},{"type":"stat","key":"order","delta":5},{"type":"flag","key":"west_pier","value":"owners_priority"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":6,"labels":["Отказать","Согласиться"]},{"id":"P02_D","story_id":"P02","required_role":"deputy_prefect","speaker":"Смотритель гавани","speaker_role":"смотритель гавани","portrait_key":"harbour_master","text":"Купцы починили причал и разгружаются первыми, как вы обещали. Но теперь они держат там и пустые корабли, а остальные ждут в море. Оставим первенство только для тех, кто с грузом?","choices":[{"label":"Нет","next":"P02_E4","effects":[{"type":"stat","key":"order","delta":-5},{"type":"stat","key":"communities","delta":-5},{"type":"flag","key":"west_pier","value":"blocked"}]},{"label":"Да","next":"P02_E5","effects":[{"type":"stat","key":"order","delta":5},{"type":"stat","key":"communities","delta":-5},{"type":"flag","key":"west_pier","value":"loading_priority"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":2,"labels":["Не вмешиваться","Ограничить"]},{"id":"P02_E1","story_id":"P02","required_role":"any","speaker":"Плотник","speaker_role":"корабельный плотник","portrait_key":"shipwright","text":"Причал снова открыт. Но без нового основания я не поручусь за него и до следующей зимы","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P02_E2","story_id":"P02","required_role":"any","speaker":"Смотритель гавани","speaker_role":"смотритель гавани","portrait_key":"harbour_master","text":"Корабли вернулись к западному причалу. Сегодня грузчики впервые за месяц пришли домой с деньгами","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P02_E3","story_id":"P02","required_role":"any","speaker":"Смотритель гавани","speaker_role":"смотритель гавани","portrait_key":"harbour_master","text":"Западный причал всё ещё закрыт. Двое судовладельцев уже разгружаются в Иоппии","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P02_E4","story_id":"P02","required_role":"any","speaker":"Рыбак","speaker_role":"рыбак","portrait_key":"harbour_fisherman","text":"Купцы распоряжаются причалом как своим двором. Мы с лодками ждём, пока они наговорятся","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P02_E5","story_id":"P02","required_role":"any","speaker":"Береника","speaker_role":"судовладелица","portrait_key":"berenice_shipowner","text":"Мои корабли разгружаются первыми, пока везут товар. Справедливо. Ещё несколько рейсов, и я верну серебро, которое отдала за причал","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P03_A","story_id":"P03","required_role":"deputy_prefect","speaker":"Антигон","speaker_role":"владелец красильни","portrait_key":"antigonus_dyer","text":"Чуете запах, господин? Это пурпур. За морем за него платят серебром. Мне тесно: дайте соседний участок у берега, и я найму ещё двадцать человек. Отдадите?","choices":[{"label":"Нет","next":"P03_C","effects":[{"type":"flag","key":"dye_works","value":"unchanged"}]},{"label":"Да","next":"P03_B","effects":[{"type":"stat","key":"treasury","delta":10},{"type":"stat","key":"order","delta":5},{"type":"flag","key":"dye_works","value":"expanded"}]}],"start":true,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":3,"labels":["Отказать","Отдать участок"]},{"id":"P03_B","story_id":"P03","required_role":"deputy_prefect","speaker":"Дина","speaker_role":"рыбачка","portrait_key":"dina_fisher","text":"С тех пор как красильня Антигона выросла, вода у наших лодок воняет гнилыми раковинами. Рыба ушла. Велите ему сливать грязь подальше от лодок?","choices":[{"label":"Нет","next":"P03_D","effects":[{"type":"stat","key":"communities","delta":-10},{"type":"flag","key":"fishing","value":"dirty_water"}]},{"label":"Да","next":"P03_E1","effects":[{"type":"stat","key":"communities","delta":10},{"type":"flag","key":"dye_discharge","value":"diverted"},{"type":"flag","key":"dye_works_cost","value":"raised"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":2,"labels":["Не вмешиваться","Велеть"]},{"id":"P03_C","story_id":"P03","required_role":"deputy_prefect","speaker":"Антигон","speaker_role":"владелец красильни","portrait_key":"antigonus_dyer","text":"Земли вы мне не дали. А у нескольких ремесленников мастерские стоят пустыми. Позволите нам сложиться и работать вместе в другом квартале?","choices":[{"label":"Нет","next":"P03_E2","effects":[{"type":"flag","key":"dye_works","value":"unchanged"}]},{"label":"Да","next":"P03_E3","effects":[{"type":"stat","key":"order","delta":5},{"type":"stat","key":"treasury","delta":10},{"type":"flag","key":"dye_works","value":"cooperative"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":3,"labels":["Отказать","Разрешить"]},{"id":"P03_D","story_id":"P03","required_role":"deputy_prefect","speaker":"Представитель рыбаков","speaker_role":"представитель рыбаков","portrait_key":"fishermen_representative","text":"Антигон по-прежнему льёт грязь у наших лодок: вы ему ничего не сказали. Отдайте нам другой берег, стоянку мы перенесём сами. Разрешите?","choices":[{"label":"Нет","next":"P03_E4","effects":[{"type":"stat","key":"communities","delta":-5},{"type":"stat","key":"order","delta":-10},{"type":"flag","key":"fishing","value":"shrunk"}]},{"label":"Да","next":"P03_E5","effects":[{"type":"stat","key":"communities","delta":5},{"type":"flag","key":"fishing","value":"relocated"},{"type":"flag","key":"shore_land_used","value":true}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":3,"labels":["Отказать","Разрешить"]},{"id":"P03_E1","story_id":"P03","required_role":"any","speaker":"Дина","speaker_role":"рыбачка","portrait_key":"dina_fisher","text":"Антигон отвёл грязную воду подальше. Рыба вернулась, а его ткани всё такие же красные","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P03_E2","story_id":"P03","required_role":"any","speaker":"Антигон","speaker_role":"владелец красильни","portrait_key":"antigonus_dyer","text":"Ладно, господин. Останусь в старой мастерской. Только моим красильщикам теперь придётся работать по ночам","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P03_E3","story_id":"P03","required_role":"any","speaker":"Ремесленник","speaker_role":"ремесленник","portrait_key":"dye_quarter_artisan","text":"Мы открыли общую красильню в другом квартале. У меня впервые за год появились заказы","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P03_E4","story_id":"P03","required_role":"any","speaker":"Дина","speaker_role":"рыбачка","portrait_key":"dina_fisher","text":"Часть рыбаков ушла с прежней стоянки. Не у всех есть силы начинать на новом месте","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P03_E5","story_id":"P03","required_role":"any","speaker":"Дина","speaker_role":"рыбачка","portrait_key":"dina_fisher","text":"Новую стоянку мы обжили. Лодки больше не пахнут пурпуром, и слава Богу","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P04_A","story_id":"P04","required_role":"deputy_prefect","speaker":"Филон","speaker_role":"руководитель театральной труппы","portrait_key":"philon_actor","text":"Мы привезли комедию про чиновника, который берёт плату даже за воздух. В Антиохии смеялись до слёз. Ваш казначей, клянусь, нам не позировал. Позволите сыграть?","choices":[{"label":"Нет","next":"P04_C","effects":[{"type":"stat","key":"communities","delta":-5},{"type":"flag","key":"troupe","value":-5},{"type":"flag","key":"play","value":"banned"}]},{"label":"Да","next":"P04_B","effects":[{"type":"stat","key":"communities","delta":5},{"type":"flag","key":"play","value":"official_comedy"}]}],"start":true,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":2,"labels":["Запретить","Разрешить"]},{"id":"P04_B","story_id":"P04","required_role":"deputy_prefect","speaker":"Казначей","speaker_role":"казначей","portrait_key":"treasurer","text":"Господин, весь город решил, что эта комедия про меня! Мои же писцы прячут улыбки, когда я вхожу. Запретим представления?","choices":[{"label":"Нет","next":"P04_D","effects":[{"type":"stat","key":"communities","delta":5},{"type":"stat","key":"pilate","delta":-5},{"type":"flag","key":"treasurer","value":-5}]},{"label":"Да","next":"P04_E1","effects":[{"type":"stat","key":"communities","delta":-5},{"type":"stat","key":"pilate","delta":5},{"type":"flag","key":"play","value":"banned_after_opening"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":2,"labels":["Пусть играют","Запретить"]},{"id":"P04_C","story_id":"P04","required_role":"deputy_prefect","speaker":"Филон","speaker_role":"руководитель театральной труппы","portrait_key":"philon_actor","text":"Комедию о чиновнике вы не разрешили. Ладно. Сыграем про жадного старика и его осла. На этот раз ни одного чиновника, только осёл. Позволите?","choices":[{"label":"Нет","next":"P04_E2","effects":[{"type":"stat","key":"communities","delta":-5},{"type":"flag","key":"play","value":"troupe_leaves"}]},{"label":"Да","next":"P04_E3","effects":[{"type":"stat","key":"communities","delta":5},{"type":"flag","key":"play","value":"donkey_comedy"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":2,"labels":["Запретить","Разрешить"]},{"id":"P04_D","story_id":"P04","required_role":"deputy_prefect","speaker":"Филон","speaker_role":"руководитель театральной труппы","portrait_key":"philon_actor","text":"Вы не поверите: ваш казначей сам пришёл к нам и сочинил ещё три сцены. Смешные! Сыграть их для служащих префекта?","choices":[{"label":"Нет","next":"P04_E4","effects":[{"type":"flag","key":"play","value":"official_comedy"}]},{"label":"Да","next":"P04_E5","effects":[{"type":"stat","key":"pilate","delta":5},{"type":"flag","key":"play","value":"staff_performance"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":2,"labels":["Не нужно","Сыграть"]},{"id":"P04_E1","story_id":"P04","required_role":"any","speaker":"Филон","speaker_role":"руководитель театральной труппы","portrait_key":"philon_actor","text":"Вы запретили комедию, и теперь её пересказывают на каждом углу рынка. Такой славы у нас ещё не было, господин","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P04_E2","story_id":"P04","required_role":"any","speaker":"Филон","speaker_role":"руководитель театральной труппы","portrait_key":"philon_actor","text":"Ни чиновника, ни осла. Что ж, поищем театр в Птолемаиде. Там, говорят, смеются громче","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P04_E3","story_id":"P04","required_role":"any","speaker":"Казначей","speaker_role":"казначей","portrait_key":"treasurer","text":"Пьеса про старика и осла имела успех. Не понимаю только, почему все опять смотрели на меня","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P04_E4","story_id":"P04","required_role":"any","speaker":"Филон","speaker_role":"руководитель театральной труппы","portrait_key":"philon_actor","text":"Комедия о чиновнике идёт каждый вечер. Ваш казначей сидит в первом ряду и смеётся громче всех","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P04_E5","story_id":"P04","required_role":"any","speaker":"Казначей","speaker_role":"казначей","portrait_key":"treasurer","text":"Служащие хорошо посмеялись над собой. Пожалуй, завтра проверю, за что ещё мы берём плату. Кроме воздуха","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P05_A","story_id":"P05","required_role":"deputy_prefect","speaker":"Старейшина","speaker_role":"старейшина иудейской общины","portrait_key":"jewish_elder","text":"Дорогу к гавани чинят и в субботу. Наши люди боятся потерять заработок, но день покоя для них свят. Освободите их от работы в субботу?","choices":[{"label":"Нет","next":"P05_C","effects":[{"type":"stat","key":"communities","delta":-10},{"type":"flag","key":"sabbath_schedule","value":"mandatory"}]},{"label":"Да","next":"P05_B","effects":[{"type":"stat","key":"communities","delta":10},{"type":"flag","key":"sabbath_schedule","value":"exempt"}]}],"start":true,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":2,"labels":["Отказать","Освободить"]},{"id":"P05_B","story_id":"P05","required_role":"deputy_prefect","speaker":"Мастер дороги","speaker_role":"мастер дороги","portrait_key":"road_foreman","text":"Работники-иудеи по субботам не выходят, как вы разрешили, и дорога стоит один день в неделю. Другие работники выйдут, но за лишнюю плату. Заплатим?","choices":[{"label":"Нет","next":"P05_D","effects":[{"type":"stat","key":"order","delta":-10},{"type":"flag","key":"harbour_road","value":"behind"}]},{"label":"Да","next":"P05_E1","effects":[{"type":"stat","key":"treasury","delta":-5},{"type":"stat","key":"order","delta":5},{"type":"flag","key":"sabbath_schedule","value":"volunteers"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":2,"labels":["Не платить","Заплатить"]},{"id":"P05_C","story_id":"P05","required_role":"deputy_prefect","speaker":"Старейшина","speaker_role":"старейшина иудейской общины","portrait_key":"jewish_elder","text":"Вы велели нашим людям работать и в субботу. Несколько семей уже собирают инструменты, чтобы уйти со стройки. Позволите им отработать этот день в другое время?","choices":[{"label":"Нет","next":"P05_E2","effects":[{"type":"stat","key":"communities","delta":-10},{"type":"stat","key":"order","delta":-5},{"type":"flag","key":"sabbath_schedule","value":"workers_leave"}]},{"label":"Да","next":"P05_E3","effects":[{"type":"stat","key":"communities","delta":10},{"type":"stat","key":"order","delta":5},{"type":"flag","key":"sabbath_schedule","value":"makeup_days"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":2,"labels":["Отказать","Позволить"]},{"id":"P05_D","story_id":"P05","required_role":"deputy_prefect","speaker":"Мастер дороги","speaker_role":"мастер дороги","portrait_key":"road_foreman","text":"Денег на субботних работников нет. Мастера придумали делить дорогу на участки: каждый можно закончить отдельно. Так и сделаем?","choices":[{"label":"Нет","next":"P05_E4","effects":[{"type":"stat","key":"order","delta":-5},{"type":"flag","key":"harbour_road","value":"behind"}]},{"label":"Да","next":"P05_E5","effects":[{"type":"stat","key":"order","delta":5},{"type":"flag","key":"harbour_road","value":"segmented"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":2,"labels":["Отказать","Так и сделать"]},{"id":"P05_E1","story_id":"P05","required_role":"any","speaker":"Мастер дороги","speaker_role":"мастер дороги","portrait_key":"road_foreman","text":"Дорога к гавани строится. Работники-иудеи отдыхают в субботу, а в этот день выходят охотники заработать. Все довольны, кроме моего кошелька","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P05_E2","story_id":"P05","required_role":"any","speaker":"Старейшина","speaker_role":"старейшина иудейской общины","portrait_key":"jewish_elder","text":"Несколько семей ушли со стройки. Теперь они просят помощи у общины, а у общины и так пусто","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P05_E3","story_id":"P05","required_role":"any","speaker":"Старейшина","speaker_role":"старейшина иудейской общины","portrait_key":"jewish_elder","text":"Спасибо, господин. Наши люди отработают субботу в другой день. Почти все остались на стройке","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P05_E4","story_id":"P05","required_role":"any","speaker":"Мастер дороги","speaker_role":"мастер дороги","portrait_key":"road_foreman","text":"Дорога к гавани снова отстаёт. Без людей или нового порядка быстрее не выйдет","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P05_E5","story_id":"P05","required_role":"any","speaker":"Мастер дороги","speaker_role":"мастер дороги","portrait_key":"road_foreman","text":"Делить дорогу на участки оказалось умно. Готовые куски уже открыты, и повозки нам больше не мешают","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P06_A","story_id":"P06","required_role":"deputy_prefect","speaker":"Землемер","speaker_role":"землемер","portrait_key":"surveyor","text":"Господин, я нашёл дорогу к Кесарии на полдня короче. Только пройдёт она прямо через оливы Матфия. Велите рубить?","choices":[{"label":"Нет","next":"P06_C","effects":[{"type":"stat","key":"communities","delta":5},{"type":"flag","key":"grove_road","value":"reroute_requested"}]},{"label":"Да","next":"P06_B","effects":[{"type":"stat","key":"order","delta":10},{"type":"stat","key":"communities","delta":-5},{"type":"flag","key":"grove_road","value":"approved"}]}],"start":true,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":2,"labels":["Искать дальше","Рубить"]},{"id":"P06_B","story_id":"P06","required_role":"deputy_prefect","speaker":"Матфий","speaker_role":"владелец рощи","portrait_key":"matthias_grove_owner","text":"Вы велели рубить мою рощу. Эти оливы сажал ещё мой отец, господин. Заплатите мне за них, пока не пришли топоры?","choices":[{"label":"Нет","next":"P06_D","effects":[{"type":"stat","key":"communities","delta":-10},{"type":"flag","key":"grove_compensation","value":"denied"}]},{"label":"Да","next":"P06_E1","effects":[{"type":"stat","key":"treasury","delta":-10},{"type":"stat","key":"communities","delta":10},{"type":"flag","key":"grove_compensation","value":"paid"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":5,"labels":["Не платить","Заплатить"]},{"id":"P06_C","story_id":"P06","required_role":"deputy_prefect","speaker":"Землемер","speaker_role":"землемер","portrait_key":"surveyor","text":"Рощу Матфия оставим в покое, как вы велели. Я нашёл обход по склону. Камня там столько, что придётся нанять ещё людей. Начинаем?","choices":[{"label":"Нет","next":"P06_E2","effects":[{"type":"flag","key":"grove_road","value":"unchanged"}]},{"label":"Да","next":"P06_E3","effects":[{"type":"stat","key":"treasury","delta":-10},{"type":"stat","key":"order","delta":10},{"type":"flag","key":"grove_road","value":"slope"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":5,"labels":["Отказаться","Начать"]},{"id":"P06_D","story_id":"P06","required_role":"deputy_prefect","speaker":"Представитель землевладельцев","speaker_role":"представитель землевладельцев","portrait_key":"landowners_representative","text":"Матфию так и не заплатили за срубленные оливы. Теперь никто из соседей не отдаст земли под дорогу. Будем платить каждому, чью землю забираем?","choices":[{"label":"Нет","next":"P06_E4","effects":[{"type":"stat","key":"communities","delta":-5},{"type":"flag","key":"grove_compensation","value":"denied"}]},{"label":"Да","next":"P06_E5","effects":[{"type":"stat","key":"treasury","delta":-5},{"type":"stat","key":"communities","delta":10},{"type":"flag","key":"grove_compensation","value":"policy"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":5,"labels":["Нет","Платить"]},{"id":"P06_E1","story_id":"P06","required_role":"any","speaker":"Матфий","speaker_role":"владелец рощи","portrait_key":"matthias_grove_owner","text":"Мне заплатили за оливы. Посажу новые деревья на другом участке. Надеюсь, дети увидят их взрослыми","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P06_E2","story_id":"P06","required_role":"any","speaker":"Землемер","speaker_role":"землемер","portrait_key":"surveyor","text":"Я свернул свои чертежи, господин. Рощу не тронут. Повозкам придётся ехать прежней дорогой","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P06_E3","story_id":"P06","required_role":"any","speaker":"Матфий","speaker_role":"владелец рощи","portrait_key":"matthias_grove_owner","text":"Дорога идёт по склону, а мои оливы целы. Отец бы вас благословил","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P06_E4","story_id":"P06","required_role":"any","speaker":"Землемер","speaker_role":"землемер","portrait_key":"surveyor","text":"Дорога через рощу открыта. Но теперь никто из соседей не хочет даже говорить о новых работах","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P06_E5","story_id":"P06","required_role":"any","speaker":"Матфий","speaker_role":"владелец рощи","portrait_key":"matthias_grove_owner","text":"После нового распоряжения к нам пришли считать срубленные деревья. Обещали заплатить хотя бы за часть. Оливы уже не вернуть, но нас хотя бы слушают","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P07_A","story_id":"P07","required_role":"deputy_prefect","speaker":"Казначей","speaker_role":"казначей","portrait_key":"treasurer","text":"Взгляните, господин. Две одинаковые монеты. А положишь на весы, и одна легче. Такие пришли от менялы Криспа. Проверим его расчёты?","choices":[{"label":"Нет","next":"P07_C","effects":[{"type":"stat","key":"treasury","delta":-5},{"type":"stat","key":"pilate","delta":-10},{"type":"flag","key":"silver_inquiry","value":"deferred"}]},{"label":"Да","next":"P07_B","effects":[{"type":"stat","key":"pilate","delta":10},{"type":"flag","key":"silver_inquiry","value":"started"}]}],"start":true,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"labels":["Отложить","Проверить"]},{"id":"P07_B","story_id":"P07","required_role":"deputy_prefect","speaker":"Крисп","speaker_role":"меняла","portrait_key":"crispus_money_changer","text":"Вы начали проверку, и я сам нашёл, кто подсовывал мне лёгкое серебро. Но если назову его, он не вернёт мне долг. Позвольте сперва обменять дурные монеты на полновесные?","choices":[{"label":"Нет","next":"P07_D","effects":[{"type":"stat","key":"pilate","delta":5},{"type":"flag","key":"crisp_evidence","value":"kept"}]},{"label":"Да","next":"P07_E","effects":[{"type":"stat","key":"treasury","delta":5},{"type":"stat","key":"pilate","delta":-5},{"type":"flag","key":"crisp_evidence","value":"exchanged_and_retained"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"labels":["Сохранить улики","Разрешить обмен"]},{"id":"P07_C","story_id":"P07","required_role":"deputy_prefect","speaker":"Начальник сборщиков","speaker_role":"начальник сборщиков","portrait_key":"levy_supervisor","text":"Вы велели пока не трогать Криспа. Теперь его лёгким серебром платят уже нашим сборщикам. Велите взвешивать крупные суммы? У ворот выстроится очередь","choices":[{"label":"Нет","next":"P07_E1","effects":[{"type":"stat","key":"treasury","delta":-15},{"type":"stat","key":"order","delta":-10},{"type":"flag","key":"silver_inquiry","value":"declined"}]},{"label":"Да","next":"P07_E2","effects":[{"type":"stat","key":"treasury","delta":5},{"type":"stat","key":"order","delta":-5},{"type":"flag","key":"silver_payments","value":"weighed"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"labels":["Принимать без проверки","Взвешивать серебро"]},{"id":"P07_D","story_id":"P07","required_role":"deputy_prefect","speaker":"Казначей","speaker_role":"казначей","portrait_key":"treasurer","text":"Эти монеты привезли из той же мастерской, которой платит гарнизон. За её хозяина ручался близкий человек Пилата. Дадите мне право прочесть их счётные таблички?","choices":[{"label":"Нет","next":"P07_E3","effects":[{"type":"stat","key":"treasury","delta":-10},{"type":"stat","key":"pilate","delta":5},{"type":"flag","key":"silver_inquiry","value":"closed"}]},{"label":"Да","next":"P07_E4","effects":[{"type":"stat","key":"pilate","delta":-5},{"type":"flag","key":"silver_inquiry","value":"army_shortfall_found"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"labels":["Оставить дело","Проверить таблички"]},{"id":"P07_E","story_id":"P07","required_role":"deputy_prefect","speaker":"Казначей","speaker_role":"казначей","portrait_key":"treasurer","text":"Крисп обменял лёгкое серебро на полновесное, как вы позволили, и назвал поставщика. Несколько дурных монет он сохранил для нас. Доводим дело до конца?","choices":[{"label":"Нет","next":"P07_E5","effects":[{"type":"stat","key":"pilate","delta":-5},{"type":"flag","key":"silver_inquiry","value":"stopped"}]},{"label":"Да","next":"P07_E4","effects":[{"type":"stat","key":"pilate","delta":5},{"type":"flag","key":"crisp","value":5},{"type":"flag","key":"silver_inquiry","value":"source_checked"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"labels":["Закрыть","Довести"]},{"id":"P07_E1","story_id":"P07","required_role":"any","speaker":"Казначей","speaker_role":"казначей","portrait_key":"treasurer","text":"Лёгкое серебро передают из рук в руки, и никто не смотрит. Завтра сам понесу Пилату полупустой кошель. Пусть спросит, куда делось серебро","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P07_E2","story_id":"P07","required_role":"any","speaker":"Начальник сборщиков","speaker_role":"начальник сборщиков","portrait_key":"levy_supervisor","text":"Серебро теперь взвешивают у ворот. Обмана меньше, а очередь длиннее. Купцы ругаются на весы, а не на нас","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P07_E3","story_id":"P07","required_role":"any","speaker":"Казначей","speaker_role":"казначей","portrait_key":"treasurer","text":"Монеты Криспа так и лежат у меня в ящике. Откуда пришли остальные, мы уже не узнаем","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P07_E4","story_id":"P07","required_role":"any","speaker":"Казначей","speaker_role":"казначей","portrait_key":"treasurer","text":"По табличкам в сундуках должна лежать тысяча динариев. Насчитали восемьсот тридцать. Остальное вернули сегодня утром. Префект велел выплатить вам долю взысканного. И просил впредь предупреждать его о таких проверках","choices":[{"label":"Далее","next":null,"effects":[{"type":"money","delta":25,"label":"Доля префекта за раскрытое серебро"}]},{"label":"Далее","next":null,"effects":[{"type":"money","delta":25,"label":"Доля префекта за раскрытое серебро"}]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P07_E5","story_id":"P07","required_role":"any","speaker":"Крисп","speaker_role":"меняла","portrait_key":"crispus_money_changer","text":"Дурное серебро я обменял, как вы позволили. С тем поставщиком я больше не работаю. И вам не советую","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P08_A","story_id":"P08","required_role":"deputy_prefect","speaker":"Авл","speaker_role":"римский аристократ","portrait_key":"aulus_aristocrat","text":"Мой сын Луций прибыл из Рима. Мальчик рождён для достойной службы. Поставьте его начальником городских ворот, и я не забуду этой услуги. Назначите?","choices":[{"label":"Нет","next":"P08_C","effects":[{"type":"stat","key":"pilate","delta":-5},{"type":"flag","key":"aulus","value":-5},{"type":"flag","key":"lucius_post","value":"not_appointed"}]},{"label":"Да","next":"P08_B","effects":[{"type":"stat","key":"pilate","delta":5},{"type":"flag","key":"aulus","value":5},{"type":"flag","key":"lucius_post","value":"chief"}]}],"start":true,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":2,"honest_choice":0,"greedy_choice":1,"labels":["Отказать","Назначить"]},{"id":"P08_B","story_id":"P08","required_role":"deputy_prefect","speaker":"Луций","speaker_role":"начальник ворот","portrait_key":"lucius_chief","text":"Вы назначили меня по просьбе отца. Признаюсь честно: я даже не знаю, как сменяется караул. Позволите оставить при мне опытного помощника?","choices":[{"label":"Нет","next":"P08_D","effects":[{"type":"stat","key":"order","delta":-5},{"type":"flag","key":"lucius_mentor","value":false}]},{"label":"Да","next":"P08_F","effects":[{"type":"stat","key":"treasury","delta":-5},{"type":"flag","key":"lucius_mentor","value":true}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":3,"greedy_choice":1,"labels":["Отказать","Позволить"]},{"id":"P08_C","story_id":"P08","required_role":"deputy_prefect","speaker":"Луций","speaker_role":"сын Авла","portrait_key":"lucius_civilian","text":"Вы отказали отцу. Он в ярости. А я всё равно хочу служить. Возьмёте меня простым стражником?","choices":[{"label":"Нет","next":"P08_E1","effects":[{"type":"flag","key":"lucius_post","value":"not_hired"}]},{"label":"Да","next":"P08_G","effects":[{"type":"flag","key":"lucius_post","value":"guard"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":3,"labels":["Отказать","Взять"]},{"id":"P08_D","story_id":"P08","required_role":"deputy_prefect","speaker":"Центурион","speaker_role":"центурион","portrait_key":"gate_centurion","text":"Луций без помощника запутался в приказах: вчера ворота всю ночь стояли открытыми. Снимем его и дадим начать с младшей должности?","choices":[{"label":"Нет","next":"P08_E2","effects":[{"type":"stat","key":"order","delta":-10},{"type":"stat","key":"pilate","delta":-5},{"type":"flag","key":"aulus","value":5}]},{"label":"Да","next":"P08_E3","effects":[{"type":"stat","key":"pilate","delta":5},{"type":"flag","key":"aulus","value":-5},{"type":"flag","key":"lucius_post","value":"junior"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"labels":["Оставить","Снять"]},{"id":"P08_F","story_id":"P08","required_role":"deputy_prefect","speaker":"Авл","speaker_role":"римский аристократ","portrait_key":"aulus_aristocrat","text":"Мой сын не пропускает моих друзей без досмотра! Будто мы ему чужие. Велите Луцию быть сговорчивее?","choices":[{"label":"Нет","next":"P08_E4","effects":[{"type":"flag","key":"aulus","value":-5},{"type":"flag","key":"lucius_independent","value":true}]},{"label":"Да","next":"P08_E5","effects":[{"type":"stat","key":"order","delta":-10},{"type":"money","delta":15,"label":"Покровительство Авла"},{"type":"flag","key":"aulus","value":10}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"honest_choice":0,"labels":["Не вмешиваться","Велеть"]},{"id":"P08_G","story_id":"P08","required_role":"deputy_prefect","speaker":"Начальник ворот","speaker_role":"начальник ворот","portrait_key":"incumbent_gate_chief","text":"Вчера Луций заметил, что в обозе на одну повозку больше, чем в приказе. Я сам пропустил бы её. Доверим ему смену?","choices":[{"label":"Нет","next":"P08_E6","effects":[{"type":"flag","key":"lucius_post","value":"guard"}]},{"label":"Да","next":"P08_E7","effects":[{"type":"stat","key":"order","delta":5},{"type":"stat","key":"pilate","delta":5},{"type":"flag","key":"lucius_post","value":"watch_leader"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"labels":["Рано","Доверить"]},{"id":"P08_E1","story_id":"P08","required_role":"any","speaker":"Луций","speaker_role":"сын Авла","portrait_key":"lucius_civilian","text":"Раз вы не взяли меня даже простым стражником, поищу службу у другого командира. Не хочу всю жизнь жить милостью отца","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P08_E2","story_id":"P08","required_role":"any","speaker":"Центурион","speaker_role":"центурион","portrait_key":"gate_centurion","text":"Луций так и командует воротами. А я так и посылаю туда своих людей, чтобы он не наделал бед","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P08_E3","story_id":"P08","required_role":"any","speaker":"Луций","speaker_role":"младший стражник","portrait_key":"lucius_junior_guard","text":"Вы сняли меня с ворот, но оставили на службе. Буду учиться тому, чего не знал. Начну с того, как сменяется караул","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P08_E4","story_id":"P08","required_role":"any","speaker":"Луций","speaker_role":"начальник ворот","portrait_key":"lucius_chief","text":"Спасибо, что не заставили меня нарушать порядок ради отца. Теперь я знаю, что отвечаю за службу сам","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P08_E5","story_id":"P08","required_role":"any","speaker":"Луций","speaker_role":"начальник ворот","portrait_key":"lucius_chief","text":"Друзей отца я пропускаю без досмотра, как вы велели. Только теперь стражники спрашивают: для кого ещё правила не писаны?","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P08_E6","story_id":"P08","required_role":"any","speaker":"Луций","speaker_role":"стражник","portrait_key":"lucius_guard","text":"Я пока простой стражник, как вы решили. Знаете, мне начинает нравиться эта служба","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P08_E7","story_id":"P08","required_role":"any","speaker":"Авл","speaker_role":"римский аристократ","portrait_key":"aulus_aristocrat","text":"Мой Луций стал руководить сменой ворот не по моей просьбе, а за службу. Признаюсь, я горжусь им больше, чем ожидал","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P09_A","story_id":"P09","required_role":"deputy_prefect","speaker":"Корнелий","speaker_role":"аристократ","portrait_key":"cornelius_aristocrat","text":"Господин, разве пристало Кесарии так скромно чтить Тиберия? Моя семья уже готова оплатить половину новой статуи. Вторую половину даст город?","choices":[{"label":"Нет","next":"P09_C","effects":[{"type":"flag","key":"statue_funding","value":"public_declined"}]},{"label":"Да","next":"P09_B","effects":[{"type":"stat","key":"treasury","delta":-10},{"type":"flag","key":"cornelius","value":5},{"type":"flag","key":"statue_funding","value":"mixed"}]}],"start":true,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":5,"labels":["Отказать","Доплатить"]},{"id":"P09_B","story_id":"P09","required_role":"deputy_prefect","speaker":"Скульптор","speaker_role":"скульптор","portrait_key":"sculptor","text":"Статуя почти готова. Только Корнелий просит, чтобы лицо императора было немного похоже на его собственное. Чуть-чуть. Делать?","choices":[{"label":"Нет","next":"P09_E1","effects":[{"type":"stat","key":"pilate","delta":5},{"type":"flag","key":"statue_face","value":"tiberius"}]},{"label":"Да","next":"P09_D","effects":[{"type":"stat","key":"pilate","delta":-10},{"type":"flag","key":"cornelius","value":10},{"type":"flag","key":"statue_face","value":"cornelius"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":3,"labels":["Лицо Тиберия","Лицо Корнелия"]},{"id":"P09_C","story_id":"P09","required_role":"deputy_prefect","speaker":"Корнелий","speaker_role":"аристократ","portrait_key":"cornelius_aristocrat","text":"Раз казна пожалела серебра, мы поставим Тиберия сами. Но на постаменте, разумеется, будет имя моей семьи. Крупно. Позволите?","choices":[{"label":"Нет","next":"P09_E2","effects":[{"type":"stat","key":"pilate","delta":-5},{"type":"flag","key":"statue_funding","value":"cancelled"}]},{"label":"Да","next":"P09_F","effects":[{"type":"stat","key":"pilate","delta":5},{"type":"flag","key":"cornelius","value":5},{"type":"flag","key":"statue_funding","value":"family"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":5,"labels":["Запретить","Позволить"]},{"id":"P09_D","story_id":"P09","required_role":"deputy_prefect","speaker":"Советник","speaker_role":"советник префекта","portrait_key":"prefect_adviser","text":"Весь город ходит смотреть на статую. Говорят: «Гляди-ка, Корнелий в лавровом венке». Скоро из Рима прибудет важный гость. Заменим голову?","choices":[{"label":"Нет","next":"P09_E3","effects":[{"type":"stat","key":"pilate","delta":-10},{"type":"flag","key":"statue_scandal","value":"realized"}]},{"label":"Да","next":"P09_E4","effects":[{"type":"stat","key":"treasury","delta":-5},{"type":"stat","key":"pilate","delta":10},{"type":"flag","key":"statue_face","value":"replaced"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":3,"labels":["Оставить","Заменить"]},{"id":"P09_F","story_id":"P09","required_role":"deputy_prefect","speaker":"Городской смотритель","speaker_role":"городской смотритель","portrait_key":"city_supervisor","text":"Вслед за Корнелиями ещё четыре богатые семьи хотят поставить по статуе со своим именем. Скоро в Кесарии будет больше мраморных Тибериев, чем колодцев. Предложим им строить колодцы и дороги?","choices":[{"label":"Нет","next":"P09_E5","effects":[{"type":"stat","key":"order","delta":-5},{"type":"stat","key":"communities","delta":-10},{"type":"flag","key":"statue_square","value":"crowded"}]},{"label":"Да","next":"P09_E6","effects":[{"type":"stat","key":"order","delta":10},{"type":"stat","key":"treasury","delta":5},{"type":"flag","key":"statue_rivals","value":"public_works"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":5,"labels":["Нет","Предложить"]},{"id":"P09_E1","story_id":"P09","required_role":"any","speaker":"Скульптор","speaker_role":"скульптор","portrait_key":"sculptor","text":"Статуя изображает Тиберия, как и положено. Корнелий больше не заходит в мастерскую. Работать стало тише","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P09_E2","story_id":"P09","required_role":"any","speaker":"Корнелий","speaker_role":"аристократ","portrait_key":"cornelius_aristocrat","text":"Раз имя моей семьи недостойно постамента, Тиберию придётся подождать","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P09_E3","story_id":"P09","required_role":"any","speaker":"Советник","speaker_role":"советник префекта","portrait_key":"prefect_adviser","text":"Гость из Рима посмотрел на статую и попросил представить ему этого красивого незнакомца. Корнелий теперь предпочитает не появляться на площади","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P09_E4","story_id":"P09","required_role":"any","speaker":"Скульптор","speaker_role":"скульптор","portrait_key":"sculptor","text":"Голову статуи заменили до приезда гостя. Старую Корнелий забрал домой и, говорят, поставил в саду","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P09_E5","story_id":"P09","required_role":"any","speaker":"Городской смотритель","speaker_role":"городской смотритель","portrait_key":"city_supervisor","text":"На площади теперь пять статуй Тиберия. Горожане назначают встречи у самого высокого, иначе путаются","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P09_E6","story_id":"P09","required_role":"any","speaker":"Городской смотритель","speaker_role":"городской смотритель","portrait_key":"city_supervisor","text":"Семьи, соревновавшиеся из-за статуи Корнелиев, теперь соревнуются, кто построит лучший колодец. Жители, кажется, довольны","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P10_A","story_id":"P10","required_role":"deputy_prefect","speaker":"Елиазар","speaker_role":"старейшина селения у Дора","portrait_key":"eleazar_dor_elder","text":"Вот последнее зерно нашего селения, господин. Продадим его ради сбора, и весной нечего будет сеять. Простите нам сбор за этот год?","choices":[{"label":"Нет","next":"P10_C","effects":[{"type":"stat","key":"communities","delta":-10},{"type":"stat","key":"order","delta":-10},{"type":"flag","key":"dor_tax","value":"due"}]},{"label":"Да","next":"P10_B","effects":[{"type":"stat","key":"treasury","delta":-10},{"type":"stat","key":"order","delta":10},{"type":"flag","key":"dor_tax","value":"relief"}]}],"start":true,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"labels":["Взыскать сейчас","Простить сбор"]},{"id":"P10_B","story_id":"P10","required_role":"deputy_prefect","speaker":"Казначей","speaker_role":"казначей","portrait_key":"treasurer","text":"Вы простили сбор селению у Дора. Теперь ещё два соседних селения пришли с той же просьбой. Проверим, правда ли у них неурожай, прежде чем решать?","choices":[{"label":"Нет","next":"P10_D","effects":[{"type":"stat","key":"communities","delta":-5},{"type":"flag","key":"dor_neighbours","value":"unresolved"}]},{"label":"Да","next":"P10_F","effects":[{"type":"stat","key":"treasury","delta":-5},{"type":"flag","key":"dor_neighbours","value":"surveyed"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"labels":["Отложить их просьбу","Послать проверяющих"]},{"id":"P10_C","story_id":"P10","required_role":"deputy_prefect","speaker":"Симон","speaker_role":"землевладелец","portrait_key":"simon_landowner","text":"Селение у Дора не может заплатить. Я покрою их долги. Пусть только отдадут мне землю. Все в выигрыше, не так ли? Одобрите?","choices":[{"label":"Нет","next":"P10_G","effects":[{"type":"stat","key":"communities","delta":5},{"type":"flag","key":"dor_land","value":"protected"}]},{"label":"Да","next":"P10_E1","effects":[{"type":"stat","key":"treasury","delta":10},{"type":"stat","key":"communities","delta":-10},{"type":"flag","key":"dor_land","value":"ceded"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"honest_choice":0,"labels":["Отказать","Одобрить"]},{"id":"P10_D","story_id":"P10","required_role":"deputy_prefect","speaker":"Елиазар","speaker_role":"старейшина селения у Дора","portrait_key":"eleazar_dor_elder","text":"Вы сохранили наше зерно. Мы отмерили, сколько понадобится весной. Осталось немного и для соседей. Позволите сложить семена в пустом городском амбаре?","choices":[{"label":"Нет","next":"P10_E2","effects":[{"type":"flag","key":"dor_grain_aid","value":"limited"}]},{"label":"Да","next":"P10_E3","effects":[{"type":"stat","key":"order","delta":10},{"type":"stat","key":"communities","delta":5},{"type":"flag","key":"dor_grain_aid","value":"storehouse"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"labels":["Отказать","Позволить"]},{"id":"P10_F","story_id":"P10","required_role":"deputy_prefect","speaker":"Казначей","speaker_role":"казначей","portrait_key":"treasurer","text":"Проверка закончена. В одном селении урожай и правда погиб, в другом нет. Простим сбор и первому?","choices":[{"label":"Нет","next":"P10_E2","effects":[{"type":"stat","key":"communities","delta":-10},{"type":"flag","key":"dor_neighbours","value":"denied"}]},{"label":"Да","next":"P10_E4","effects":[{"type":"stat","key":"treasury","delta":-5},{"type":"stat","key":"communities","delta":5},{"type":"flag","key":"dor_neighbours","value":"targeted_relief"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"labels":["Не прощать","Простить"]},{"id":"P10_G","story_id":"P10","required_role":"deputy_prefect","speaker":"Елиазар","speaker_role":"старейшина селения у Дора","portrait_key":"eleazar_dor_elder","text":"Вы не отдали нашу землю Симону. Благослови вас Бог. Но сбор всё равно надо платить. Позволите отдать его после урожая?","choices":[{"label":"Нет","next":"P10_E5","effects":[{"type":"stat","key":"treasury","delta":-10},{"type":"stat","key":"communities","delta":-10},{"type":"flag","key":"dor_land","value":"abandoned"}]},{"label":"Да","next":"P10_E6","effects":[{"type":"stat","key":"order","delta":5},{"type":"stat","key":"communities","delta":5},{"type":"flag","key":"dor_tax","value":"deferred"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"labels":["Отказать","Позволить"]},{"id":"P10_E1","story_id":"P10","required_role":"any","speaker":"Елиазар","speaker_role":"старейшина селения у Дора","portrait_key":"eleazar_dor_elder","text":"Симон заплатил наши долги. Несколько семей отдали ему землю. Теперь они пашут собственную землю уже для него","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P10_E2","story_id":"P10","required_role":"any","speaker":"Елиазар","speaker_role":"старейшина селения у Дора","portrait_key":"eleazar_dor_elder","text":"Наше селение сохранило зерно на весну. Соседям мы отдали меньше, чем хотели. Но отдали","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P10_E3","story_id":"P10","required_role":"any","speaker":"Елиазар","speaker_role":"старейшина селения у Дора","portrait_key":"eleazar_dor_elder","text":"Мы сложили в городском амбаре семена трёх селений. Сын каждый день спрашивает, когда мы выйдем в поле","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P10_E4","story_id":"P10","required_role":"any","speaker":"Казначей","speaker_role":"казначей","portrait_key":"treasurer","text":"Приходили старейшины двух соседних селений. Тем, у кого урожай и правда погиб, сбор простили. Они просили передать вам спасибо","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P10_E5","story_id":"P10","required_role":"any","speaker":"Елиазар","speaker_role":"старейшина селения у Дора","portrait_key":"eleazar_dor_elder","text":"Сегодня мы продали последнее зерно. Сборщик выдал нам расписку. Сын положил её в мешок, где мы хранили семена","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P10_E6","story_id":"P10","required_role":"any","speaker":"Елиазар","speaker_role":"старейшина селения у Дора","portrait_key":"eleazar_dor_elder","text":"Земля осталась нашей. Сборщик больше не приходит каждое утро. После жатвы мы отдадим долг","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P11_A","story_id":"P11","required_role":"deputy_prefect","speaker":"Руф","speaker_role":"архитектор","portrait_key":"rufus_architect","text":"В южном квартале дети каждое утро идут через весь город с пустыми кувшинами. Обратно несут полные. Дадите серебро провести туда воду?","choices":[{"label":"Нет","next":"P11_C","effects":[{"type":"stat","key":"communities","delta":-5},{"type":"flag","key":"water_funding","value":"public_declined"}]},{"label":"Да","next":"P11_B","effects":[{"type":"stat","key":"treasury","delta":-10},{"type":"stat","key":"communities","delta":5},{"type":"flag","key":"water_funding","value":"public"}]}],"start":true,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":4,"labels":["Отказать","Оплатить"]},{"id":"P11_B","story_id":"P11","required_role":"deputy_prefect","speaker":"Руф","speaker_role":"архитектор","portrait_key":"rufus_architect","text":"Под землёй нашли старую цистерну. Стены целы, только свод осыпался. Починим его и сбережём половину серебра. Или строим новый водовод, как задумали?","choices":[{"label":"Нет","next":"P11_E1","effects":[{"type":"stat","key":"treasury","delta":-5},{"type":"stat","key":"communities","delta":10},{"type":"flag","key":"water_source","value":"public_new"}]},{"label":"Да","next":"P11_D","effects":[{"type":"stat","key":"treasury","delta":10},{"type":"stat","key":"communities","delta":5},{"type":"flag","key":"water_source","value":"cistern"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":5,"labels":["Строить водовод","Чинить цистерну"]},{"id":"P11_C","story_id":"P11","required_role":"deputy_prefect","speaker":"Тимон","speaker_role":"владелец колодцев","portrait_key":"timon_well_owner","text":"Вы пожалели серебра на воду для южного квартала. Что ж, я заплачу сам. Только за каждый кувшин жители будут платить мне. По рукам?","choices":[{"label":"Нет","next":"P11_E2","effects":[{"type":"stat","key":"communities","delta":-10},{"type":"stat","key":"order","delta":-5},{"type":"flag","key":"water_source","value":"none"}]},{"label":"Да","next":"P11_F","effects":[{"type":"stat","key":"communities","delta":-5},{"type":"stat","key":"order","delta":5},{"type":"flag","key":"water_source","value":"private_paid"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":4,"honest_choice":0,"labels":["Отказать","Разрешить"]},{"id":"P11_D","story_id":"P11","required_role":"deputy_prefect","speaker":"Саломея","speaker_role":"горожанка","portrait_key":"salome_resident","text":"Теперь у нас своя вода из старой цистерны! Мы собрали немного денег и хотим вымостить к ней дорожку, чтобы не носить грязь в кувшинах. Позволите?","choices":[{"label":"Нет","next":"P11_E3","effects":[{"type":"flag","key":"water_approach","value":"unimproved"}]},{"label":"Да","next":"P11_E4","effects":[{"type":"stat","key":"communities","delta":10},{"type":"flag","key":"water_approach","value":"paved_by_residents"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":3,"labels":["Нет","Позволить"]},{"id":"P11_F","story_id":"P11","required_role":"deputy_prefect","speaker":"Саломея","speaker_role":"горожанка","portrait_key":"salome_resident","text":"Тимон берёт плату за каждый кувшин, как вы разрешили. А у бедных семей денег нет. Вчера соседка поила детей из лужи. Выкупит город источник?","choices":[{"label":"Нет","next":"P11_E5","effects":[{"type":"stat","key":"communities","delta":-5},{"type":"stat","key":"order","delta":-5},{"type":"flag","key":"water_source","value":"private_paid"}]},{"label":"Да","next":"P11_E6","effects":[{"type":"stat","key":"treasury","delta":-10},{"type":"stat","key":"communities","delta":10},{"type":"flag","key":"water_source","value":"public_purchase"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":3,"labels":["Нет","Выкупить"]},{"id":"P11_E1","story_id":"P11","required_role":"any","speaker":"Руф","speaker_role":"архитектор","portrait_key":"rufus_architect","text":"Водовод в южный квартал построен. Дорого вышло, господин, но вода течёт","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P11_E2","story_id":"P11","required_role":"any","speaker":"Саломея","speaker_role":"горожанка","portrait_key":"salome_resident","text":"Воды у нас так и нет. Дети каждое утро идут через весь город с пустыми кувшинами","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P11_E3","story_id":"P11","required_role":"any","speaker":"Саломея","speaker_role":"горожанка","portrait_key":"salome_resident","text":"Вода из старой цистерны изменила нашу жизнь. Пусть дорожка не мощёная, зато кувшины полные","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P11_E4","story_id":"P11","required_role":"any","speaker":"Саломея","speaker_role":"горожанка","portrait_key":"salome_resident","text":"Мы вымостили дорожку к цистерне и поставили скамью. Дети теперь бегут за водой наперегонки","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P11_E5","story_id":"P11","required_role":"any","speaker":"Саломея","speaker_role":"горожанка","portrait_key":"salome_resident","text":"У Тимона вода есть. Кто может платить, берёт у него. Остальные ходят, как прежде, через весь город","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P11_E6","story_id":"P11","required_role":"any","speaker":"Тимон","speaker_role":"владелец колодцев","portrait_key":"timon_well_owner","text":"Город выкупил мой источник. Своё серебро я вернул, а люди теперь берут воду даром. Не думал, что буду этому рад","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P12_A","story_id":"P12","required_role":"deputy_prefect","speaker":"Посланник Антипы","speaker_role":"посланник Ирода Антипы","portrait_key":"antipas_envoy","text":"Писец Нафан бежал из Галилеи. Вместе с ним исчезло серебро нашего правителя. Антипа просит выдать ему Нафана. Согласны?","choices":[{"label":"Нет","next":"P12_C","effects":[{"type":"stat","key":"pilate","delta":-10},{"type":"flag","key":"antipas","value":-5},{"type":"flag","key":"nathan","value":"stays"}]},{"label":"Да","next":"P12_B","effects":[{"type":"stat","key":"pilate","delta":10},{"type":"flag","key":"antipas","value":5},{"type":"flag","key":"nathan","value":"extradition_agreed"}]}],"start":true,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"labels":["Отказать","Выдать"]},{"id":"P12_B","story_id":"P12","required_role":"deputy_prefect","speaker":"Нафан","speaker_role":"писец","portrait_key":"nathan_scribe","text":"Вы решили отдать меня людям Антипы. Но я бежал потому, что не подписал ложный отчёт! Записи при мне. Взглянете на них, прежде чем меня уведут?","choices":[{"label":"Нет","next":"P12_E1","effects":[{"type":"stat","key":"pilate","delta":-10},{"type":"flag","key":"nathan","value":"extradited"}]},{"label":"Да","next":"P12_D","effects":[{"type":"stat","key":"pilate","delta":10},{"type":"flag","key":"nathan","value":"inquiry"},{"type":"flag","key":"extradition","value":"suspended"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"labels":["Выдать сразу","Изучить записи"]},{"id":"P12_C","story_id":"P12","required_role":"deputy_prefect","speaker":"Посланник Антипы","speaker_role":"посланник Ирода Антипы","portrait_key":"antipas_envoy","text":"Вы не выдали Нафана. Мой правитель требует хотя бы объяснения. Позволите показать вашим служащим наше обвинение и записи?","choices":[{"label":"Нет","next":"P12_E2","effects":[{"type":"stat","key":"pilate","delta":-10},{"type":"flag","key":"antipas","value":-10}]},{"label":"Да","next":"P12_D","effects":[{"type":"stat","key":"pilate","delta":10},{"type":"flag","key":"nathan","value":"inquiry"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"labels":["Отказать","Позволить"]},{"id":"P12_D","story_id":"P12","required_role":"deputy_prefect","speaker":"Советник","speaker_role":"советник префекта","portrait_key":"prefect_adviser","text":"Мы сверили записи. Серебро исчезло уже после того, как Нафан ушёл из Галилеи. Сообщим Антипе и закроем дело о выдаче?","choices":[{"label":"Нет","next":"P12_E3","effects":[{"type":"stat","key":"pilate","delta":-10},{"type":"flag","key":"nathan","value":"case_open"}]},{"label":"Да","next":"P12_E4","effects":[{"type":"stat","key":"pilate","delta":10},{"type":"flag","key":"nathan","value":"safe"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"labels":["Промолчать","Сообщить"]},{"id":"P12_E1","story_id":"P12","required_role":"any","speaker":"Советник","speaker_role":"советник префекта","portrait_key":"prefect_adviser","text":"Нафана увели люди Антипы. Что с ним будет в Галилее, нам неизвестно","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P12_E2","story_id":"P12","required_role":"any","speaker":"Советник","speaker_role":"советник префекта","portrait_key":"prefect_adviser","text":"Посланник Антипы уехал ни с чем. Его господин запомнит этот отказ","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P12_E3","story_id":"P12","required_role":"any","speaker":"Нафан","speaker_role":"писец","portrait_key":"nathan_scribe","text":"Записи о пропаже нашлись, но о выдаче так никто и не решил. Я до сих пор вздрагиваю от каждого стука в дверь","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P12_E4","story_id":"P12","required_role":"any","speaker":"Посланник Антипы","speaker_role":"посланник Ирода Антипы","portrait_key":"antipas_envoy","text":"Антипа прочёл ваши записи. Я возвращаюсь в Галилею один. Нафан может больше не прятаться","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P13_A","story_id":"P13","required_role":"deputy_prefect","speaker":"Зенон","speaker_role":"ювелир","portrait_key":"malchus_jeweller","text":"Господин, я сделал для вас золотой перстень с орлом. Только знак уважения, не более. Золото хорошее: в трудный день его можно и продать. Примете?","choices":[{"label":"Нет","next":"P13_C","effects":[{"type":"flag","key":"malch_ring","value":false}]},{"label":"Да","next":"P13_B","effects":[{"type":"flag","key":"malch_ring","value":true},{"type":"flag","key":"malch_expects_favor","value":true}]}],"start":true,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"honest_choice":0,"labels":["Отказаться","Принять"],"requires":["family_rome_plan_known"]},{"id":"P13_B","story_id":"P13","required_role":"deputy_prefect","speaker":"Зенон","speaker_role":"ювелир","portrait_key":"malchus_jeweller","text":"Как вам перстень, господин? Я рад. Кстати, моего брата обвиняют в утайке доходов. Пустое дело, недоразумение. Велите его прекратить?","choices":[{"label":"Нет","next":"P13_D","effects":[{"type":"stat","key":"pilate","delta":5},{"type":"flag","key":"malch","value":-5}]},{"label":"Да","next":"P13_F","effects":[{"type":"stat","key":"pilate","delta":-10},{"type":"stat","key":"treasury","delta":-5},{"type":"flag","key":"malch_case","value":"closed"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"honest_choice":0,"greedy_choice":1,"labels":["Отказать","Прекратить"]},{"id":"P13_C","story_id":"P13","required_role":"deputy_prefect","speaker":"Начальник сборщиков","speaker_role":"начальник сборщиков","portrait_key":"levy_supervisor","text":"Зенон, чей перстень вы не взяли, подарил похожий одному из моих людей. А на следующий день пропали записи о долгах его брата. Начнём проверку?","choices":[{"label":"Нет","next":"P13_E1","effects":[{"type":"stat","key":"pilate","delta":-10},{"type":"flag","key":"malch_case","value":"unchecked"}]},{"label":"Да","next":"P13_E2","effects":[{"type":"stat","key":"pilate","delta":10},{"type":"flag","key":"malch_case","value":"records_restored"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"honest_choice":1,"labels":["Не начинать","Проверить"]},{"id":"P13_D","story_id":"P13","required_role":"deputy_prefect","speaker":"Советник","speaker_role":"советник префекта","portrait_key":"prefect_adviser","text":"Дело брата Зенона вы не закрыли, но перстень оставили себе. Теперь ювелир хвастает по всему рынку, что купил вас. Вернём подарок при свидетелях?","choices":[{"label":"Нет","next":"P13_E3","effects":[{"type":"stat","key":"pilate","delta":-10},{"type":"flag","key":"malch_ring","value":true}]},{"label":"Да","next":"P13_E4","effects":[{"type":"stat","key":"pilate","delta":5},{"type":"flag","key":"malch_ring","value":false}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"honest_choice":1,"labels":["Оставить","Вернуть"]},{"id":"P13_F","story_id":"P13","required_role":"deputy_prefect","speaker":"Казначей","speaker_role":"казначей","portrait_key":"treasurer","text":"Вы закрыли дело брата Зенона, и теперь ювелир обещает купцам такую же «помощь», за перстень. Откроем дело снова?","choices":[{"label":"Нет","next":"P13_E5","effects":[{"type":"stat","key":"pilate","delta":-10},{"type":"stat","key":"order","delta":-5},{"type":"flag","key":"malch_case","value":"closed"}]},{"label":"Да","next":"P13_E6","effects":[{"type":"stat","key":"pilate","delta":-5},{"type":"flag","key":"malch_case","value":"reopened"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"honest_choice":1,"labels":["Оставить","Открыть"]},{"id":"P13_E1","story_id":"P13","required_role":"any","speaker":"Начальник сборщиков","speaker_role":"начальник сборщиков","portrait_key":"levy_supervisor","text":"Записи о долгах брата Зенона так и не нашлись. Не уверен, что тот перстень был последним подарком моим людям","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P13_E2","story_id":"P13","required_role":"any","speaker":"Начальник сборщиков","speaker_role":"начальник сборщиков","portrait_key":"levy_supervisor","text":"Мы проверили подарки Зенона. Мой человек признался, записи о долгах восстановлены. Префект велел выплатить вам долю возвращённых недоимок","choices":[{"label":"Далее","next":null,"effects":[{"type":"money","delta":20,"label":"Доля возвращённых недоимок"}]},{"label":"Далее","next":null,"effects":[{"type":"money","delta":20,"label":"Доля возвращённых недоимок"}]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P13_E3","story_id":"P13","required_role":"any","speaker":"Советник","speaker_role":"советник префекта","portrait_key":"prefect_adviser","text":"Зенон по-прежнему рассказывает, что вы приняли его перстень. С ним теперь охотно договариваются просители","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P13_E4","story_id":"P13","required_role":"any","speaker":"Советник","speaker_role":"советник префекта","portrait_key":"prefect_adviser","text":"Перстень вернули Зенону при свидетелях. Ювелир о нём больше не заговаривает, и купцы это заметили","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P13_E5","story_id":"P13","required_role":"any","speaker":"Казначей","speaker_role":"казначей","portrait_key":"treasurer","text":"Дело брата Зенона закрыто, и к нам потянулись купцы с подарками за такую же услугу","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P13_E6","story_id":"P13","required_role":"any","speaker":"Советник","speaker_role":"советник префекта","portrait_key":"prefect_adviser","text":"Дело брата Зенона открыто снова. Ювелир больше не обещает купцам вашу защиту. А перстень всё ещё у вас","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P14_A","story_id":"P14","required_role":"deputy_prefect","speaker":"Писарь","speaker_role":"писарь","portrait_key":"scribe_p14","text":"Я прочёл мастерам у дороги, что, пока мостят дорогу, им придётся перенести свои лавки. Они кивнули. Потом один спросил, что я сказал. Повторить по-арамейски?","choices":[{"label":"Нет","next":"P14_C","effects":[{"type":"flag","key":"order_languages","value":"greek"}]},{"label":"Да","next":"P14_B","effects":[{"type":"stat","key":"communities","delta":5},{"type":"flag","key":"order_languages","value":"greek_aramaic"}]}],"start":true,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"labels":["Оставить","Перевести"]},{"id":"P14_B","story_id":"P14","required_role":"deputy_prefect","speaker":"Представитель ремесленников","speaker_role":"представитель ремесленников","portrait_key":"artisans_representative","text":"Нам объяснили по-арамейски, и мы поняли: переезд только на время. Слава Богу. Позволите нам самим выбрать, куда перебраться?","choices":[{"label":"Нет","next":"P14_E1","effects":[{"type":"flag","key":"workshops","value":"assigned"}]},{"label":"Да","next":"P14_E2","effects":[{"type":"stat","key":"order","delta":10},{"type":"stat","key":"communities","delta":5},{"type":"flag","key":"workshops","value":"chosen"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"labels":["Нет","Позволить"]},{"id":"P14_C","story_id":"P14","required_role":"deputy_prefect","speaker":"Смотритель работ","speaker_role":"смотритель работ","portrait_key":"works_supervisor","text":"Мастера поняли приказ так, будто их выгоняют навсегда. Половина забрала инструменты и ушла. Пошлём глашатая объяснить по-арамейски?","choices":[{"label":"Нет","next":"P14_E3","effects":[{"type":"stat","key":"communities","delta":-5},{"type":"stat","key":"order","delta":-10},{"type":"flag","key":"workshops","value":"partly_departed"}]},{"label":"Да","next":"P14_D","effects":[{"type":"stat","key":"order","delta":5},{"type":"flag","key":"order_languages","value":"oral_clarification"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"labels":["Нет","Послать"]},{"id":"P14_D","story_id":"P14","required_role":"deputy_prefect","speaker":"Писарь","speaker_role":"писарь","portrait_key":"scribe_p14","text":"Глашатай объяснил, и мастера вернулись. Может, впредь писать важные приказы сразу на языках жителей, по-гречески и по-арамейски?","choices":[{"label":"Нет","next":"P14_E4","effects":[{"type":"flag","key":"order_languages","value":"old_practice"}]},{"label":"Да","next":"P14_E5","effects":[{"type":"stat","key":"treasury","delta":-5},{"type":"stat","key":"communities","delta":5},{"type":"flag","key":"order_languages","value":"multilingual_policy"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"min_days_before_next":3,"labels":["Не нужно","Писать"]},{"id":"P14_E1","story_id":"P14","required_role":"any","speaker":"Смотритель работ","speaker_role":"смотритель работ","portrait_key":"works_supervisor","text":"Мастера поняли приказ и перебрались туда, куда мы указали. Работы начались","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P14_E2","story_id":"P14","required_role":"any","speaker":"Ремесленник","speaker_role":"ремесленник","portrait_key":"workshop_road_artisan","text":"Мы сами выбрали место на время ремонта. Дорогу чинят, а покупатели нас нашли","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P14_E3","story_id":"P14","required_role":"any","speaker":"Смотритель работ","speaker_role":"смотритель работ","portrait_key":"works_supervisor","text":"Несколько мастеров так и не вернулись. Они уверены, что их места отняли навсегда","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P14_E4","story_id":"P14","required_role":"any","speaker":"Писарь","speaker_role":"писарь","portrait_key":"scribe_p14","text":"Теперь мастера знают, что через месяц смогут вернуться. Следующее недоразумение будем объяснять, когда оно случится","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P14_E5","story_id":"P14","required_role":"any","speaker":"Писарь","speaker_role":"писарь","portrait_key":"scribe_p14","text":"Знаете, господин, прежде я читал приказ один раз, а объяснял каждому отдельно. Теперь читаю дважды, и все расходятся по домам","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P15_A","story_id":"P15","required_role":"deputy_prefect","speaker":"Начальник сборщиков","speaker_role":"начальник сборщиков","portrait_key":"levy_supervisor","text":"Третий месяц купцы обещают мне заплатить завтра. Зато их ослы исправно являются к воротам каждое утро. Заберём ослов до уплаты?","choices":[{"label":"Нет","next":"P15_C","effects":[{"type":"flag","key":"levy_animals","value":"prohibited"}]},{"label":"Да","next":"P15_B","effects":[{"type":"flag","key":"levy_animals","value":"allowed"}]}],"start":true,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"labels":["Оставить","Забрать"]},{"id":"P15_B","story_id":"P15","required_role":"deputy_prefect","speaker":"Начальник сборщиков","speaker_role":"начальник сборщиков","portrait_key":"levy_supervisor","text":"Мы забрали семнадцать ослов, как вы велели. Хозяева не платят. А ослы едят. Много едят. Дадите денег на корм?","choices":[{"label":"Нет","next":"P15_D","other_cards":[1,3],"effects":[{"type":"flag","key":"donkey_feed","value":"garrison_emergency"}]},{"label":"Да","next":"P15_F","effects":[{"type":"stat","key":"treasury","delta":-5},{"type":"flag","key":"donkey_feed","value":"paid"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"urgent":true,"labels":["Не давать","Дать"]},{"id":"P15_C","story_id":"P15","required_role":"deputy_prefect","speaker":"Начальник сборщиков","speaker_role":"начальник сборщиков","portrait_key":"levy_supervisor","text":"Ослов мы не тронули. И вот чудо: несколько торговцев готовы платить по частям, если дадим им поработать на перевозках. Согласны?","choices":[{"label":"Нет","next":"P15_E1","effects":[{"type":"stat","key":"pilate","delta":-5},{"type":"flag","key":"unpaid_levies","value":"outstanding"}]},{"label":"Да","next":"P15_E2","effects":[{"type":"stat","key":"treasury","delta":5},{"type":"stat","key":"order","delta":5},{"type":"flag","key":"unpaid_levies","value":"installments"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"labels":["Отказать","Согласиться"]},{"id":"P15_D","story_id":"P15","required_role":"deputy_prefect","speaker":"Начальник сборщиков","speaker_role":"начальник сборщиков","portrait_key":"levy_supervisor","text":"Семнадцать ослов всё ещё у нас. Корм уже берём из запасов гарнизона, и центурион на меня косо смотрит. Вернём ослов хозяевам под расписку о долге?","choices":[{"label":"Нет","next":"P15_E3","effects":[{"type":"stat","key":"treasury","delta":-10},{"type":"stat","key":"order","delta":-5},{"type":"flag","key":"donkey_feed","value":"garrison_emergency"}]},{"label":"Да","next":"P15_E4","effects":[{"type":"flag","key":"donkeys","value":"returned"},{"type":"flag","key":"unpaid_levies","value":"promised"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"labels":["Держать","Вернуть"]},{"id":"P15_F","story_id":"P15","required_role":"deputy_prefect","speaker":"Казначей","speaker_role":"казначей","portrait_key":"treasurer","text":"Корм для семнадцати ослов уже стоит дороже, чем весь долг их хозяев. Продадим ослов с торгов?","choices":[{"label":"Нет","next":"P15_D","other_cards":[1,3],"effects":[{"type":"stat","key":"treasury","delta":-5},{"type":"flag","key":"donkey_feed","value":"garrison_emergency"}]},{"label":"Да","next":"P15_G","effects":[{"type":"stat","key":"treasury","delta":5},{"type":"flag","key":"donkeys","value":"auctioned"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"urgent":true,"labels":["Не продавать","Продать"]},{"id":"P15_G","story_id":"P15","required_role":"deputy_prefect","speaker":"Начальник сборщиков","speaker_role":"начальник сборщиков","portrait_key":"levy_supervisor","text":"На торгах ослы ушли за бесценок, большинство выкупили сами хозяева. Долги остались, казна в убытке. Больше никогда не забирать ослов за долги?","choices":[{"label":"Нет","next":"P15_E5","effects":[{"type":"stat","key":"pilate","delta":-5},{"type":"flag","key":"levy_animals","value":"allowed"}]},{"label":"Да","next":"P15_E6","effects":[{"type":"stat","key":"pilate","delta":5},{"type":"flag","key":"levy_animals","value":"prohibited"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":12,"terminal":false,"labels":["Оставить право","Больше не забирать"]},{"id":"P15_E1","story_id":"P15","required_role":"any","speaker":"Начальник сборщиков","speaker_role":"начальник сборщиков","portrait_key":"levy_supervisor","text":"Ослы по-прежнему ходят через ворота. Их хозяева по-прежнему обещают заплатить завтра","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P15_E2","story_id":"P15","required_role":"any","speaker":"Торговец","speaker_role":"торговец","portrait_key":"donkey_owner","text":"Вы дали платить частями, и осёл остался у меня. Первую часть долга я уже отдал. Осёл передаёт благодарность","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P15_E3","story_id":"P15","required_role":"any","speaker":"Казначей","speaker_role":"казначей","portrait_key":"treasurer","text":"Семнадцать ослов всё едят за наш счёт. Гарнизон спрашивает, не открыли ли мы конюшню","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P15_E4","story_id":"P15","required_role":"any","speaker":"Начальник сборщиков","speaker_role":"начальник сборщиков","portrait_key":"levy_supervisor","text":"Ослы вернулись к хозяевам. Теперь будем взыскивать долг с людей, а не с ослов","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P15_E5","story_id":"P15","required_role":"any","speaker":"Казначей","speaker_role":"казначей","portrait_key":"treasurer","text":"Семнадцать ослов продали, и мы начали забирать новых. Лучше всех от этого живёт торговец кормом","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"P15_E6","story_id":"P15","required_role":"any","speaker":"Начальник сборщиков","speaker_role":"начальник сборщиков","portrait_key":"levy_supervisor","text":"История с ослами окончена. Прежде чем снова забирать животных, я посчитаю, сколько стоит их корм","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"G01_A","story_id":"G01","required_role":"gate_chief","speaker":"Рахиль","speaker_role":"повитуха","portrait_key":"rachel_midwife","text":"Господин, выпустите меня! За воротами женщина рожает, у самой гончарной мастерской. Сосед прибежал за мной. Ребёнок не станет ждать рассвета","choices":[{"label":"Нет","next":"G01_C","effects":[{"type":"stat","key":"order","delta":5},{"type":"stat","key":"communities","delta":-5},{"type":"flag","key":"midwife","value":"delayed"}]},{"label":"Да","next":"G01_B","effects":[{"type":"stat","key":"communities","delta":5},{"type":"flag","key":"midwife","value":"admitted"}]}],"start":true,"min_other_cards_before_next":1,"max_other_cards_before_next":2,"terminal":false,"same_watch":true,"urgent":true,"labels":["Не выпускать","Выпустить"]},{"id":"G01_B","story_id":"G01","required_role":"gate_chief","speaker":"Стражник","speaker_role":"городской стражник","portrait_key":"guard_g01","text":"Рахиль ушла к роженице, а теперь её помощница стоит у ворот. Сосед клянётся, что без неё не справятся. Пропустить после досмотра?","choices":[{"label":"Нет","next":"G01_E1","effects":[{"type":"flag","key":"midwife_help","value":"alone"}]},{"label":"Да","next":"G01_E2","effects":[{"type":"stat","key":"communities","delta":5},{"type":"flag","key":"midwife_help","value":"assistant"}]}],"start":false,"min_other_cards_before_next":1,"max_other_cards_before_next":2,"terminal":false,"same_watch":true,"urgent":true,"labels":["Не пускать","Пропустить"]},{"id":"G01_C","story_id":"G01","required_role":"gate_chief","speaker":"Сосед","speaker_role":"сосед роженицы","portrait_key":"pottery_neighbour","text":"Вы не пустили Рахиль. А жене соседа всё хуже, господин, она кричит на всю улицу. Пусть стражник проведёт повитуху до самого дома?","choices":[{"label":"Нет","next":"G01_E3","effects":[{"type":"stat","key":"communities","delta":-5},{"type":"flag","key":"midwife_help","value":"replacement"}]},{"label":"Да","next":"G01_E2","effects":[{"type":"stat","key":"communities","delta":5},{"type":"flag","key":"midwife_help","value":"escort"}]}],"start":false,"min_other_cards_before_next":1,"max_other_cards_before_next":2,"terminal":false,"same_watch":true,"urgent":true,"labels":["Нет","Провести"]},{"id":"G01_E1","story_id":"G01","required_role":"any","speaker":"Рахиль","speaker_role":"повитуха","portrait_key":"rachel_midwife","text":"Помощницу не пропустили, но соседи помогли мне. Мать и девочка живы. Назвали её Тавифой","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"G01_E2","story_id":"G01","required_role":"any","speaker":"Рахиль","speaker_role":"повитуха","portrait_key":"rachel_midwife","text":"Спасибо, господин. Мать и маленькая Тавифа уже спят","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"G01_E3","story_id":"G01","required_role":"any","speaker":"Сосед","speaker_role":"сосед роженицы","portrait_key":"pottery_neighbour","text":"Рахиль так и не выпустили за ворота, и мы искали другую повитуху. Помощь пришла поздно. Женщина ещё очень слаба","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"G02_A","story_id":"G02","required_role":"gate_chief","speaker":"Секст","speaker_role":"гонец","portrait_key":"sextus_courier","text":"Мне велено получить со склада повозку зерна для гарнизона. Печать треснула в дороге, и ваш стражник не пускает меня к складам. Проводите меня туда под охраной?","choices":[{"label":"Нет","next":"G02_C","effects":[{"type":"flag","key":"sextus_access","value":"held"}]},{"label":"Да","next":"G02_B","effects":[{"type":"flag","key":"sextus_access","value":"escorted"}]}],"start":true,"min_other_cards_before_next":1,"max_other_cards_before_next":6,"terminal":false,"labels":["Не пускать","Проводить"]},{"id":"G02_B","story_id":"G02","required_role":"gate_chief","speaker":"Стражник","speaker_role":"городской стражник","portrait_key":"guard_g02","text":"Секст показал свой приказ смотрителю складов. А тот говорит: точно такой приказ приносили уже дважды. Подержим гонца под присмотром, пока не разберёмся?","choices":[{"label":"Нет","next":"G02_E1","effects":[{"type":"stat","key":"order","delta":-5},{"type":"flag","key":"sextus_case","value":"left"}]},{"label":"Да","next":"G02_D","effects":[{"type":"flag","key":"sextus_case","value":"investigation"}]}],"start":false,"min_other_cards_before_next":1,"max_other_cards_before_next":6,"terminal":false,"labels":["Отпустить","Задержать"]},{"id":"G02_C","story_id":"G02","required_role":"gate_chief","speaker":"Писарь","speaker_role":"писарь","portrait_key":"scribe_g02","text":"Гонец с треснувшей печатью ждёт у ворот. У меня есть образец подписи. Дадите сверить её с его приказом?","choices":[{"label":"Нет","next":"G02_E2","effects":[{"type":"flag","key":"sextus_case","value":"unchecked"}]},{"label":"Да","next":"G02_D","effects":[{"type":"flag","key":"sextus_case","value":"investigation"}]}],"start":false,"min_other_cards_before_next":1,"max_other_cards_before_next":6,"terminal":false,"labels":["Нет","Сверить"]},{"id":"G02_D","story_id":"G02","required_role":"gate_chief","speaker":"Писарь","speaker_role":"писарь","portrait_key":"scribe_g02","text":"Смотритель принёс со склада два прежних приказа. Я сверил все три. На двух повторяется даже трещина на оттиске: их сняли с одного образца. Печать Секста настоящая. Пусть закончит поручение под присмотром?","choices":[{"label":"Нет","next":"G02_E3","effects":[{"type":"flag","key":"sextus_task","value":"delayed"},{"type":"flag","key":"forged_orders","value":"referred"}]},{"label":"Да","next":"G02_E4","effects":[{"type":"stat","key":"order","delta":5},{"type":"flag","key":"sextus_task","value":"completed"},{"type":"flag","key":"forged_orders","value":"referred"}]}],"start":false,"min_other_cards_before_next":1,"max_other_cards_before_next":6,"terminal":false,"labels":["Оставить под стражей","Проводить к складу"]},{"id":"G02_E1","story_id":"G02","required_role":"any","speaker":"Стражник","speaker_role":"городской стражник","portrait_key":"guard_g02","text":"Секст ушёл до проверки. Смотритель складов передал старшему, что одинаковые приказы приходят снова и снова","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"G02_E2","story_id":"G02","required_role":"any","speaker":"Писарь","speaker_role":"писарь","portrait_key":"scribe_g02","text":"Приказ Секста так никто и не проверил. Гонец ушёл, не дойдя до складов","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"G02_E3","story_id":"G02","required_role":"any","speaker":"Секст","speaker_role":"гонец","portrait_key":"sextus_courier","text":"Мой приказ оказался настоящим, но поручение я так и не исполнил. Теперь всё решит старший","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"G02_E4","story_id":"G02","required_role":"any","speaker":"Секст","speaker_role":"гонец","portrait_key":"sextus_courier","text":"Благодарю, что дали мне закончить поручение. Зерно в гарнизоне. А два поддельных приказа смотритель отправил Пилату","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"G03_A","story_id":"G03","required_role":"gate_chief","speaker":"Клеон","speaker_role":"молодой путник","portrait_key":"cleon_traveller","text":"Я служу в доме купца Лисия. Управляющий обжёг мне руку и грозится сделать это снова. Выпустите меня за ворота? Я доберусь до дяди","choices":[{"label":"Нет","next":"G03_C","effects":[{"type":"flag","key":"kleon","value":"held"}]},{"label":"Да","next":"G03_B","effects":[{"type":"flag","key":"kleon","value":"allowed_out"}]}],"start":true,"min_other_cards_before_next":1,"max_other_cards_before_next":6,"terminal":false,"labels":["Задержать","Выпустить"]},{"id":"G03_B","story_id":"G03","required_role":"gate_chief","speaker":"Управляющий Лисия","speaker_role":"управляющий","portrait_key":"lysias_steward","text":"Через ваши ворота ушёл Клеон, раб моего господина. Я требую послать за ним стражников. Выполните?","choices":[{"label":"Нет","next":"G03_E1","effects":[{"type":"flag","key":"kleon_case","value":"referred"}]},{"label":"Да","next":"G03_D","effects":[{"type":"flag","key":"kleon","value":"returned_to_guard"}]}],"start":false,"min_other_cards_before_next":1,"max_other_cards_before_next":6,"terminal":false,"labels":["Отказать","Послать"]},{"id":"G03_C","story_id":"G03","required_role":"gate_chief","speaker":"Стражник","speaker_role":"городской стражник","portrait_key":"guard_g03","text":"У Клеона свежий ожог. Управляющий требует вернуть его. Мы можем передать дело старшему или принять жалобу здесь и до решения оставить Клеона под нашей защитой. Как прикажете?","choices":[{"label":"Нет","next":"G03_E2","effects":[{"type":"flag","key":"kleon_case","value":"referred"}]},{"label":"Да","next":"G03_D","effects":[{"type":"flag","key":"kleon_case","value":"complaint_forwarded"},{"type":"flag","key":"kleon","value":"protected"}]}],"start":false,"min_other_cards_before_next":1,"max_other_cards_before_next":6,"terminal":false,"labels":["Передать старшему","Оставить под защитой"]},{"id":"G03_D","story_id":"G03","required_role":"gate_chief","speaker":"Лисий","speaker_role":"купец","portrait_key":"lysias_merchant","text":"Я узнал, что Клеон у вашей стражи, и видел его ожог. Мой управляющий скрывал от меня, как обращается со слугами. Позволите Клеону дождаться здесь решения старшего?","choices":[{"label":"Нет","next":"G03_E2","effects":[{"type":"flag","key":"kleon","value":"awaiting_senior_elsewhere"}]},{"label":"Да","next":"G03_E3","effects":[{"type":"stat","key":"communities","delta":5},{"type":"flag","key":"kleon","value":"protected"},{"type":"flag","key":"overseer","value":"removed"}]}],"start":false,"min_other_cards_before_next":1,"max_other_cards_before_next":6,"terminal":false,"labels":["Нет","Позволить"]},{"id":"G03_E1","story_id":"G03","required_role":"any","speaker":"Стражник","speaker_role":"городской стражник","portrait_key":"guard_g03","text":"За Клеоном мы никого не посылали: управляющий нам не начальник. Дело теперь у старшего","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"G03_E2","story_id":"G03","required_role":"any","speaker":"Стражник","speaker_role":"городской стражник","portrait_key":"guard_g03","text":"Дело Клеона передали старшему. Какое решение он примет, нам неизвестно","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"G03_E3","story_id":"G03","required_role":"any","speaker":"Лисий","speaker_role":"купец","portrait_key":"lysias_merchant","text":"Пока старший разбирает дело Клеона, я отстранил управляющего от слуг. Спасибо, что дали Клеону дождаться решения здесь","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"G04_A","story_id":"G04","required_role":"gate_chief","speaker":"Иуда","speaker_role":"родственник умершего","portrait_key":"judah_mourner","text":"Мы несём моего отца к месту погребения за городом. А у южных ворот толпа паломников до самого рынка. Позволите нам пройти первыми?","choices":[{"label":"Нет","next":"G04_C","effects":[{"type":"stat","key":"order","delta":5},{"type":"stat","key":"communities","delta":-5},{"type":"flag","key":"funeral","value":"queued"}]},{"label":"Да","next":"G04_B","effects":[{"type":"stat","key":"communities","delta":-5},{"type":"flag","key":"funeral","value":"priority"}]}],"start":true,"min_other_cards_before_next":1,"max_other_cards_before_next":3,"terminal":false,"urgent":true,"labels":["Ждать очереди","Пропустить"]},{"id":"G04_B","story_id":"G04","required_role":"gate_chief","speaker":"Паломник","speaker_role":"паломник","portrait_key":"pilgrim","text":"Вы пропустили похороны без очереди. Мы понимаем почему. Но теперь каждый в толпе требует пропустить и его. Пусть стражник объяснит людям?","choices":[{"label":"Нет","next":"G04_E1","effects":[{"type":"stat","key":"communities","delta":-5},{"type":"flag","key":"funeral_queue","value":"complaints"}]},{"label":"Да","next":"G04_E2","effects":[{"type":"stat","key":"communities","delta":5},{"type":"flag","key":"funeral_queue","value":"explained"}]}],"start":false,"min_other_cards_before_next":1,"max_other_cards_before_next":3,"terminal":false,"urgent":true,"labels":["Не объяснять","Объяснить толпе"]},{"id":"G04_C","story_id":"G04","required_role":"gate_chief","speaker":"Стражник","speaker_role":"городской стражник","portrait_key":"guard_g04","text":"Похоронная процессия Иуды всё ещё стоит в очереди. Можно разделить проход и провести их по одной стороне, не останавливая входящих. Разрешите?","choices":[{"label":"Нет","next":"G04_E3","effects":[{"type":"flag","key":"funeral","value":"delayed"}]},{"label":"Да","next":"G04_E2","effects":[{"type":"stat","key":"order","delta":5},{"type":"flag","key":"funeral","value":"flows_separated"}]}],"start":false,"min_other_cards_before_next":1,"max_other_cards_before_next":3,"terminal":false,"urgent":true,"labels":["Нет","Разрешить"]},{"id":"G04_E1","story_id":"G04","required_role":"any","speaker":"Стражник","speaker_role":"городской стражник","portrait_key":"guard_g04","text":"Семья Иуды успела пройти к месту погребения. А паломники до вечера спорили, почему им пришлось ждать","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"G04_E2","story_id":"G04","required_role":"any","speaker":"Иуда","speaker_role":"родственник умершего","portrait_key":"judah_mourner","text":"Спасибо, что дали нам вынести отца без очереди. Мать до сих пор говорит о вас","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"G04_E3","story_id":"G04","required_role":"any","speaker":"Иуда","speaker_role":"родственник умершего","portrait_key":"judah_mourner","text":"Мы вынесли отца за город уже под вечер. Мать всю дорогу держала его за руку. Ей тяжело было так долго стоять у ворот","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"G05_A","story_id":"G05","required_role":"gate_chief","speaker":"Марта","speaker_role":"торговка птицей","portrait_key":"martha_poulterer","text":"Господин! Мой белый гусь выскочил из клетки и забился под повозку у самых ворот. Если повозка тронется, его раздавит! Остановите проход ненадолго?","choices":[{"label":"Нет","next":"G05_C","effects":[{"type":"flag","key":"goose","value":"guardroom"}]},{"label":"Да","next":"G05_B","effects":[{"type":"stat","key":"order","delta":-5},{"type":"flag","key":"goose","value":"under_cart"}]}],"start":true,"min_other_cards_before_next":1,"max_other_cards_before_next":2,"terminal":false,"urgent":true,"labels":["Не останавливать","Остановить"]},{"id":"G05_B","story_id":"G05","required_role":"gate_chief","speaker":"Стражник","speaker_role":"городской стражник","portrait_key":"guard_g05","text":"Пока ворота стояли из-за гуся, он забрался в корзину торговца рыбой. Тот не отдаёт птицу без платы за рыбу. Отвести обоих в сторону и открыть ворота?","choices":[{"label":"Нет","next":"G05_E1","effects":[{"type":"stat","key":"order","delta":-5},{"type":"flag","key":"goose_dispute","value":"at_gate"}]},{"label":"Да","next":"G05_E2","effects":[{"type":"stat","key":"order","delta":5},{"type":"flag","key":"goose_dispute","value":"off_to_side"}]}],"start":false,"min_other_cards_before_next":1,"max_other_cards_before_next":2,"terminal":false,"urgent":true,"labels":["Пусть спорят тут","Отвести"]},{"id":"G05_C","story_id":"G05","required_role":"gate_chief","speaker":"Стражник","speaker_role":"городской стражник","portrait_key":"guard_g05","text":"Гусь Марты теперь стоит у входа в караульню и шипит на всех. Двое наших уже отступили. Пустить Марту внутрь, под присмотром?","choices":[{"label":"Нет","next":"G05_E3","effects":[{"type":"stat","key":"order","delta":-5},{"type":"flag","key":"goose","value":"caught_by_guard"}]},{"label":"Да","next":"G05_E4","effects":[{"type":"flag","key":"goose","value":"returned_to_martha"}]}],"start":false,"min_other_cards_before_next":1,"max_other_cards_before_next":2,"terminal":false,"urgent":true,"labels":["Нет","Пустить"]},{"id":"G05_E1","story_id":"G05","required_role":"any","speaker":"Стражник","speaker_role":"городской стражник","portrait_key":"guard_g05","text":"Гуся достали из корзины. Пока возились, очередь решила, что мы досматриваем рыбу поштучно","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"G05_E2","story_id":"G05","required_role":"any","speaker":"Марта","speaker_role":"торговка птицей","portrait_key":"martha_poulterer","text":"Мы отошли от северных ворот и договорились с торговцем рыбой. Гусь вернулся в клетку. Кажется, он не любит путешествия","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"G05_E3","story_id":"G05","required_role":"any","speaker":"Стражник","speaker_role":"городской стражник","portrait_key":"guard_g05","text":"Гуся Марты мы поймали сами. Трое стражников, один плащ и ни одного пострадавшего — если не считать плаща","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"G05_E4","story_id":"G05","required_role":"any","speaker":"Марта","speaker_role":"торговка птицей","portrait_key":"martha_poulterer","text":"Вы позволили мне забрать гуся из караульни. Простите за беспокойство. Больше не выпущу его даже на рынке","choices":[{"label":"Далее","next":null,"effects":[]},{"label":"Далее","next":null,"effects":[]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true},{"id":"F01","story_id":"F","required_role":"any","speaker":"Жена","speaker_role":"жена героя, письмо","portrait_key":"wife_letter","text":"Милый, сегодня Ливия опять сидела у окна. «Мама, а папу сначала будет видно или слышно?» Ей всё ещё нездоровится. Но о тебе она спрашивает каждый день. Береги себя. Мы обе тебя ждём","choices":[{"label":"Далее","next":"F02","effects":[{"type":"flag","key":"family_letter_1_read","value":true}]},{"label":"Далее","next":"F02","effects":[{"type":"flag","key":"family_letter_1_read","value":true}]}],"start":true,"min_other_cards_before_next":6,"max_other_cards_before_next":9,"terminal":false,"trigger":{"type":"after_opening","other_cards":[2,2]},"min_days_before_next":4},{"id":"F02","story_id":"F","required_role":"any","speaker":"Жена","speaker_role":"жена героя, письмо","portrait_key":"wife_letter","text":"Любимый, к Ливии приходил лекарь из Кесарии. Он пробовал помочь, но пока ей не лучше. Сегодня она сама попросила меня причесать ей волосы, как в день твоего отъезда. Я попробую найти другого лекаря. Ты только не теряй надежды, хорошо?","choices":[{"label":"Далее","next":"F03","effects":[{"type":"flag","key":"family_letter_2_read","value":true}]},{"label":"Далее","next":"F03","effects":[{"type":"flag","key":"family_letter_2_read","value":true}]}],"start":false,"min_other_cards_before_next":3,"max_other_cards_before_next":5,"terminal":false,"min_days_before_next":4},{"id":"F03","story_id":"F","required_role":"any","speaker":"Жена","speaker_role":"жена героя, письмо","portrait_key":"wife_letter","text":"Милый, мы узнали о лекаре в Риме, который, говорят, помогал детям с таким же недугом, как у Ливии. Никто ничего не обещает, но это пока наша лучшая надежда. За дорогу морем, жильё и лечение придётся заплатить больше, чем у нас есть. Я отложила всё, что смогла. Пожалуйста, не забывай и о себе","choices":[{"label":"Далее","next":"R01","effects":[{"type":"flag","key":"family_rome_plan_known","value":true}]},{"label":"Далее","next":"R01","effects":[{"type":"flag","key":"family_rome_plan_known","value":true}]}],"start":false,"min_other_cards_before_next":3,"max_other_cards_before_next":7,"terminal":false,"delivered_by":"felix_courier"},{"id":"F04","story_id":"F","required_role":"any","speaker":"Жена","speaker_role":"жена героя, письмо","portrait_key":"wife_letter","text":"Милый, мне рассказали о твоём новом назначении. Я знаю, как тяжело тебе было писать об этом. Ливия спросила только одно: будешь ли ты теперь чаще бывать дома. Не бойся возвращаться к нам. Мы обе ждём тебя","choices":[{"label":"Далее","next":null,"effects":[{"type":"flag","key":"family_demotion_letter_read","value":true}]},{"label":"Далее","next":null,"effects":[{"type":"flag","key":"family_demotion_letter_read","value":true}]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true,"trigger":{"type":"once_after_flags","flags":["family_rome_plan_known","demoted"],"ordinary_cards":[2,5]},"text_variants":[{"when":"transferred","replace":"Милый, мне рассказали о твоём новом назначении. Я знаю, как тяжело тебе было писать об этом. Ливия спросила только одно: будешь ли ты теперь чаще бывать дома. Не бойся возвращаться к нам. Мы обе ждём тебя","text":"Милый, я прочла твоё письмо дважды. Значит, Пилат доверил тебе ворота. Я рада, что он ценит твою службу. Жалованье станет меньше, и нам придётся ещё раз всё посчитать. Ливия спросила, увидишь ли ты первым тот корабль, на котором мы однажды поплывём в Рим"}]},{"id":"F05","story_id":"F","required_role":"any","speaker":"Жена","speaker_role":"жена героя, письмо","portrait_key":"wife_letter","text":"Милый, сегодня я услышала о Человеке по имени Иисус. Говорят, в Капернауме Он исцелил слугу сотника, даже не войдя в его дом. Я опять смотрю на нашу Ливию. Как ты думаешь, мы могли бы узнать, где Его найти?","choices":[{"label":"Далее","next":null,"effects":[{"type":"flag","key":"family_jesus_hope","value":true},{"type":"flag","key":"family_core_complete","value":true}]},{"label":"Далее","next":null,"effects":[{"type":"flag","key":"family_jesus_hope","value":true},{"type":"flag","key":"family_core_complete","value":true}]}],"start":false,"min_other_cards_before_next":0,"max_other_cards_before_next":0,"terminal":true,"requires":["family_rome_plan_known","family_jesus_rumor_heard"],"min_campaign_day":28},{"id":"R01","story_id":"R","required_role":"any","speaker":"Феликс","speaker_role":"личный гонец","portrait_key":"felix_courier","text":"Господин, я развязал шнур на письме вашей жены о Ливии и лекаре в Риме и прочёл его. Мне стыдно. Я готов ответить за это перед старшим. Но прежде хотел сказать вам сам","choices":[{"label":"Наказать","next":"R02_PUNISH","other_cards":[5,10],"effects":[{"type":"flag","key":"courier_forgiven","value":false},{"type":"flag","key":"courier_discipline_referred","value":true}]},{"label":"Простить","next":"R02_FORGIVE","other_cards":[2,5],"effects":[{"type":"flag","key":"courier_forgiven","value":true},{"type":"flag","key":"felix_trust","value":5}]}],"start":false,"min_other_cards_before_next":2,"max_other_cards_before_next":10,"terminal":false,"labels":["Доложить старшему","Простить"]},{"id":"R02_FORGIVE","story_id":"R","required_role":"any","speaker":"Феликс","speaker_role":"личный гонец","portrait_key":"felix_courier","text":"Спасибо, что простили меня, господин. В дороге говорили об Иисусе из Галилеи. Сотник в Капернауме просил Его даже не входить в дом: верил, что хватит одного слова. И слуга встал. Вы тоже отдаёте приказы, и люди их исполняют. Но чтобы больной поднялся...","choices":[{"label":"Далее","next":"F05","effects":[{"type":"flag","key":"family_jesus_rumor_heard","value":true},{"type":"flag","key":"family_jesus_rumor_source","value":"courier"}]},{"label":"Далее","next":"F05","effects":[{"type":"flag","key":"family_jesus_rumor_heard","value":true},{"type":"flag","key":"family_jesus_rumor_source","value":"courier"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":8,"terminal":false},{"id":"R02_PUNISH","story_id":"R","required_role":"any","speaker":"Марк","speaker_role":"центурион","portrait_key":"mark_centurion","text":"Слыхали про сотника из Капернаума? Говорят, он просил Иисуса за больного слугу. Даже в дом звать не стал: сказал, что сам знает, как исполняют приказ. Одного слова довольно. Я своим людям говорю „идите“, и они идут. Но чтобы сказать больному „встань“… Я там не был, господин. Не знаю, чему верить","choices":[{"label":"Далее","next":"F05","effects":[{"type":"flag","key":"family_jesus_rumor_heard","value":true},{"type":"flag","key":"family_jesus_rumor_source","value":"centurion"}]},{"label":"Далее","next":"F05","effects":[{"type":"flag","key":"family_jesus_rumor_heard","value":true},{"type":"flag","key":"family_jesus_rumor_source","value":"centurion"}]}],"start":false,"min_other_cards_before_next":4,"max_other_cards_before_next":8,"terminal":false}],"opening":["P10_A","P09_A","F01","P04_A","P06_A","P07_A","P12_A","P11_A"],"transfer_order":"Вы удержали Кесарию в порядке, и мне об этом докладывали не раз. Теперь мне нужен человек, которому я могу доверить ворота. Со складов у ворот пропадают казённые грузы. Узнайте, кто служит там Риму, а кто себе. Жалованье у ворот меньше, но этой службы я не забуду. Понтий Пилат.","agents":[{"key":"priscus","name":"Приск","pts":2,"skill":"harbour"},{"key":"fabius","name":"Фабий","pts":2,"skill":"seals"},{"key":"parvus","name":"Парвус","pts":2,"skill":"escort"},{"key":"flaccus","name":"Флакк","pts":1,"skill":"road"}],"agent_ranks":["солдат","иммун","бенефициарий","тессерарий","опцион"],"missions":[{"id":"m_harbour","at":4,"need":4,"fit":{"harbour":3},"ok_effects":[{"key":"treasury","delta":5}],"fail_effects":[{"key":"order","delta":-5}]},{"id":"m_road","at":12,"need":5,"fit":{"road":3,"escort":2},"ok_effects":[{"key":"order","delta":5}],"fail_effects":[{"key":"communities","delta":-5}],"helpers":[{"flag":"dor_tax","values":["relief","deferred"],"bonus":1,"id":"dor"},{"id":"donkey","flag":"unpaid_levies","values":["installments"],"bonus":1}]},{"id":"m_seals","at":18,"need":5,"fit":{"seals":3},"ok_effects":[{"key":"pilate","delta":5}],"fail_effects":[{"key":"treasury","delta":-5}]}],"transfer_order_strained":"Вы удержались в претории, хотя мне пришлось выслушать немало жалоб. Даю вам другое поручение. Посмотрим, как вы справитесь у ворот. Со складов у ворот пропадают казённые грузы. Узнайте, кто служит там Риму, а кто себе. Жалованье у ворот меньше, но этой службы я не забуду. Понтий Пилат.","transfer_silver":"P.S. Дело о лёгком серебре вы довели до конца. Я это запомнил.","quiet_month":"Первый месяц у ворот прошёл тихо: караулы, пропуска, ночные обходы. Вы учились новой службе, и до префекта ничего не дошло.","ring_value":20};
  




const campaign = DATA;
const nodes = new Map(campaign.nodes.map(node => [node.id, node]));
const axes = Object.keys(campaign.initial_stats);
const deputy = 'deputy_prefect';
const gates = 'gate_chief';
const familyIds = ['F01', 'F02', 'F03', 'F04', 'F05'];
const MUST_OPEN_SLACK = 4; // запас экранов, когда завязки открываются без лимита
const EDGE_MEMORY = 20; // шкала, задержанная у края, считается непоправленной, пока ближе 20 к краю
const styles = ['random', 'yes', 'no', 'honest', 'greedy'];
const styleNames = {
  random: 'Случайный', yes: 'Да всему', no: 'Нет всему', honest: 'Честный', greedy: 'Жадный',
};

function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let value = Math.imul(state ^ state >>> 15, 1 | state);
    value ^= value + Math.imul(value ^ value >>> 7, 61 | value);
    return ((value ^ value >>> 14) >>> 0) / 4294967296;
  };
}

const integer = (random, min, max) => min + Math.floor(random() * (max - min + 1));
const choose = (random, list) => list[integer(random, 0, list.length - 1)];
const moneyChange = choice => choice.effects.find(effect => effect.type === 'money')?.delta ?? 0;
const deputyStarts = campaign.stories.filter(story => story.id.startsWith('P')).map(story => nodes.get(story.start));
const openingExtremes = Object.fromEntries(deputyStarts.map(node => [
  node.id, axes.map(key => {
    const values = node.choices.map(choice => choice.effects.find(effect => effect.key === key)?.delta ?? 0);
    return [Math.min(0, ...values), Math.max(0, ...values)];
  }),
]));
for (let i = 0; i < axes.length; i++) {
  const bounds = Object.values(openingExtremes).map(extremes => extremes[i]);
  if (bounds.reduce((sum, [low]) => sum + low, 50) <= 0 ||
      bounds.reduce((sum, [, high]) => sum + high, 50) >= 100) {
    throw new Error(`Завязки могут исчерпать шкалу ${axes[i]} до показа всех историй`);
  }
}

function chooseDemotion(stats, firstAxis, random, force, flags = {}) {
  const distances = axes.map(key => Math.min(stats[key], 100 - stats[key]));
  const minimum = Math.min(...distances);
  if (minimum > 0 && !force) return null;
  const candidates = axes.filter((_, i) => distances[i] === minimum);
  const key = candidates.includes(firstAxis) ? firstAxis : choose(random, candidates);
  const edge = stats[key] === 50 ? choose(random, [0, 100]) : stats[key] < 50 ? 0 : 100;
  // Шкалы удержаны — это не провал: префект переводит героя к воротам особым поручением.
  if (minimum > 0) {
    const calm = axes.every(axis => stats[axis] >= 20 && stats[axis] <= 80);
    const silver = flags.silver_inquiry === 'army_shortfall_found' || flags.silver_inquiry === 'source_checked' ? ' ' + campaign.transfer_silver : '';
    return { type: 'transfer', key, edge, value: stats[key], calm, text: (calm ? campaign.transfer_order : campaign.transfer_order_strained) + silver };
  }
  return { type: 'edge', key, edge, value: stats[key], text: campaign.demotion_orders[key][edge] };
}

function chooseAgent(frame, random) {
  const free = frame.agents.filter(agent => !agent.busy);
  return choose(random, free).index;
}

function chooseStyle(style, node, random) {
  if (node.choices[0].label === node.choices[1].label) return 0;
  if (style === 'yes') return 1;
  if (style === 'no') return 0;
  if (style === 'honest' && node.honest_choice !== undefined) return node.honest_choice;
  if (style === 'greedy') {
    const [left, right] = node.choices.map(moneyChange);
    if (left !== right) return Number(right > left);
    if (node.greedy_choice !== undefined) return node.greedy_choice;
  }
  return integer(random, 0, 1);
}

function openingTickets(queue, role) {
  for (const story of campaign.stories) {
    const node = nodes.get(story.start);
    if (node.required_role === role) queue.set(node.id, { node });
  }
}

// opts.replay — повторная партия: постановочный ряд сохраняет только Елиазара, остальное перемешано.
function* play(seed, opts = {}) {
  const deckRandom = seededRandom(seed ^ 0x897627FC);
  const marketRandom = seededRandom(seed ^ 0x454F9EBC);
  const stats = { ...campaign.initial_stats };
  const flags = {};
  const queue = new Map();
  const unseen = new Set(deputyStarts.map(node => node.id));
  const seen = new Set();
  const outcomes = { ledgers: [], paused: [], waits: 0, decisions: 0, screens: 0 };
  const { deputy_screens: deputyScreens, count: monthCount, days, gates_at: gatesAt } = campaign.months;
  let role = deputy;
  let wallet = campaign.initial_wallet;
  let cards = 0;
  let ordinaryCards = 0;
  let monthCards = 0;
  let day = 1;
  let month = 1;
  let moneyEntries = [];
  let beforeF05 = false;
  let pendingEdge;
  const f04 = nodes.get('F04');
  const opening = (campaign.opening ?? []).slice();
  if (opts.replay) {
    const rest = opening.slice(1).filter(id => !/^F/.test(id));
    for (let i = rest.length - 1; i > 0; i--) { const j = integer(deckRandom, 0, i); [rest[i], rest[j]] = [rest[j], rest[i]]; }
    opening.splice(0, opening.length, opening[0], ...rest.slice(0, 2));
  }
  const openingSet = new Set(opening);
  let openingStep = 0;
  // Открытые городские дела: завязка показана, эпилог ещё нет.
  const started = new Set();
  const finished = new Set();
  const openLimit = () => outcomes.decisions < 5 ? 3 : outcomes.decisions < 12 ? 5 : month === 1 ? 6 : 7;
  const openCount = () => [...started].filter(id => !finished.has(id)).length;
  const agents = campaign.agents.map((agent, index) => ({ ...agent, index, rank: 1, busy: null }));
  const missionsDone = [];
  const reports = [];
  const event = frame => {
    outcomes.screens++;
    return { ...frame, screen: outcomes.screens, month, day, live: { stats: { ...stats }, wallet, role, monthCards, flags: { ...flags }, money: moneyEntries.slice(), agents: agents.map(agent => ({ index: agent.index, busy: agent.busy, pts: agent.pts, rank: agent.rank })) } };
  };

  function enqueue(id, range, { ordinary = false, daysAfter = 0, sameWatch = false, urgent = false } = {}) {
    const [min, max] = range;
    const counter = ordinary ? ordinaryCards : cards;
    const node = nodes.get(id);
    if (queue.has(id) || seen.has(id)) throw new Error(`Повторный запуск ${id}`);
    // Keep one slot for a competing letter whose deadline falls on the same turn.
    const latestRoll = urgent || /^[FR]/.test(id) ? Math.max(min, max - 1) : max;
    queue.set(id, {
      node, ordinary, available: counter + integer(deckRandom, min, latestRoll), deadline: counter + max,
      day: Math.max(day + daysAfter, node.min_campaign_day ?? day), sameWatch, urgent,
    });
  }

  function addF04() {
    if (f04.trigger.flags.every(flag => flags[flag]) && !queue.has(f04.id) && !seen.has(f04.id)) {
      enqueue(f04.id, f04.trigger.ordinary_cards, { ordinary: true });
    }
  }

  function* switchRole(reason) {
    if (unseen.size !== 0) throw new Error('Понижение до показа всех 15 завязок');
    role = gates;
    flags.demoted = true;
    if (reason.type === 'transfer') flags.transferred = true;
    if (flags.lucius_post === 'chief') flags.lucius_gate_section = 'other_section';
    for (const [id, ticket] of queue) {
      if (ticket.node.required_role === deputy) {
        outcomes.paused.push({
          id, cardsUntilAvailable: Math.max(0, (ticket.available ?? cards) - cards),
          cardsUntilDeadline: Math.max(0, (ticket.deadline ?? cards) - cards),
          daysUntilAvailable: Math.max(0, (ticket.day ?? day) - day),
        });
        queue.delete(id);
      }
    }
    outcomes.paused.sort((a, b) => a.id.localeCompare(b.id));
    outcomes.demotion = { ...reason, month, card: monthCards };
    addF04();
    const handed = [...new Set(outcomes.paused.map(item => nodes.get(item.id).story_id))].map(id => campaign.stories.find(story => story.id === id).title);
    yield event({ kind: 'demotion', ...outcomes.demotion, lucius: flags.lucius_gate_section, handed });
  }

  function getNext() {
    const eligible = [];
    let mustOpen = false;
    if (role === deputy && month < gatesAt && unseen.size) {
      const left = month === 1 ? deputyScreens[0] - monthCards + deputyScreens[1] : deputyScreens[1] - monthCards;
      mustOpen = left <= unseen.size + MUST_OPEN_SLACK;
    }
    const full = openCount() >= openLimit();
    const held = [];
    for (const ticket of queue.values()) {
      const { node } = ticket;
      if (node.id === 'F05') continue;
      if (node.required_role !== 'any' && node.required_role !== role) continue;
      if (node.requires?.some(flag => !flags[flag])) continue;
      const presentCount = ticket.ordinary ? ordinaryCards : cards;
      if (presentCount < (ticket.available ?? 0) || day < (ticket.day ?? day)) continue;

      if (node.start && /^P/.test(node.id) && full && !mustOpen) { held.push({ ticket, remaining: Infinity }); continue; }
      eligible.push({ ticket, remaining: (ticket.deadline ?? Infinity) - presentCount });
    }
    // Лимит открытых дел не должен оставлять стол пустым: сначала ускоряем ответ по уже открытому делу,
    // и только если ждать нечего — открываем новое.
    if (!eligible.length && held.length) {
      const waiting = [...queue.values()].filter(({ node }) => node.required_role === role && !node.start && /^P/.test(node.id)
        && !node.requires?.some(flag => !flags[flag]));
      if (waiting.length) {
        const soonest = Math.min(...waiting.map(ticket => ticket.available ?? 0));
        return waiting.find(ticket => (ticket.available ?? 0) === soonest);
      }
      eligible.push(...held);
    }
    const familyDue = eligible.filter(({ ticket, remaining }) => remaining <= 1 && /^[FR]/.test(ticket.node.id));
    const timed = familyDue.length ? familyDue : eligible.filter(({ ticket, remaining }) => remaining <= 0 && ticket.urgent);
    if (timed.length) {
      const nearest = Math.min(...timed.map(item => item.remaining));
      return choose(deckRandom, timed.filter(item => item.remaining === nearest)).ticket;
    }
    // Партия начинается с выстроенного ряда историй; через раз — последствие уже принятого решения.
    while (opening.length && seen.has(opening[0])) opening.shift();
    if (opening.length && !mustOpen) {
      openingStep++;
      const follow = eligible.filter(({ ticket }) => !ticket.node.start && /^P/.test(ticket.node.id));
      if (openingStep >= 3 && openingStep % 2 === 1 && follow.length) {
        const soonest = Math.min(...follow.map(item => item.remaining));
        return follow.find(item => item.remaining === soonest).ticket;
      }
      const scripted = eligible.find(({ ticket }) => ticket.node.id === opening[0]);
      if (scripted) return scripted.ticket;
    }
    if (mustOpen) {
      return choose(deckRandom, eligible.filter(({ ticket }) => unseen.has(ticket.node.id)))?.ticket;
    }
    const earliestDeadline = Math.min(...eligible.map(item => item.remaining));
    if (earliestDeadline <= 1) {
      return choose(deckRandom, eligible.filter(item => item.remaining === earliestDeadline)).ticket;
    }
    return choose(deckRandom, eligible)?.ticket;
  }

  function advanceDay() {
    if ([...queue.values()].some(ticket => ticket.sameWatch)) return;
    day = Math.min(day + 1, month * days);
  }

  function* show(ticket) {
    const { node } = ticket;
    queue.delete(node.id);
    if (seen.has(node.id)) throw new Error(`Повторный показ ${node.id}`);
    seen.add(node.id);
    unseen.delete(node.id);
    if (node.start && /^P/.test(node.id)) started.add(node.story_id);
    if (node.terminal && /^[PG]/.test(node.id)) finished.add(node.story_id);
    if (node.required_role !== 'any' && node.required_role !== role) throw new Error(`Чужая роль у ${node.id}`);
    if (node.id.startsWith('G') && month !== gatesAt) throw new Error(`Карточка ворот вне смены ворот ${node.id}`);
    if (node.id === 'R01') outcomes.r01AfterDemotion = Boolean(flags.demoted);
    const branching = node.choices[0].label !== node.choices[1].label;
    if (branching) outcomes.decisions++;
    let text = node.text;
    if (node.text_variants) {
      for (const variant of node.text_variants) {
        if (flags[variant.when]) text = text.replace(variant.replace, variant.text);
      }
    }
    const late = Math.max(0, (ticket.ordinary ? ordinaryCards : cards) - (ticket.deadline ?? Infinity));
    const index = yield event({ kind: 'card', node, text, role, late });
    const choice = node.choices[index ?? 0];
    if (!choice) throw new RangeError(`Недопустимый свайп в ${node.id}`);
    cards++;
    monthCards++;
    if (/^[PG]/.test(node.id)) ordinaryCards++;
    let firstAxis;
    for (const effect of choice.effects) {
      if (effect.type === 'flag') flags[effect.key] = effect.value;
      if (effect.type === 'stat') {
        // Пока не открыты все 15 историй, префект терпит: шкала останавливается у самого края, но не за ним.
        const guard = role === deputy && unseen.size > 0 ? 1 : 0;
        const result = Math.min(100 - guard, Math.max(guard, stats[effect.key] + effect.delta));
        stats[effect.key] = result;
        if ((result === 0 || result === 100) && firstAxis === undefined) firstAxis = effect.key;
        // Край, задержанный до открытия всех дел, запоминаем: если шкала так и не отошла от края, перевод случится позже.
        if (guard && (result === 1 || result === 99) && pendingEdge === undefined) pendingEdge = effect.key;
      }
      if (effect.type === 'money') {
        wallet += effect.delta;
        if (wallet < 0) throw new Error(`Недостаточно средств для возврата в ${node.id}`);
        moneyEntries.push({ label: effect.label, delta: effect.delta });
      }
    }
    if (choice.next) {
      // Истории первого ряда отвечают быстро: игрок сразу видит, что мир помнит его решения.
      const epilogue = /_E\d+$/.test(choice.next);
      // Первая история (Елиазар) проходит быстро целиком: игрок видит законченное дело в первые минуты.
      const range = choice.other_cards ?? (node.story_id === nodes.get(campaign.opening[0]).story_id ? [1, 1]
        : node.start && /^P/.test(node.id) && openingSet.has(node.id) ? [2, 4]
        : epilogue && node.required_role === deputy ? [1, 3]
        : node.required_role === deputy ? [Math.min(node.min_other_cards_before_next, 2), Math.min(node.max_other_cards_before_next, 6)]
        : [node.min_other_cards_before_next, node.max_other_cards_before_next]);
      enqueue(choice.next, range, {
        daysAfter: choice.other_cards && node.urgent ? 0 : node.min_days_before_next,
        sameWatch: node.same_watch,
        urgent: node.urgent && range[1] <= 3,
      });
    }
    addF04();
    advanceDay();
    if (role === deputy && firstAxis === undefined && pendingEdge !== undefined && unseen.size === 0) {
      const value = stats[pendingEdge];
      const key = pendingEdge;
      pendingEdge = undefined;
      if (value <= EDGE_MEMORY || value >= 100 - EDGE_MEMORY) {
        const edge = value < 50 ? 0 : 100;
        yield* switchRole({ type: 'edge', key, edge, value, text: campaign.demotion_orders[key][edge] });
        return;
      }
    }
    if (role === deputy && firstAxis !== undefined) {
      yield* switchRole(chooseDemotion(stats, firstAxis, deckRandom, false, flags));
      return;
    }
    if (branching) yield* missions();
  }

  // Поручения агентам: успех = сила + умение + бросок 0..2 ≥ сложность. Исход меняет шкалы и запоминается для финала.
  function* missions() {
    for (const report of reports.filter(item => item.due <= outcomes.decisions)) {
      reports.splice(reports.indexOf(report), 1);
      const agent = agents[report.agent], mission = report.mission;
      let bonus = mission.fit[agent.skill] ?? 0;
      // Помощники — люди из прежних историй, которых герой когда-то пощадил.
      const helpers = (mission.helpers ?? []).filter(item => flags[item.flag] !== undefined && item.values.includes(flags[item.flag]));
      for (const item of helpers) bonus += item.bonus;
      const helper = helpers.map(item => item.id);
      const ok = agent.pts + bonus + integer(deckRandom, 0, 2) >= mission.need;
      agent.busy = null;
      const wasRank = agent.rank;
      agent.rank = Math.max(0, Math.min(campaign.agent_ranks.length - 1, agent.rank + (ok ? 1 : -1)));
      if (ok) agent.pts++;
      flags['mission_' + mission.id] = ok ? 'ok' : 'fail';
      const applied = [];
      for (const effect of ok ? mission.ok_effects : mission.fail_effects) {
        const result = Math.min(99, Math.max(1, stats[effect.key] + effect.delta));
        if (result !== stats[effect.key]) applied.push({ key: effect.key, delta: result - stats[effect.key] });
        stats[effect.key] = result;
      }
      missionsDone.push({ id: mission.id, ok, agent: agent.name });
      yield event({ kind: 'report', mission: mission.id, ok, agent: agent.name, rank: campaign.agent_ranks[agent.rank], rankChanged: agent.rank !== wasRank, helper, applied });
    }
    for (const mission of campaign.missions) {
      if (flags['mission_' + mission.id] || flags['mission_' + mission.id + '_sent']) continue;
      if (outcomes.decisions !== mission.at || (mission.role && mission.role !== role)) continue;
      const frame = event({ kind: 'order', mission: mission.id, agents: agents.map(agent => ({ index: agent.index, name: agent.name, skill: agent.skill, busy: agent.busy, pts: agent.pts, rank: campaign.agent_ranks[agent.rank] })) });
      let index = yield frame;
      if (!agents[index] || agents[index].busy) index = agents.find(agent => !agent.busy).index;
      frame.selected = index;
      agents[index].busy = mission.id;
      flags['mission_' + mission.id + '_sent'] = true;
      reports.push({ agent: index, mission, due: outcomes.decisions + 5 });
    }
  }

  function* idle() {
    outcomes.waits++;
    cards++;
    monthCards++;
    ordinaryCards++;
    const waitingInWatch = [...queue.values()].some(ticket => ticket.sameWatch);
    // Заполнитель пустой очереди показываем не больше двух раз за партию, дальше время идёт без экрана.
    if (outcomes.waits <= 2) yield event({
      kind: 'service',
      text: waitingInWatch
        ? 'Стража у ворот продолжает дежурство.'
        : 'Дежурство окончено. Следующие вести принесут вестовые.',
      note: null,
    });
    advanceDay();
  }

  function* settle(startRole) {
    const salary = startRole === gates && flags.transferred ? campaign.salary.gate_special : campaign.salary[startRole];
    const remittances = campaign.remittances.map(item => ({
      ...item,
      amount: item.amount + (item.surcharge ? choose(marketRandom, item.surcharge) : 0),
    }));
    const openingWallet = wallet - moneyEntries.reduce((sum, entry) => sum + entry.delta, 0);
    wallet += salary;
    const extraBudget = wallet - remittances.filter(item => item.required).reduce((sum, item) => sum + item.amount, 0);
    const frame = event({
      kind: 'ledger', openingWallet, salary, startRole, wallet, extraBudget, moneyEntries,
      remittances, stats: { ...stats }, romeKnown: Boolean(flags.family_rome_plan_known),
    });
    const send = (yield frame) ?? remittances.map(item => item.key);
    const payments = remittances.map(item => {
      const full = item.required || send.includes(item.key);
      const amount = full ? item.amount : item.amount - item.saving;
      if (wallet < amount) throw new Error(`Не хватает на пересылку ${item.key}`);
      wallet -= amount;
      return { ...item, paid: full, sent: amount };
    });
    frame.payments = payments;
    frame.closingWallet = wallet;
    const lines = [];
    for (const item of payments) {
      if (item.required) continue;
      const counter = 'short_' + item.key;
      if (!item.paid) {
        flags[counter] = (flags[counter] ?? 0) + 1;
        lines.push(item.missed[Math.min(flags[counter], item.missed.length) - 1]);
      }
    }
    if (lines.length) yield event({ kind: 'missed', month, lines });
    outcomes.ledgers.push({ month, salary, startRole, stats: frame.stats, wallet, cards: monthCards });
    moneyEntries = [];
  }

  openingTickets(queue, deputy);
  enqueue('F01', nodes.get('F01').trigger.other_cards);
  yield event({ kind: 'intro', text: 'Пилат доверил вам дела Кесарии. Пока вы сидите за этим столом, ваше слово имеет силу его слова. Первый проситель уже ждёт.' });
  for (month = 1; month <= monthCount; month++) {
    monthCards = 0;
    day = (month - 1) * days + 1;
    const startRole = role;
    if (month === gatesAt) openingTickets(queue, gates);
    const limit = month < gatesAt ? deputyScreens[month - 1] : 100;
    while (monthCards < limit && queue.size) {
      if (month < gatesAt && month === outcomes.demotion?.month) break;
      // Письмо жены об Иисусе — кульминация: оно приходит после последней ведомости, когда вещи уже собраны.
      if (month === monthCount && queue.size === 1 && queue.has('F05')) {
        beforeF05 = true;
        break;
      }
      const ticket = getNext();
      if (ticket) {
        yield* show(ticket);
      } else {
        if (month < gatesAt && role === gates) break;
        yield* idle();
      }
    }
    if (monthCards === 0 && role === gates && month < gatesAt) {
      yield event({ kind: 'service', text: campaign.quiet_month, note: null });
    }
    if (month === gatesAt - 1 && role === deputy) {
      yield* switchRole(chooseDemotion(stats, undefined, deckRandom, true, flags));
    }
    if (month === monthCount && queue.size !== Number(beforeF05)) throw new Error('Остались карточки после смены ворот');
    yield* settle(startRole);
  }
  month = monthCount;
  if (beforeF05) yield* show(queue.get('F05'));
  for (const id of familyIds) if (!seen.has(id)) throw new Error(`Пропущено письмо ${id}`);
  if (seen.has('R02_PUNISH') === seen.has('R02_FORGIVE')) throw new Error('Нарушено взаимоисключение R02');
  if (!outcomes.demotion || !flags.family_core_complete) throw new Error('Кампания без полного финала');
  for (const story of campaign.stories.filter(story => story.id.startsWith('G'))) {
    if (!seen.has(story.start) || ![...seen].some(id => id.startsWith(story.id + '_E'))) {
      throw new Error(`Неполная ветка ворот ${story.id}`);
    }
  }
  yield event({ kind: 'final', wallet, ring: flags.malch_ring === true ? campaign.ring_value : 0, target: campaign.rome.target, paused: outcomes.paused.length, physicianShort: flags.short_physician ?? 0, fuelShort: flags.short_fuel ?? 0, missions: missionsDone.slice(), demotion: outcomes.demotion });
  return { ...outcomes, seen, flags, wallet, missions: missionsDone };
}

function finalText(frame) {
  const n = Math.abs(frame.wallet) % 100, n1 = n % 10;
  const coins = n >= 11 && n <= 14 ? 'динариев' : n1 === 1 ? 'динарий' : n1 >= 2 && n1 <= 4 ? 'динария' : 'динариев';
  const purse = frame.wallet >= frame.target
    ? `В кошельке ${frame.wallet} ${coins} — на дорогу Ливии в Рим (${frame.target}) хватает.`
    : `В кошельке ${frame.wallet} из ${frame.target} динариев. На дорогу Ливии в Рим ещё предстоит накопить.`;
  return purse;
}


  const id = 'bsa.game', open = 'page:game';
  const A = 'formats/game/assets/';
  const SC = axes;
  const LABEL = { pilate: 'Пилат', treasury: 'Казна', order: 'Порядок', communities: 'Общины' };
  const HELP = {
    pilate: 'Доверие префекта Пилата. Без него — отставка. А если он доверит вам слишком много, в претории решат, что вы метите на его место.',
    treasury: 'Казна: зерно, стройки, жалованье гарнизону. Пустая — беда. Переполненная — тоже: значит, серебро лежит в сундуках, пока город чинит дороги своими руками.',
    order: 'Порядок в городе: гавань, улицы, ворота. Ни бунта, ни солдат на каждом углу.',
    communities: 'Как к вам относятся общины: иудеи, самаряне, горожане-язычники, купцы.'
  };
  const POST = { deputy_prefect: { key: 'deputy', label: 'Заместитель префекта', desk: 'praetorium' }, gate_chief: { key: 'gate', label: 'Начальник городских ворот', desk: 'gate' } };
  // Каждый персонаж — своё лицо и имя (вымысел). [имя или null — как в пакете, файл в formats/game/assets]
  const CAST = {
    demetrios_grain_merchant: [null, 'sabinus'],
    jacob_grain_merchant: [null, 'zebedee'],
    garrison_supply_keeper: ['Гай', 'p20/gaius_supply'],
    treasurer: ['Нумерий', 'numeriy'],
    harbour_master: ['Феодот', 'p20/theodotus_harbour'],
    shipwright: ['Евтихий', 'p20/eutychus_shipwright'],
    berenice_shipowner: [null, 'p20/berenice'],
    harbour_fisherman: ['Иоахим', 'ammon'],
    antigonus_dyer: [null, 'p20/antigonus_dyer'],
    dina_fisher: [null, 'p20/dina_fisher'],
    fishermen_representative: ['Хананий', 'p20/hananiah_fishermen'],
    dye_quarter_artisan: ['Мелитон', 'p20/meliton_artisan'],
    philon_actor: [null, 'p20/philon_actor'],
    jewish_elder: ['Ионафан', 'avdiy'],
    road_foreman: ['Тит', 'p20/titus_foreman'],
    surveyor: ['Гермоген', 'p20/hermogenes_surveyor'],
    matthias_grove_owner: [null, 'p20/matthias_grove'],
    landowners_representative: ['Аристон', 'p20/ariston_landowners'],
    crispus_money_changer: [null, 'simeon'],
    levy_supervisor: ['Публий', 'p20/publius_levy'],
    aulus_aristocrat: [null, 'quintus'],
    lucius_chief: [null, 'lucius'],
    lucius_civilian: [null, 'lucius'],
    lucius_junior_guard: [null, 'lucius'],
    lucius_guard: [null, 'lucius'],
    gate_centurion: ['Валерий', 'bravus'],
    incumbent_gate_chief: ['Марцелл', 'p20/marcellus_gate'],
    cornelius_aristocrat: [null, 'p20/cornelius_aristocrat'],
    sculptor: ['Аполлодор', 'p20/apollodorus_sculptor'],
    prefect_adviser: ['Север', 'severus'],
    city_supervisor: ['Фест', 'p20/festus_city'],
    eleazar_dor_elder: [null, 'p20/eleazar_dor'],
    simon_landowner: [null, 'p20/simon_landowner'],
    rufus_architect: [null, 'p20/rufus_architect'],
    timon_well_owner: [null, 'p20/timon_wells'],
    salome_resident: [null, 'p20/salome_resident'],
    antipas_envoy: ['Менахем', 'p20/menahem_envoy'],
    nathan_scribe: [null, 'malchus'],
    malchus_jeweller: [null, 'p20/malchus_jeweller'],
    scribe_p14: ['Агафон', 'pisec'],
    artisans_representative: ['Онисим', 'p20/onesimus_artisans'],
    works_supervisor: ['Кассий', 'p20/cassius_works'],
    workshop_road_artisan: ['Варух', 'p20/baruch_artisan'],
    donkey_owner: ['Тобия', 'p20/tobiah_donkeys'],
    rachel_midwife: [null, 'p20/rachel_midwife'],
    guard_g01: ['Децим', 'ag_guard'],
    pottery_neighbour: ['Хилкия', 'p20/hilkiah_neighbour'],
    sextus_courier: [null, 'p20/sextus_courier'],
    guard_g02: ['Требий', 'p20/trebius_guard'],
    scribe_g02: ['Дидим', 'p20/didymus_scribe'],
    cleon_traveller: [null, 'p20/cleon_traveller'],
    lysias_steward: ['Евмен', 'p20/eumenes_steward'],
    guard_g03: ['Гавий', 'p20/gavius_guard'],
    lysias_merchant: [null, 'p20/lysias_merchant'],
    judah_mourner: [null, 'p20/judah_mourner'],
    pilgrim: ['Аггей', 'jonah'],
    guard_g04: ['Ретик', 'p20/raeticus_guard'],
    martha_poulterer: [null, 'p20/martha_poulterer'],
    guard_g05: ['Атилий', 'p20/atilius_guard'],
    felix_courier: [null, 'p20/felix_courier'],
    mark_centurion: [null, 'p20/mark_centurion']
  };
  const dot = t => /[.!?…»"]$/.test(String(t).trim()) ? t : String(t).trim() + '.';
  const PILATE = { key: 'Понтий Пилат', who: { key: 'Понтий Пилат', name: 'Понтий Пилат', role: 'префект Иудеи', label: 'Понтий Пилат, префект Иудеи', portrait: 'assets/chars/pontius-pilate.webp', tone: 'boss' }, first: 1, times: 0,
    facts: ['В 1961 году в Кесарии нашли камень с надписью. Она сохранилась не целиком, но в ней Пилат назван префектом Иудеи.',
      'Ночью внёс в Иерусалим знамёна с изображениями кесаря. Толпа пришла в Кесарию и пять дней и ночей лежала ниц у его дома; он приказал знамёна вернуть (Иосиф Флавий, Иудейская война 2.9.2–3).',
      'Филон Александрийский называет его упрямым и жестоким (О посольстве к Гаю 38).',
      'Лука называет его правителем Иудеи в пятнадцатый год Тиберия (Лк 3:1).'] };
  const TONE = k => /guard|centurion|gate_chief|lucius/.test(k) ? 'army' : /treasurer|money|levy/.test(k) ? 'treasury' : /prefect|adviser|supervisor|envoy/.test(k) ? 'boss' : /elder|mourner|pilgrim/.test(k) ? 'temple' : 'people';
  const isLetter = n => n.story_id === 'F';
  const SEVERUS = { key: 'Север', name: 'Север', role: 'советник префекта', label: 'Север, советник префекта', portrait: A + 'severus.webp', tone: 'boss' };
  const STORY = Object.fromEntries(campaign.stories.map(s => [s.id, s.title]));
  const VERSION = 5; // версия сценария: старый журнал ходов к новой очереди карточек не подходит
  // Итог службы: по одному последствию из трёх разных областей — человек, город, личный выбор.
  function consequences(F, seed) {
    const person = [], city = [], self = [];
    if (F.lucius_post === 'watch_leader') person.push('Луций командует сменой у ворот, и не по просьбе отца.');
    if (F.kleon === 'protected') person.push('Клеон остаётся под защитой стражи. Его жалобу взялись разбирать.');
    else if (F.kleon === 'allowed_out') person.push('Клеон ушёл из города к дяде.');
    if (F.nathan === 'extradited') person.push('Писца Нафана увели люди Антипы. Что с ним в Галилее, неизвестно.');
    else if (F.nathan === 'safe') person.push('Писец Нафан остался в Кесарии: вину его никто не доказал.');
    if (F.grove_road === 'approved') person.push(F.grove_compensation === 'paid' ? 'Матфию заплатили за оливы. Он сажает новые деревья на другом участке.'
      : F.grove_compensation === 'policy' ? 'Матфий добился переговоров о возмещении. Оливы его отца уже срублены.'
      : F.grove_compensation === 'denied' ? 'Оливы Матфия срубили, и он не получил ни монеты.'
      : 'Вы разрешили провести дорогу через рощу Матфия. Вопрос о возмещении остался вашему преемнику.');
    else if (F.grove_road) person.push('Роща Матфия уцелела. Его отец сажал эти оливы.');
    if (F.dor_land === 'ceded') person.push('Несколько семей у Дора пашут теперь свою бывшую землю на Симона.');
    else if (F.dor_land === 'abandoned') person.push('Две семьи из селения у Дора пришли в Кесарию искать работу. В этом году им нечего было сеять.');
    else if (F.dor_tax === 'relief') person.push('Семена селения Елиазара дожидаются весны. Его сын уже размечает поле.');
    else if (F.dor_tax === 'deferred') person.push('Селение Елиазара сохранило землю и отдаст сбор после жатвы.');
    if (F.water_source === 'private_paid') city.push('Воду в южном квартале продаёт Тимон. Он берёт плату за каждый кувшин.');
    else if (F.water_source === 'public_purchase') city.push('Город выкупил источник, и вода в южном квартале снова бесплатна.');
    else if (F.water_source === 'none') city.push('Дети южного квартала всё так же носят воду через весь город.');
    else if (F.water_source === 'cistern') city.push('Старую цистерну восстановили. Дети южного квартала ходят за водой к ней, а не через весь город.');
    else if (F.water_source) city.push('В южный квартал провели воду. Дети больше не ходят с кувшинами через весь город.');
    if (F.west_pier === 'reinforced') city.push('Западный причал укрепили, и большие корабли вернулись в гавань.');
    else if (F.west_pier === 'closed') city.push('Западный причал всё ещё закрыт.');
    if (F.statue_rivals === 'public_works') city.push('Богатые семьи Кесарии соревнуются теперь не в статуях, а в колодцах.');
    if (F.statue_square === 'crowded') city.push('На площади пять статуй Тиберия. Горожане назначают встречи у самой высокой.');
    if (F.mission_m_road === 'ok') city.push('Зерно на дороге к Дору больше не пропадает.');
    if (F.mission_m_harbour === 'ok') city.push('В гавани больше не разгружают пурпур по ночам.');
    if (F.mission_m_seals === 'ok') city.push('Фабий узнал руку резчика, который подделывал печати на складских приказах.');
    if (F.malch_ring === true) self.push('Перстень Зенона всё ещё у вас. Зенон рассказывает купцам, что вы его приняли.');
    else if (F.malch_case === 'records_restored') self.push('Вы не взяли перстень Зенона и вскрыли подкуп в собственной канцелярии.');
    else if (F.malch_expects_favor) self.push('Перстень Зенона вы вернули при свидетелях.');
    if (F.silver_inquiry === 'army_shortfall_found' || F.silver_inquiry === 'source_checked') self.push('Дело о лёгком серебре вы довели до конца.');
    if (F.courier_forgiven === true) self.push('Вы простили Феликса, и он по-прежнему возит ваши письма домой.');
    else if (F.courier_forgiven === false) self.push('Дело Феликса вы передали старшему. Письма домой теперь возит другой гонец.');
    const pick = (list, k) => list.length ? list[(seed + k) % list.length] : null;
    return [['Люди', pick(person, 0)], ['Город', pick(city, 1)], ['Ваш выбор', self[0] && /^Перстень/.test(self[0]) ? self[0] : pick(self, 2)]].filter(x => x[1]);
  }
  const same = n => n.choices[0].label === n.choices[1].label;
  function who(n) {
    if (!n || !n.speaker || isLetter(n)) return null;
    const c = CAST[n.portrait_key] || [null, 'narod'], name = c[0] || n.speaker, role = n.speaker_role || '';
    const dup = !role || role.toLowerCase().startsWith(name.toLowerCase());
    return { key: name, name: dup ? '' : name, role: dup ? (role || name) : role, label: dup ? name : name + ', ' + role, portrait: A + c[1] + '.webp', tone: TONE(n.portrait_key || '') };
  }
  const person = (name, role, pic, tone) => ({ key: name, name, role, label: name + ', ' + role, portrait: A + pic + '.webp', tone: tone || 'people' });
  const FELIX = person('Феликс', 'личный гонец', 'p20/felix_courier');
  const LUCIUS = person('Луций', 'стража ворот', 'lucius', 'army');
  const NEXT = { label: 'Далее', hint: [], money: 0 };
  function side(ch, label) {
    const hint = ch.effects.filter(e => e.type === 'stat' && e.delta).map(e => ({ id: e.key, size: Math.abs(e.delta) >= 10 ? 2 : 1, dir: e.delta > 0 ? 1 : -1 }));
    const m = moneyChange(ch);
    return { label: label || ch.label, hint, money: m > 0 ? 1 : m < 0 ? -1 : 0 };
  }
  const tap = (o) => Object.assign({ input: 'tap', left: NEXT, right: NEXT }, o);
  const fold = (o, label) => Object.assign(tap(o), { left: { label, hint: [], money: 0 }, right: { label, hint: [], money: 0 } });
  // Переклички между историями: прежние решения слышны в новых сценах.
  function echo(n, text, F) {
    if (n.id === 'G04_B' && F.order_languages === 'multilingual_policy') return text + ' Объявим по-гречески и по-арамейски, как вы завели в претории?';
    if ((n.id === 'P11_A' || n.id === 'P11_B' || n.id === 'P11_C') && F.statue_rivals === 'public_works') return text + ' Семьи, что строят колодцы вместо статуй, обещали прислать камень.';
    if (n.id === 'P07_A' && F.play === 'staff_performance') return 'Помните комедию про чиновника, который берёт деньги за воздух? Я после неё кое-что проверил. ' + text;
    if (n.id === 'G02_C' && F.mission_m_seals === 'ok') return text + ' Фабий просил показать ему этот оттиск: такую же зарубку он видел на складском приказе в прошлом месяце.';
    else if (n.id === 'G02_C' && F.nathan === 'safe') return text + ' Писец Нафан, которого вы не выдали Антипе, вызвался помочь сверить почерк.';
    return text;
  }
  // Что досье помнит о решении: человеческой фразой, а не подписью кнопки.
  const MEMORY = {
    P10_A: ['Вы потребовали с селения у Дора сбор сразу.', 'Вы простили селению у Дора сбор за этот год.'],
    P10_C: ['Вы не отдали землю селения Симону.', 'Вы позволили Симону забрать землю селения за долги.'],
    P10_G: ['Вы не дали селению отсрочки.', 'Вы позволили селению заплатить после жатвы.'],
    P01_A: ['Вы не отдали Деметрию все поставки зерна.', 'Вы отдали Деметрию все поставки зерна гарнизону.'],
    P03_A: ['Вы не отдали красильщику участок у берега.', 'Вы отдали красильщику участок у берега.'],
    P04_A: ['Вы запретили комедию Филона.', 'Вы разрешили комедию Филона.'],
    P05_A: ['Вы не освободили работников от работы в субботу.', 'Вы освободили работников от работы в субботу.'],
    P06_A: ['Вы велели искать другую дорогу, роща Матфия уцелела.', 'Вы велели рубить рощу Матфия ради дороги.'],
    P06_B: ['Вы отказались заплатить Матфию за срубленные оливы.', 'Вы заплатили Матфию за его оливы.'],
    P08_A: ['Вы не назначили Луция начальником ворот по просьбе отца.', 'Вы назначили Луция начальником ворот по просьбе отца.'],
    P08_C: ['Вы не взяли Луция в стражу.', 'Вы приняли Луция простым стражником.'],
    P09_A: ['Вы не дали серебра на новую статую Тиберия.', 'Вы доплатили за новую статую Тиберия.'],
    P11_A: ['Вы не дали серебра на воду для южного квартала.', 'Вы дали серебро на воду для южного квартала.'],
    P11_C: ['Вы не позволили Тимону продавать воду.', 'Вы позволили Тимону продавать воду за плату.'],
    P12_A: ['Вы не выдали писца Нафана людям Антипы.', 'Вы согласились выдать писца Нафана Антипе.'],
    P12_B: ['Вы выдали Нафана, не читая его записей.', 'Вы прочли записи Нафана.'],
    P13_A: ['Вы отказались от перстня Зенона.', 'Вы приняли золотой перстень Зенона.'],
    P13_D: ['Вы оставили перстень Зенона себе.', 'Вы вернули перстень Зенону при свидетелях.'],
    P15_A: ['Вы оставили купцам их ослов.', 'Вы велели забрать ослов за долги.'],
    G01_A: ['Вы не выпустили повитуху Рахиль ночью.', 'Вы выпустили повитуху Рахиль к роженице.'],
    G03_A: ['Вы задержали Клеона у ворот.', 'Вы выпустили Клеона из города.'],
    G03_C: ['Вы передали дело Клеона старшему.', 'Вы оставили Клеона под защитой стражи.'],
    G04_A: ['Похоронная процессия ждала в общей очереди.', 'Вы пропустили похоронную процессию первой.'],
    G05_A: ['Вы не остановили проход ради гуся Марты.', 'Вы остановили проход, чтобы спасти гуся Марты.'] };
  const REPLY = {
    wife: { letter: 'Я расспрошу лекарей и купцов, которые ходят в Рим. Ты только пиши мне правду о том, как она себя чувствует. Даже если тебе страшно писать.', answer: 'Спасибо, что позволил мне не притворяться храброй. Сегодня я впервые за долгое время хорошо спала.' },
    daughter: { letter: 'Ливия, я помню. Ты просила привезти тебе раковину, в которой слышно море. Я уже нашёл одну. Она лежит на моём столе.', answer: 'Ливия просила прочитать твоё письмо ещё раз. Потом ещё раз. Теперь она уверена, что в Кесарии море помещается в ладони.' } };
  // кадр симулятора → экран
  function screenOf(f, st) {
    const F = (f.live && f.live.flags) || {};
    if (f.kind === 'intro') return tap({ kind: 'doc', id: 'intro', who: SEVERUS, lines: [{ by: null, text: f.text }, { by: null, text: 'Три месяца службы. Город ждёт ваших решений. Дома ждут вас.' }], first: true });
    if (f.kind === 'service') return tap({ kind: 'doc', id: 'service' + f.screen, tone: 'wait', title: 'Дежурство', lines: [{ by: null, text: f.text }] });
    if (f.kind === 'missed') return tap({ kind: 'home', id: 'missed' + f.month, home: f.month, lines: f.lines.map((t, i) => ({ by: i ? null : 'Из письма жены', text: t })) });
    if (f.kind === 'demotion' && f.type === 'transfer') return tap({ kind: 'letter', id: 'demotion', hand: 'boss', who: PILATE.who, from: 'Письмо префекта', lines: [f.text].concat(f.lucius ? ['Луций остаётся начальником другого участка ворот.'] : [], handed(f)) });
    if (f.kind === 'demotion') return tap({ kind: 'doc', id: 'demotion', tone: 'fall', title: 'Приказ префекта', caseTitle: 'Назначение', lines: [{ by: null, text: f.text }].concat(f.lucius ? [{ by: null, text: 'Луций остаётся начальником другого участка ворот.' }] : [], handed(f).map(t => ({ by: null, text: t }))) });
    if (f.kind === 'order') { const m = MTEXT[f.mission]; return { kind: 'order', input: 'order', id: f.mission, title: m.title, stars: m.stars, slots: 1, noDefer: true, text: m.text, mission: f.mission }; }
    if (f.kind === 'report') { const m = MTEXT[f.mission], say = f.ok ? m.ok : m.fail;
      return tap({ kind: 'doc', id: 'report_' + f.mission, tone: 'report', result: f.ok ? 'full' : 'fail', team: [f.agent],
        lines: [{ by: f.agent, text: say[0] }].concat((f.helper || []).filter(h => m.helpers && m.helpers[h]).map(h => ({ by: null, text: m.helpers[h] })), [{ by: null, text: say[1] }, { by: null, text: f.agent + (f.ok ? (f.rankChanged ? ' повышен в звании.' : ' получил награду.') : (f.rankChanged ? ' понижен в звании.' : ' получил взыскание.')) }]) }); }
    if (f.kind === 'card') {
      const n = f.node;
      if (isLetter(n)) return letterScreen(f, st);
      if (same(n)) return tap({ kind: 'doc', id: n.id, who: who(n), lines: [{ by: null, text: dot(f.text) }], left: { label: n.choices[0].label, hint: [], money: 0 }, right: { label: n.choices[1].label, hint: [], money: 0 } });
      return { kind: 'card', input: 'swipe', id: n.id, cont: false, who: who(n), text: dot(echo(n, f.text, F)), ask: null, quote: null, left: side(n.choices[0], n.labels && n.labels[0]), right: side(n.choices[1], n.labels && n.labels[1]), tone: null, prop: null };
    }
    if (f.kind === 'ledger') {
      const req = f.remittances.filter(r => r.required), opt = f.remittances.filter(r => !r.required);
      return { kind: 'ledger', input: 'ledger', id: 'ledger' + f.month, home: f.month, family: true, start: f.openingWallet, salary: f.salary,
        shiftMoney: f.moneyEntries.map(m => ({ label: m.label, amount: m.delta })), short: 0,
        rent: req.length ? { label: 'Семье на жильё и хлеб', due: req.reduce((a, r) => a + r.amount, 0), paid: 0, debt: 0 } : null,
        items: opt.map(r => { const prev = (f.live && f.live.flags['short_' + r.key]) || 0; return { id: r.key, label: r.label, amount: r.amount, min: r.amount - (r.saving || 0), prev, missed: r.missed[Math.min(prev, r.missed.length - 1)] }; }), budget: f.extraBudget, purse: f.wallet,
        rome: f.romeKnown ? { label: campaign.rome.label, target: campaign.rome.target, left: Math.max(0, campaign.months.count - f.month) } : null };
    }
    if (f.kind === 'final') return { kind: 'finale', input: 'finale', id: 'final', title: 'Конец первой части', lines: ['Заместитель Пилата',
      'У Иоанна есть рассказ об отце, который пришёл к Иисусу просить за своего умирающего сына.',
      'О слуге сотника рассказывают Матфей (8:5–13) и Лука (7:1–10). Пилат и Иисус встретятся в главах 18 и 19 Евангелия от Иоанна.'],
      deck: { tag: 'Ч. II', plate: 'Часть II — в полной версии' }, ending: 'gate',
      gestures: { left: { label: 'Заново', action: 'restart' }, right: { label: 'Прочитать историю отца · Ин 4:46–54', action: 'read', ref: 'JHN.4.46' }, alt: { label: 'Пилат и Иисус · Ин 18:28–19:22', action: 'read', ref: 'JHN.18.28' }, tap: { label: 'Досье', action: 'open_case' } } };
    return tap({ kind: 'doc', id: f.kind, lines: [] });
  }
  function letterLines(f, st) {
    const n = f.node, pre = n.id === 'F03' && st && st.reply ? [REPLY[st.reply].answer] : [];
    return pre.concat([dot(f.text)]);
  }
  function letterScreen(f, st) {
    const lines = letterLines(f, st);
    // Последнее письмо — кульминация: оно приходит, когда вещи уже собраны.
    if (f.node.id === 'F05' && st && st.notes && st.notes.finale) return fold({ kind: 'letter', id: 'F05', hand: 'family', from: 'Письмо от жены', lines: ['Вы уже собрали вещи, когда у ворот остановился последний гонец.'].concat(lines) }, 'Сложить письмо');
    return tap({ kind: 'letter', id: f.node.id, hand: 'family', from: 'Письмо от жены', lines });
  }
  function handed(f) {
    const h = f.handed || []; if (!h.length) return [];
    return ['Незаконченные дела переходят вашему преемнику: ' + h.slice(0, 2).map(t => '«' + t + '»').join(', ') + (h.length > 2 ? ' и ещё ' + (h.length - 2) + '.' : '.')];
  }
  const coins = n => { const a = Math.abs(n) % 100, b = a % 10; return n + ' ' + (a >= 11 && a <= 14 ? 'динариев' : b === 1 ? 'динарий' : b >= 2 && b <= 4 ? 'динария' : 'динариев'); };
  // ---------- слой поверх симулятора (шкалы и деньги не трогает): предупреждения, вступление, ответ домой, финал ----------
  const AGENT_INFO = {
    priscus: { head: 'ag_priscus_head', skill: 'знает гавань', facts: ['Знает гавань. Помнит всех контрабандистов по именам.', 'Ходит медленно, но не ошибается.'] },
    fabius: { head: 'ag_fabius_head', skill: 'читает печати', facts: ['Разбирается в печатях: был писцом в канцелярии.', 'Боится моря.'] },
    parvus: { head: 'ag_parvus_head', skill: 'водит обозы', facts: ['Силач, сопровождал обозы вспомогательной когорты.', 'Ест за двоих, молчит за троих.'] },
    flaccus: { head: 'ag_felix_head', skill: 'знает дорогу на Дор', facts: ['Новичок, рвётся отличиться.', 'Вырос у дороги на Дор и знает там каждый брод.'] } };
  // Бенефициарий — солдат, которого начальник взял к себе для особых поручений.
  const MTEXT = {
    m_harbour: { title: 'Пурпур в гавани', stars: 1, text: 'Днём купцы показывают сборщикам пустые трюмы. А ночью от причалов уходят повозки с дорогим пурпуром. Нужен человек, который знает гавань. Кого пошлёте?',
      ok: ['Днём они клялись, что трюмы пусты. Ночью мы застали их за разгрузкой. Вот имена обоих кормчих.', 'Пошлину с пурпура взыскали. Казна пополнилась.'],
      fail: ['Всю ночь я просидел у западного причала. На рассвете узнал, что корабль разгрузили у восточного.', 'Кормчие ушли в море. В гавани смеются над стражей.'] },
    m_road: { title: 'Повозки на дороге к Дору', stars: 2, text: 'Из Кесарии вышли десять повозок с зерном. До Дора добрались восемь. Завтра выходит новый обоз. Нужен тот, кто знает эту дорогу или умеет водить обозы. Кого отправить?',
      ok: ['Возницы сбывали мешки у брода, а потом жаловались на разбойников. Больше не будут.', 'Зерно у Дора теперь доходит целиком. На дорогах спокойнее.'],
      fail: ['Обоз ограбили у брода. Сам я цел, а мешков нет.', 'В селениях у Дора ворчат: зерно опять не дошло.'],
      helpers: { dor: 'Сын Елиазара из селения у Дора сам вызвался показать нам, где прячут мешки. Он помнит, кто оставил им семенное зерно.',
        donkey: 'Тобия, тот самый хозяин осла, которому вы позволили платить частями, дал обозу своих ослов. Сказал, что долг платежом красен.' } },
    m_seals: { title: 'Две одинаковые печати', stars: 2, text: 'Со склада принесли два приказа на выдачу зерна. Подписи разные, а печати одинаковы до последней царапины. Кто из ваших людей разберётся в печатях?',
      ok: ['Одну печать вырезали с другой, господин. Вот здесь, у края, резчик ошибся. Я знаю, чья это рука.', 'Префекту доложили, что подделку раскрыли ваши люди.'],
      fail: ['Печати одинаковые, господин, хоть убейте. Я не вижу разницы.', 'Зерно по поддельному приказу уже вывезли. Казна в убытке.'] } };
  const WARN = {
    pilate: ['Префект перестал звать вас к столу. Говорят, он уже ищет другого заместителя.', 'Префект поручает вам всё больше. В претории шепчутся, что вы метите на его место.'],
    treasury: ['Казначей показывает пустые сундуки. Гарнизону нечем платить к новолунию.', 'Сундуки ломятся, а город нищает. Из Рима могут спросить, откуда столько.'],
    order: ['На рынке драки, у ворот толпа. Стража не успевает.', 'Солдаты на каждом углу. Город молчит, но смотрит исподлобья.'],
    communities: ['Народ недоволен. На рынке, в синагоге и у языческих храмов ваше имя произносят со злостью.', 'Общины несут вам дары наперебой. Префект спрашивает, чей вы человек.'] };
  const WARN_GATE = {
    pilate: ['Префект требует ежедневных донесений от вашей стражи. Похоже, он больше не доверяет вашим словам.', 'Префект хвалит ваши ворота при всех. Его советники смотрят на вас настороженно.'],
    treasury: ['Казначей урезал довольствие страже ворот. Говорит, взять больше негде.', 'Пошлины у ворот текут рекой. Купцы жалуются, что с них дерут втридорога.'],
    order: ['У ворот давка и драки. Стражники не успевают досматривать повозки.', 'Ваши стражники досматривают каждого. Очередь тянется до рынка, люди ропщут.'],
    communities: ['У ворот на вас смотрят исподлобья. Старейшины больше не здороваются.', 'Старейшины хвалят вас при каждом случае. Префект спрашивает, чей вы человек.'] };
  const SEVERUS_M2 = 'В первый месяц к вам приходили с просьбами. Теперь приходят с подарками. Они уже знают, чего вы стоите. Или думают, что знают.';
  const ORDER2 = 'Префект в гневе: «Я поставил его у ворот, а он и там всё портит». В претории о вас больше не вспоминают добрым словом.';
  const WARN_SEVERUS = [{ by: null, text: 'Купцы понесут вам подарки, старейшины — жалобы, а Пилат потребует порядка.' },
    { by: null, text: 'Если город начнёт хвалить вас больше, чем его, я бы насторожился.' },
    { by: null, text: 'Держите шкалы наверху подальше от краёв.' }];
  const GOAL = 'Проживите три месяца на службе у Пилата. Пока от вашего слова зависит судьба других людей, найдите способ помочь собственной дочери.';
  // Пилат сам напоминает о себе в начале второго месяца — голос зависит от его доверия.
  function pilateNote(v) {
    return v >= 70 ? 'Вы служите усердно, и мне об этом докладывают. Но помните: в Кесарии один голос, и он мой.'
      : v <= 30 ? 'Мне доносят о вашей службе. Я жду от вас порядка, а не жалоб. Не заставляйте меня искать другого.'
      : 'Кесария спокойна, и я этим доволен. Продолжайте. И помните: из Рима смотрят на нас обоих.';
  }
  const doc = o => tap(Object.assign({ kind: 'doc' }, o));
  function layerInit(st) { st.extra = []; st.warned = {}; st.decisions = 0; st.post2 = false; st.notes = {}; st.letters = {}; st.reply = null; st.ledgers = 0; st.ringSold = false; st.demoKey = null; }
  // Финал: последние вести, письмо Пилата, (перстень), дом, последнее письмо жены, конец части.
  const CARGO = {
    left: 'Приказы на складе повторяются. Вы позволили гонцу уйти, прежде чем мы успели разобраться.',
    unchecked: 'Я поручил вам разобраться с грузами. Вы так и не выяснили, чья печать открывает мои склады.',
    delayed: 'Поддельные приказы вы нашли. Но почему человек с настоящим приказом так и не доставил зерно?',
    completed: 'Два поддельных приказа переданы мне. Настоящий груз доставлен. Теперь я знаю, с чего начать поиски виновных.' };
  function pilateLetter(F, post2) {
    const key = F.sextus_task || F.sextus_case, found = F.sextus_task === 'delayed' || F.sextus_task === 'completed';
    let cargo = CARGO[key] || 'Кто снимал печати со складских приказов, так и не ясно.';
    if (found && F.mission_m_seals === 'ok') cargo += ' Ваш Фабий узнал руку резчика. Его уже ищут.';
    if (post2) return 'Ваш отчёт я прочёл. ' + (found ? 'Поддельные распоряжения вы отыскали. Это я учту. Но службой у ворот я недоволен.' : cargo) + ' Я доверил вам ворота, потому что вы удержали город. Последние донесения заставили меня усомниться в своём решении. На этом ваша служба окончена.';
    return 'Ваш отчёт я прочёл. ' + cargo + ' Кесария прожила эти месяцы спокойнее, чем я ожидал. Можете ехать домой.';
  }
  const times = n => n === 1 ? 'один месяц' : n === 2 ? 'два месяца' : 'три месяца';
  function homeScreen(st) {
    const L = st.finL, F = L.flags, target = campaign.rome.target, money = L.wallet + (st.ringSold ? campaign.ring_value : 0);
    const home = money >= target
      ? ['Вы пересчитали серебро ещё раз. ' + coins(money) + '.', 'На дорогу, жильё и лекаря в Риме хватит. Поможет ли он Ливии, вы по-прежнему не знаете.']
      : ['В кошельке ' + coins(money) + '. До поездки в Рим не хватает ещё ' + (target - money) + '.', 'Три месяца вы находили серебро для чужих дорог, зерна и воды. Остаётся накопить на дорогу для своей дочери.'];
    const ps = F.short_physician || 0, fs = F.short_fuel || 0;
    const care = ps ? (ps === 1 ? 'Один месяц' : ps === 2 ? 'Два месяца' : 'Три месяца') + ' вы посылали лекарю меньше, чем он просил. Он приходил реже.' : 'Лекарю за все визиты заплачено сполна. Жена знает, чего вам это стоило.';
    const warm = fs ? 'Дома ' + times(fs) + ' топили одну комнату, и Ливия спала рядом с матерью.' : null;
    const extra = [];
    if (st.ringSold) extra.push('Перстень Зенона остался у ювелира в Кесарии.');
    if (st.reply === 'daughter') extra.push('Раковина для Ливии лежит в дорожной сумке.');
    if (st.reply === 'wife') extra.push('Последнее письмо жены вы положили поверх остальных. Теперь она пишет вам, как проходит каждый день, даже когда день тяжёлый.');
    return tap({ kind: 'home', id: 'fin_home', home: 3, final: true, lines: home.concat([care], warm ? [warm] : [], extra).map(t => ({ by: null, text: t })) });
  }
  function queueFinale(st, f) {
    const L = f.live, F = L.flags, target = campaign.rome.target;
    st.finL = L;
    const news = consequences(F, st.seed);
    st.news = news;
    st.extra.push(doc({ id: 'fin_news', who: SEVERUS, lines: [{ by: null, text: 'Сегодня вас сменят. Я собрал последние вести о людях, которых вы принимали. Думал, вы захотите узнать.' }].concat(news.map(x => ({ by: x[0], text: x[1] }))) }));
    if (F.transferred) st.extra.push(tap({ kind: 'letter', id: 'fin_pilate', hand: 'boss', who: PILATE.who, from: 'Письмо префекта', lines: [pilateLetter(F, st.post2)] }));
    else st.extra.push(doc({ id: 'fin_pilate', who: SEVERUS, lines: [{ by: null, text: 'Приказ префекта о вашем отстранении остаётся в силе. Сегодня кончается и служба у ворот. Завтра можете отправляться домой.' }].concat(F.lucius_post === 'watch_leader' ? [{ by: null, text: 'Луций просил передать: он запомнит, кто дал ему начать с простой службы.' }] : []) }));
    // Перстень — не серебро: продать его или нет, решает сам игрок, когда денег на Рим не хватает.
    if (F.malch_ring === true && L.wallet < target) st.extra.push({ kind: 'card', input: 'swipe', id: 'ring_sale', cont: false, who: person('Ювелир', 'рынок Кесарии', 'narod'),
      text: 'За этого орла дам двадцать динариев. Хорошая работа. Кажется, я даже знаю, кто его делал.' + (L.wallet + campaign.ring_value >= target ? ' С ними вам хватит на дорогу.' : ''), ask: null, quote: null,
      left: { label: 'Оставить перстень', hint: [], money: 0 }, right: { label: 'Продать за ' + campaign.ring_value, hint: [], money: 1 }, tone: null, prop: null });
    st.extra.push(homeScreen(st));
  }
  function queueExtras(st) {
    const f = st.frame, L = f.live; if (!L) return;
    // Финал собирается перед последним письмом жены (или перед итогом, если письма нет).
    if ((f.kind === 'final' || (f.kind === 'card' && f.node.id === 'F05' && f.month === campaign.months.count && st.ledgers >= campaign.months.count)) && !st.notes.finale) { st.notes.finale = true; queueFinale(st, f); return; }
    if (f.kind === 'final') return;
    if (f.kind === 'demotion') { st.demoKey = f.key; for (const s of [0, 1]) st.warned[f.key + s + 'gate_chief'] = true; }
    // Предупреждения не опережают приказ о переводе.
    if (f.kind !== 'demotion') for (const k of SC) {
      const v = L.stats[k], side = v <= 10 ? 0 : v >= 90 ? 1 : -1, key = k + side + L.role;
      if (side < 0 || st.warned[key]) continue;
      st.warned[key] = true;
      st.extra.push(doc({ id: 'warn_' + key, tone: 'bell', scale: k, lines: [{ by: null, text: (L.role === 'gate_chief' ? WARN_GATE : WARN)[k][side] }] }));
    }
    // У ворот второй раз не понижают: за новый край — только гнев префекта.
    const prev = st.prev || L;
    if (L.role === 'gate_chief' && f.kind !== 'demotion' && !st.post2 && prev.role === 'gate_chief' && SC.some(k => (L.stats[k] <= 0 || L.stats[k] >= 100) && prev.stats[k] > 0 && prev.stats[k] < 100)) {
      st.post2 = true;
      st.extra.push(doc({ id: 'demotion2', tone: 'fall', title: 'Гнев префекта', caseTitle: 'Ворота', lines: [{ by: null, text: ORDER2 }] }));
    }
    // Луций встречает героя уже у ворот: после приказа и ведомости, перед первой воротной историей.
    if (f.kind === 'card' && /^G/.test(f.node.id) && !st.notes.lucius) {
      st.notes.lucius = true;
      const lp = L.flags.lucius_post;
      const say = lp === 'watch_leader' ? 'Господин, ваша смена заступает с рассветом. Помните, я просил взять меня простым стражником? Тогда я даже не знал, как закрывают эти ворота. Теперь я научу вас.'
        : lp === 'guard' || lp === 'junior' ? 'Господин, теперь мы служим у одних ворот. Я всё ещё простой стражник, как вы решили. Покажу вам, где тут дует сильнее всего.' : null;
      if (say) st.extra.push(doc({ id: 'lucius_gate', who: LUCIUS, lines: [{ by: null, text: say }] }));
    }
    if (f.kind === 'card' && f.node.id === 'G02_A' && L.flags.transferred && !st.notes.cargo) {
      st.notes.cargo = true;
      st.extra.push(doc({ id: 'cargo', who: person('Децим', 'стражник ворот', 'ag_guard', 'army'), lines: [{ by: null, text: 'Со склада у ворот дважды выдали зерно по одному приказу. Сегодня явился третий гонец с такой же печатью. Он ждёт у ворот. Вы ведь искали, куда пропадают казённые грузы?' }] }));
    }
    if (f.kind === 'card' && /^G04/.test(f.node.id) && !st.notes.rumor) {
      st.notes.rumor = true;
      st.extra.push(doc({ id: 'rumor_gate', who: person('Децим', 'стражник ворот', 'ag_guard', 'army'), lines: [{ by: null, text: 'Паломники в очереди спорят о человеке из Галилеи по имени Иисус. Один говорит: лекарь. Другой: пророк. Третий машет рукой: мало ли кто сейчас ходит по дорогам и собирает народ.' }] }));
    }
    if (f.kind === 'card' && f.month === 2 && L.role === 'deputy_prefect' && !st.notes.pilate) {
      st.notes.pilate = true;
      st.extra.push(doc({ id: 'severus_m2', who: SEVERUS, lines: [{ by: null, text: SEVERUS_M2 }] }));
      st.extra.push(tap({ kind: 'letter', id: 'pilate_note', hand: 'boss', who: PILATE.who, from: 'Записка префекта', lines: [pilateNote(L.stats.pilate)] }));
    }
  }
  // Вопросы себе в конце: из своих решений, без оценок и без верного ответа.
  const QUESTIONS = {
    person: [
      ['nathan', 'extradited', 'Писца Нафана увели люди Антипы. Что вы взвешивали, когда решали о нём?'],
      ['nathan', 'safe', 'Нафана вы людям Антипы не отдали. Что в его истории показалось вам правдой?'],
      ['kleon', 'protected', 'Клеон ждал решения под защитой стражи. Что вам было бы труднее всего на месте того, кто это решает?'],
      ['kleon', 'allowed_out', 'Клеон ушёл из города к дяде. Как вы думаете, что ждёт его дальше?'],
      ['courier_forgiven', true, 'Феликс сам признался, что прочёл письмо, и вы его простили. Что для вас значит такое признание?'],
      ['courier_forgiven', false, 'Феликс сам признался, и вы передали дело старшему. Что для вас значит чужое письмо?'],
      ['lucius_post', 'watch_leader', 'Луций дорос до смены у ворот. Когда вы сами брались за дело, к которому не были готовы?']],
    city: [
      ['dor_tax', 'relief', 'Вы простили селению у Дора сбор. Давали ли вы кому-то отсрочку в своей жизни? Что из этого вышло?'],
      ['dor_land', 'ceded', 'Семьи у Дора пашут свою бывшую землю уже на Симона. Что они потеряли, кроме земли?'],
      ['water_source', 'private_paid', 'Воду в южном квартале продают за плату. Как это решение выглядит из окна того квартала?'],
      ['water_source', 'public_purchase', 'Город выкупил источник. Что в этом решении далось легко, а что нет?'],
      ['grove_road', 'approved', 'Дорога прошла через оливы Матфия. Есть ли у вас место, которое вы не отдали бы ни за какую пользу?'],
      ['grove_road', null, 'Роща Матфия уцелела, а повозки идут в обход. Что вы цените выше скорости?']]
  };
  function reflect(st) {
    const F = st.finL.flags, seed = st.seed, out = [];
    const pick = (list, k) => list.length ? list[(seed + k) % list.length] : null;
    const match = q => q[1] === null ? F[q[0]] && F[q[0]] !== 'approved' : F[q[0]] === q[1];
    const self = [];
    if (F.malch_ring === true) self.push(['ring', 'Перстень Зенона всё ещё у вас. Что он для вас: золото на дорогу или обязательство?']);
    else if (F.malch_case || F.malch_expects_favor || F.malch_ring === false) self.push(['noring', 'Перстень Зенона вы у себя не оставили. Что вы тогда взвешивали?']);
    if (st.reply === 'wife') self.push(['wife', 'Вы просили жену писать правду, даже когда страшно. Кому вы сами могли бы написать такие слова?']);
    if (st.reply === 'daughter') self.push(['daughter', 'Вы написали Ливии о раковине. Что из детства вы помните так же ясно?']);
    const p = pick(QUESTIONS.person.filter(match), 0), c = pick(QUESTIONS.city.filter(match), 1), own = pick(self, 2);
    for (const q of [p, c]) if (q) out.push({ id: q[0] + '_' + q[1], text: q[2] });
    if (out.length < 2 && own) out.push({ id: own[0], text: own[1] });
    out.splice(2);
    out.push({ id: 'f05', text: 'Жена спрашивает, где найти Человека, о котором услышала. Что бы вы ей ответили?' });
    return out;
  }
  // «Что здесь правда»: коротко, с источниками; спорное названо спорным.
  const TRUTH = {
    real: [
      ['Понтий Пилат управлял Иудеей около десяти лет при Тиберии. Его должность — префект: так написано на камне с его именем, найденном в Кесарии в 1961 году (камень теперь в Музее Израиля).', 'Иосиф Флавий, Иудейские древности 18.4.2; надпись из Кесарии. Тацит позже называет его прокуратором (Анналы 15.44).'],
      ['Кесарию на берегу моря построил Ирод Великий: гавань, храм в честь кесаря, театр. Здесь жил префект.', 'Иосиф Флавий, Иудейская война 1.21.5–8; Иудейские древности 15.9.6.'],
      ['Легиона в Иудее тогда не было: службу несли вспомогательные отряды, набранные большей частью из местных язычников — из Кесарии и Себастии.', 'Иосиф Флавий, Иудейские древности 19.9.2.'],
      ['Бенефициарий — солдат, которого начальник освобождал от обычной службы для особых поручений.', 'Римская военная должность, известна по надписям.'],
      ['Пилат внёс в Иерусалим знамёна с изображениями кесаря и отступил, когда народ пять дней и ночей не уходил от его дома; он же взял деньги храма на водопровод, и это вызвало волнения.', 'Иосиф Флавий, Иудейская война 2.9.2–4; Иудейские древности 18.3.1–2.'],
      ['Ирод Антипа правил Галилеей и Переей как тетрарх, отдельно от префекта.', 'Лк 3:1; Иосиф Флавий, Иудейские древности 18.'],
      ['Об исцелении слуги сотника из Капернаума пишут Матфей и Лука, о сыне царедворца — Иоанн.', 'Мф 8:5–13; Лк 7:1–10; Ин 4:46–54.']],
    made: [
      ['Должности «заместитель префекта» не было. Герой, его семья, все просители и их истории придуманы.', ''],
      ['Жалованье, цены, пошлины и стоимость дороги в Рим — условные числа для игры.', ''],
      ['Раб в Риме считался имуществом хозяина. Правила, по которым раб мог искать защиты от жестокости у статуи императора, известны только со II века. История Клеона упрощена.', 'Гай, Институции 1.52–53.'],
      ['Слухи и письма о Иисусе придуманы как голоса современников. Слов от Его лица в игре нет.', '']],
    note: 'Обложка и портреты — художественные образы, не реконструкция одежды и оружия.' };
  const scr = st => st.extra.length ? st.extra[0] : screenOf(st.frame, st);
  function accepts(scr, a) {
    if (scr.input === 'order') return !!a && a.t === 'send' && Array.isArray(a.team) && a.team.length === 1;
    if (!a || typeof a !== 'object') return false;
    if (scr.input === 'swipe') return a.t === 'swipe' && (a.side === 'left' || a.side === 'right');
    if (scr.input === 'tap') return a.t === 'tap' || a.t === 'swipe';
    if (scr.input === 'ledger') return a.t === 'ledger' && Array.isArray(a.checked);
    return false;
  }
  // действие игрока → ответ генератору play()
  function reply(f, scr, a) {
    if (f.kind === 'card') return scr.input === 'swipe' ? (a.side === 'right' ? 1 : 0) : 0;
    if (f.kind === 'ledger') return f.remittances.filter(r => !r.required && a.checked.includes(r.key)).map(r => r.key);
    if (f.kind === 'order') return a.team[0];
    return undefined;
  }
  function start(seed, opts) {
    const gen = play(seed >>> 0, opts || {}), st = { gen, seed: seed >>> 0, frame: null, done: false, met: new Map(), last: null, prev: null };
    layerInit(st);
    st.frame = gen.next().value;
    return st;
  }
  function step(st, a) {
    if (st.extra.length) {
      const x = st.extra[0]; if (!accepts(x, a)) return false;
      if (x.id === 'reply_home') {
        st.reply = a.side === 'right' ? 'daughter' : 'wife';
        st.extra.splice(1, 0, tap({ kind: 'letter', id: 'reply_letter', hand: 'father', from: 'Ваше письмо', lines: [REPLY[st.reply].letter] }));
      }
      if (x.id === 'ring_sale') {
        st.ringSold = a.side === 'right';
        const i = st.extra.findIndex(y => y.id === 'fin_home'); if (i > 0) st.extra[i] = homeScreen(st);
      }
      st.prev = st.frame.live; st.extra.shift(); return true;
    }
    const f = st.frame, scr = screenOf(f, st);
    if (f.kind === 'final' || !accepts(scr, a)) return false;
    if (f.kind === 'order') { const ag = f.live.agents[a.team[0]]; if (!ag || ag.busy) return false; }
    if (scr.input === 'swipe') st.decisions++;
    if (f.kind === 'card' && !isLetter(f.node)) { const w = who(f.node); if (w) { const m = st.met.get(w.key) || { who: w, first: f.month, times: 0, facts: [] }; m.times++;
      if (scr.input === 'swipe') m.facts.push('Месяц ' + f.month + '. ' + (MEMORY[f.node.id] ? MEMORY[f.node.id][a.side === 'right' ? 1 : 0] : '«' + (STORY[f.node.story_id] || '') + '»: вы ответили «' + (a.side === 'right' ? scr.right.label : scr.left.label) + '».'));
      st.met.set(w.key, m); } }
    if (f.kind === 'card' && isLetter(f.node)) st.letters[f.node.id] = letterLines(f, st).join(' ');
    if (f.kind === 'ledger') st.ledgers++;
    st.prev = f.live;
    const r = st.gen.next(reply(f, scr, a));
    st.frame = r.done ? Object.assign({}, f, { kind: 'final', wallet: r.value.wallet, target: campaign.rome.target }) : r.value;
    if (f.kind === 'intro') st.extra.push(doc({ id: 'intro2', who: SEVERUS, lines: WARN_SEVERUS, first: true }));
    if (f.kind === 'card' && f.node.id === 'F01') st.extra.push(doc({ id: 'goal', tone: 'name', title: 'Ваша цель', caseTitle: 'Три месяца', lines: [{ by: null, text: GOAL }] }));
    if (f.kind === 'card' && f.node.id === 'F02') st.extra.push({ kind: 'card', input: 'swipe', id: 'reply_home', cont: false, who: FELIX, text: 'Я выезжаю на рассвете. Ваша жена просила привезти хоть несколько слов от вас. А девочка велела спросить, помните ли вы, что обещали ей у ворот.', ask: null, quote: null,
      left: { label: 'Написать жене', hint: [], money: 0 }, right: { label: 'Написать Ливии', hint: [], money: 0 }, tone: null, prop: null });
    queueExtras(st);
    return true;
  }
  function replay(log) {
    log = log || [];
    // журнал прежних версий сценария — начать заново: старые ответы легли бы на другие карточки
    if (log.length && (log[0].t !== 'seed' || log[0].v !== VERSION)) log = [];
    const head = log[0] && log[0].t === 'seed' ? log[0] : { t: 'seed', seed: 1, v: VERSION };
    const st = start(head.seed, { replay: !!head.replay }), kept = log[0] && log[0].t === 'seed' ? [head] : [];
    for (const a of log.slice(kept.length)) if (step(st, a)) kept.push(a);
    return { st, screen: scr(st), log: kept };
  }
  // Несколько последних разборов: ход на обе стороны можно посчитать заранее, пока игрок думает.
  const memo = new Map();
  function current(log) {
    const k = JSON.stringify(log || []); let r = memo.get(k);
    if (!r) { r = replay(log); memo.set(k, r); if (memo.size > 4) memo.delete(memo.keys().next().value); }
    return r;
  }
  // Портреты следующих экранов: интерфейс декодирует их до того, как они понадобятся.
  function peek(ch) {
    const log = getLog(ch); if (!log.length || log[0].t !== 'seed' || log[0].v !== VERSION) return [];
    const r = current(log), acts = r.screen.input === 'swipe' ? [{ t: 'swipe', side: 'left' }, { t: 'swipe', side: 'right' }] : r.screen.input === 'tap' ? [{ t: 'tap' }] : [];
    return acts.map(a => { const x = current(r.log.concat([a])).screen; return x.who && x.who.portrait; }).filter(Boolean);
  }

  function view(r, chapterId) {
    const { st } = r, f = st.frame, L = f.live, prev = st.prev || L, post = POST[L.role] || POST.deputy_prefect;
    let screen = r.screen;
    if (screen.kind === 'finale' && st.finL) {
      const F = st.finL.flags, target = campaign.rome.target, money = st.finL.wallet + (st.ringSold ? campaign.ring_value : 0);
      screen = Object.assign({}, screen, { news: st.news || [], reflect: reflect(st),
        home: money >= target ? 'На дорогу Ливии в Рим собрано ' + money + ' из ' + coins(target) + '. Корабль из Кесарии уходит весной.' : 'На дорогу Ливии в Рим отложено ' + money + ' из ' + coins(target) + '.' });
    }
    const limit = f.month < campaign.months.gates_at ? campaign.months.deputy_screens[f.month - 1] : 0;
    const scales = SC.map(k => ({ id: k, label: LABEL[k] || k, value: L.stats[k], edge: L.stats[k] <= 0 || L.stats[k] >= 100 }));
    const finished = screen.kind === 'finale';
    const legacy = screen.kind === 'card' ? { id: screen.id, question: screen.text, person: null }
      : { id: screen.kind, question: ((screen.lines || [])[0] || {}).text || (screen.lines || [])[0] || screen.title || 'Итог месяца', person: null };
    const LET = { F01: 'Ливия у окна', F02: 'Другой лекарь', F03: 'Дорога в Рим', F04: 'Новое назначение', F05: 'Может быть, нам поискать Его?' };
    const got = Object.keys(st.letters);
    const keep = (got.length ? [{ id: 'letters', kind: 'scroll', icon: 'letters', title: 'Письма из дома · ' + got.length, lines: got.map(k => '«' + LET[k] + '». ' + st.letters[k]) }] : [])
      .concat(st.reply === 'daughter' ? [{ id: 'shell', kind: 'scroll', icon: 'shell', title: 'Раковина для Ливии', lines: ['Если приложить к уху, слышно море. Ливия просила привезти такую.'] }] : [])
      .concat(L.flags.malch_ring === true && !st.ringSold ? [{ id: 'ring', kind: 'scroll', icon: 'ring', title: 'Перстень Зенона', lines: ['Золотой перстень с орлом. Подарок ювелира Зенона. «Только знак уважения, не более».', 'Ювелиры оценили бы его в ' + campaign.ring_value + ' динариев. Это не серебро в кошельке: перстень ещё нужно продать.'] }] : []);
    // Сколько жалований ещё впереди: по числу уже закрытых ведомостей.
    const pays = Math.max(0, campaign.months.count - st.ledgers), nw = ['', 'одно жалованье', 'два жалованья', 'три жалованья'];
    const ps = L.flags.short_physician || 0, fs = L.flags.short_fuel || 0;
    const careLine = st.ledgers ? (ps ? 'Лекарю вы ' + (ps === 1 ? 'один раз' : ps + ' раза') + ' посылали меньше.' : 'Лекаря вы оплачивали полностью.') + (fs ? ' На дровах сэкономили ' + (fs === 1 ? 'один раз' : fs + ' раза') + '.' : '') : null;
    const rome = L.flags.family_rome_plan_known ? [{ id: 'rome', kind: 'scroll', icon: 'ship', title: 'Дорога Ливии в Рим', lines: ['Дорога морем, жильё и помощь лекаря обойдутся семье в ' + campaign.rome.target + ' динариев.',
      pays ? 'Сейчас отложено ' + L.wallet + '. До конца службы осталось ' + nw[pays] + '. Всё, что остаётся после пересылок семье, копится на дорогу.' : 'Все три жалованья получены. На дорогу собрано ' + coins(L.wallet) + '.'].concat(careLine ? [careLine] : []) }] : [];
    // Шансы агента по той же формуле, что в симуляторе: сила + умение + помощники + бросок 0..2 ≥ сложность.
    const mission = f.kind === 'order' ? campaign.missions.find(m => m.id === f.mission) : null;
    const odds = a => { if (!mission) return null; const c = campaign.agents[a.index];
      const bonus = (mission.fit[c.skill] || 0) + (mission.helpers || []).filter(h => h.values.includes(L.flags[h.flag])).reduce((x, h) => x + h.bonus, 0);
      const k = [0, 1, 2].filter(r => a.pts + bonus + r >= mission.need).length;
      return { chance: k / 3, label: ['Не справится один', 'Рискованно', 'Хорошие шансы', 'Подходящий человек'][k] }; };
    return {
      title: 'Заместитель Пилата', chapterId, v: 20, command: 'choose', act: 'act',
      scales, items: [legacy], index: 0, finished, screen,
      hud: { name: post.label, post: post.key, postLabel: 'Кесария · месяц ' + f.month, purse: L.wallet, scales, shift: f.month,
        turn: Math.min(limit, L.monthCards + 1), turns: limit, rule: '', orders: null },
      table: { desk: post.desk, drawing: null, prop: null },
      agents: L.agents.map(a => { const c = campaign.agents[a.index], i = AGENT_INFO[c.key], rank = campaign.agent_ranks[a.rank];
        return { index: a.index, key: c.key, name: c.name, skill: i.skill, odds: odds(a), portrait: A + i.head + '.webp', full: A + i.head + '.webp', free: !a.busy, dismissed: false, onMission: !!a.busy,
          facts: [rank[0].toUpperCase() + rank.slice(1) + ' · сила ' + a.pts + ' · ' + i.skill].concat(i.facts) }; }),
      arrows: st.decisions < 10, hintLabels: st.decisions < 6,
      desk: [{ id: 'purse', kind: 'purse', title: 'Кошель', amount: L.wallet, entries: L.money.map(m => ({ label: m.label, amount: m.delta })) }].concat(rome, keep),
      dossier: [PILATE].concat([...st.met.values()].map(m => ({ key: m.who.key, who: m.who, first: m.first, times: m.times, facts: m.facts.slice(-4) }))),
      case: [], scaleHelp: HELP, truth: TRUTH,
      delta: { scales: SC.map(k => ({ id: k, d: L.stats[k] - prev.stats[k] })), purse: L.wallet - prev.wallet },
      ending: finished ? 'gate' : null, turnsMade: r.log.length, log: r.log.length
    };
  }

  const getLog = ch => BSA.storage.get(id, ch, []);
  const setLog = (ch, l) => BSA.storage.set(id, ch, l);
  // Игра открыта сразу. Прочитать все 21 главу Иоанна — только рекомендация (её показывает экран игры).
  const unlocked = () => true;
  // Повторная партия (после первого финала) начинается иначе: постановочный ряд сохраняет только Елиазара.
  const seeded = log => log.length && log[0].t === 'seed' && log[0].v === VERSION ? log : [{ t: 'seed', seed: ((Date.now() ^ Math.floor(Math.random() * 4294967296)) >>> 0) || 1, v: VERSION, replay: !!BSA.storage.get(id, 'played', false) }];
  function push(ch, action) {
    const log = seeded(getLog(ch)), r = current(log);
    if (!accepts(r.screen, action) || r.screen.kind === 'finale') return false;
    const next = r.log.concat([action]);
    if (current(next).screen.kind === 'finale') BSA.storage.set(id, 'played', true);
    return setLog(ch, next);
  }
  function legacyAction(s, choice) {
    if (s.input === 'swipe') return { t: 'swipe', side: choice === 'yes' ? 'right' : 'left' };
    if (s.input === 'ledger') return { t: 'ledger', checked: s.items.map(i => i.id) };
    if (s.input === 'tap') return { t: 'tap' };
    if (s.input === 'order') return { t: 'send', team: [0] };
    return null;
  }
  const banner = { id: 'game', title: 'Заместитель Пилата', subtitle: 'Игра 16+: Кесария Приморская, служба при Пилате' };
  BSA.register({
    id, name: 'Заместитель Пилата', version: '8.0.0', kind: 'tool', levels: [3],
    requires: ['bsa.dossier'], optionalDependencies: [],
    activation: ['onPage:game'], permissions: ['storage', 'progress'],
    contributes: { 'home.banners': { lockedBanner: Object.assign({ cta: 'Включить', open: 'format:' + id }, banner) }, 'home.tiles': {}, pages: {} },
    extensionPoints: [], contentKinds: ['game'], ageRating: '16+', size: 'Средний', author: 'BSA', trust: 'Прототип', stub: false
  }, {
    'home.banners'() { return Object.assign({ cta: 'Играть', open }, banner); },
    'home.tiles'() { const { read, total } = BSA.progress.summary('JHN').chapters; return { id: 'game', title: banner.title, subtitle: banner.subtitle, icon: 'cards', progress: { value: read / total, label: read + '/' + total }, open }; },
    pages({ chapterId = 'JHN.18' }) { if (!unlocked(chapterId)) return; return { id: 'game', title: banner.title, icon: 'cards', kind: 'game', sections: [view(current(getLog(chapterId)), chapterId)] }; },
    commands: {
      act({ chapterId = 'JHN.18', action }) { if (!unlocked(chapterId)) return false; return push(chapterId, action); },
      restart({ chapterId = 'JHN.18' }) { return setLog(chapterId, []); },
      peek({ chapterId = 'JHN.18' }) { return unlocked(chapterId) ? peek(chapterId) : []; },
      choose({ chapterId = 'JHN.18', choice }) { if (!unlocked(chapterId) || !['yes', 'no'].includes(choice)) return false; const a = legacyAction(current(seeded(getLog(chapterId))).screen, choice); return !!a && push(chapterId, a); }
    }
  });
  if (typeof window !== 'undefined') window.BSA_GAME = { replay, campaign, play, screenOf, VERSION, session(seed, opts) { const st = start(seed == null ? 1 : seed, opts); return { st, get screen() { return scr(st); }, get extra() { return st.extra.length > 0; }, get frame() { return st.frame; }, act(a) { return step(st, a); } }; } };
})(window.BSA);
