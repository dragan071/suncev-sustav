// Radii and satellite distances in km, times in Earth days, angles in degrees.
// The two display sizes are used only in the overview, never for measurements.
export const sun = {
  id: 'sun', name: 'Sunce', type: 'star', radius: 695700, rotation: 25.38,
  size: 1.35, pole: [286.13, 63.87], tone: '#ffd08b',
  text: 'Svjetlost od Sunca do Zemlje putuje oko osam minuta i dvadeset sekundi. Sunčeva energija nastaje u jezgri spajanjem jezgara vodika u jezgre helija.'
}

// Planetary elements: a, e, i, mean longitude, longitude of perihelion, node
// at J2000.0 followed by their rates per Julian century. JPL Table 1.
export const planets = [
  {
    id: 'mercury', name: 'Merkur', radius: 2439.7, period: 87.969, rotation: 58.646,
    size: .226, distance: 2.8, pole: [281.01, 61.415], tone: '#c9c1b7',
    orbit: [.38709927,.20563593,7.00497902,252.2503235,77.45779628,48.33076593,
      .00000037,.00001906,-.00594749,149472.67411175,.16047689,-.12534081],
    text: 'Merkur je najmanji planet i obiđe Sunce za samo 88 dana. Između dvaju uzastopnih izlazaka Sunca na Merkuru prođu otprilike dvije Merkurove godine.'
  },
  {
    id: 'venus', name: 'Venera', radius: 6051.8, period: 224.701, rotation: -243.025,
    size: .38, distance: 4.18, pole: [272.76,67.16], tone: '#f5c082', air: [.99,.69,.34,.58],
    orbit: [.72333566,.00677672,3.39467605,181.9790995,131.60246718,76.67984255,
      .0000039,-.00004107,-.0007889,58517.81538729,.00268329,-.27769418],
    text: 'Venerina gusta atmosfera, bogata ugljikovim dioksidom, zadržava toliko topline da je Venera toplija od Merkura. Venera i Zemlja okreću se oko svojih osi u suprotnim smjerovima.'
  },
  {
    id: 'earth', name: 'Zemlja', radius: 6371, period: 365.256, rotation: .99726968,
    size: .456, distance: 5.67, pole: [0,90], tone: '#8cbcff', air: [.17,.56,1,1],
    orbit: [1.00000261,.01671123,-.00001531,100.46457166,102.93768193,0,
      .00000562,-.00004392,-.01294668,35999.37244981,.32327364,0],
    text: 'Oceani prekrivaju oko 71 % Zemljine površine. Zbog nagiba Zemljine osi od 23,4° kut pod kojim Sunčeve zrake padaju na svaku polutku mijenja se tijekom godine. Tako nastaju godišnja doba.'
  },
  {
    id: 'mars', name: 'Mars', radius: 3389.5, period: 686.98, rotation: 1.025957,
    size: .331, distance: 7.19, pole: [317.68,52.89], tone: '#ed9774', air: [1,.44,.22,.38],
    orbit: [1.52371034,.09339410,1.84969142,-4.55343205,-23.94362959,49.55953891,
      .00001847,.00007882,-.00813131,19140.30268499,.44441088,-.29257343],
    text: 'Željezni oksidi daju Marsu crvenkastu boju. Na njegovoj površini uzdiže se Olympus Mons, vulkan visok više od 20 kilometara.'
  },
  {
    id: 'jupiter', name: 'Jupiter', radius: 69911, period: 4332.59, rotation: .41354,
    size: 1.094, distance: 10.46, pole: [268.06,64.5], shape: [1.0226,.956,1.0226],
    tone: '#efc199', air: [.95,.73,.56,.32],
    orbit: [5.202887,.04838624,1.30439695,34.39644051,14.72847983,100.47390909,
      -.00011607,-.00013253,-.00183714,3034.74612775,.21252668,.20469106],
    text: 'Jupiterova masa veća je od dvostruke ukupne mase svih ostalih planeta. U njegovoj atmosferi već stoljećima bjesni oluja poznata kao Velika crvena pjega.'
  },
  {
    id: 'saturn', name: 'Saturn', radius: 58232, period: 10759.22, rotation: .444,
    size: .833, distance: 13.25, pole: [40.59,83.54], shape: [1.035,.934,1.035],
    tone: '#f2d3a2', air: [1,.86,.58,.32], ring: [1.25,2.39],
    orbit: [9.53667594,.05386179,2.48599187,49.95424423,92.59887831,113.66242448,
      -.00125060,-.00050991,.00193609,1222.49362201,-.41897216,-.28867794],
    text: 'Saturnovi prstenovi sastoje se od bezbroj komadića vodenog leda. Tamni razmak između prstenova A i B zove se Cassinijeva pukotina.'
  },
  {
    id: 'uranus', name: 'Uran', radius: 25362, period: 30688.5, rotation: .71833,
    size: .54, distance: 15.85, pole: [77.31,15.18], shape: [1.008,.984,1.008],
    tone: '#91e6eb', air: [.4,.92,1,.6], ring: [1.47,2.02],
    orbit: [19.18916464,.04725744,.77263783,313.23810451,170.9542763,74.01692503,
      -.00196176,-.00004397,-.00242939,428.48202785,.40805281,.04240589],
    text: 'Nagib Uranove osi vrtnje iznosi oko 98°. Zato na svakom polu nakon otprilike 42 godine Sunčeve svjetlosti slijedi jednako dugo razdoblje tame.'
  },
  {
    id: 'neptune', name: 'Neptun', radius: 24622, period: 60182, rotation: .67125,
    size: .515, distance: 18.22, pole: [299.36,43.46], shape: [1.006,.988,1.006],
    tone: '#779bff', air: [.24,.55,1,.69], ring: [1.71,2.56],
    orbit: [30.06992276,.00859048,1.77004347,-55.12002969,44.96476227,131.78422574,
      .00026291,.00005105,.00035372,218.45945325,-.32241464,-.00508664],
    text: 'Na Neptunu, najudaljenijem planetu Sunčeva sustava, vjetrovi mogu dosegnuti brzinu veću od 2000 kilometara na sat. Sunčeva svjetlost do Neptuna putuje oko četiri sata.'
  }
].map(body => ({...body, type: 'planet'}))

// Osculating elements: a, e, i, node, argument of perihelion, mean anomaly,
// orbital period. JPL SBDB / Horizons, JD 2461200.5.
export const dwarfs = [
  {
    id: 'ceres', name: 'Ceres', radius: 469.7, rotation: .37808, size: .13, distance: 8.6,
    pole: [291.42,66.76], shape: [1.03,.95,1.02], tone: '#c4bbb2',
    orbit: [2.7655526,.0796923,10.58803,80.24863,73.29421,274.41935,1679.8531],
    text: 'Ceres je najveće tijelo glavnog asteroidnog pojasa između Marsa i Jupitera. Svijetle mrlje u krateru Occator naslage su soli.'
  },
  {
    id: 'pluto', name: 'Pluton', radius: 1188.3, rotation: 6.38723, size: .207, distance: 20.7,
    pole: [132.99,-6.16], tone: '#e4cabc', air: [.45,.74,1,.38],
    orbit: [39.3386366,.24765175,17.17593,110.33629,113.07064,53.933994,90121.286],
    text: 'Ravnica Sputnik Planitia dio je Plutonova svijetlog područja u obliku srca. Ledenjaci na toj ravnici sastoje se uglavnom od smrznutog dušika.'
  },
  {
    id: 'haumea', name: 'Haumea', radius: 798, rotation: .16314, size: .166, distance: 23,
    shape: [1.455,.643,1.067], pole: [285.1,-10.6], ring: [2.82,2.92], tone: '#ded6ca', illustration: true,
    orbit: [43.06029,.194443,28.20847,121.78606,240.69055,223.21041,103208.117],
    text: 'Haumea se okrene oko svoje osi za manje od četiri sata. Brza vrtnja pridonosi njezinu izduženom obliku. Oko nje je otkriven i uzak prsten.'
  },
  {
    id: 'makemake', name: 'Makemake', radius: 715, rotation: .951, size: .153, distance: 25.1,
    pole: [0,66], tone: '#e4a88d', illustration: true,
    orbit: [45.57093,.158889,29.02786,79.29483,297.09227,169.938,112364.807],
    text: 'Makemake je jedno od najsjajnijih tijela Kuiperova pojasa. U svjetlosti koja se odbija od njegove površine otkriveni su tragovi smrznutog metana.'
  },
  {
    id: 'eris', name: 'Eris', radius: 1163, rotation: 15.786, size: .204, distance: 28.5,
    pole: [61,13], tone: '#e9dceb', illustration: true,
    orbit: [67.933947,.43823853,43.92583,36.00477,150.79492,211.77443,204516.663],
    text: 'Eris ima nešto manji promjer od Plutona, ali veću masu. Na najudaljenijoj točki svoje izdužene putanje Eris je od Sunca udaljena gotovo 98 puta više nego Zemlja.'
  }
].map(body => ({...body, period: body.orbit[6], type: 'dwarf'}))

// Satellite mean elements relative to the parent's equator (Moon: ecliptic).
// In the overview a moon's size and distance are fractions of the parent radius.
function moon(parent,id,name,radius,km,period,e,inc,node,peri,phase,size,distance,text,extra) {
  return {type:'moon', parent,id,name,radius,km,period,rotation: period,e,inc,node,peri,phase,
    size,distance,text,tone:'#d7d7de', ...extra}
}
export const moons = [
  moon('earth','moon','Mjesec',1737.4,384400,27.32166,.0554,5.16,125.08,318.15,135.27,.273,2.45,
    'Mjesecu za jedan okret oko vlastite osi treba jednako vremena kao i za jedan obilazak Zemlje. Zato je sa Zemlje uvijek vidljiva gotovo ista strana Mjeseca. Tamne ravnice na toj strani nastale su izljevima lave.'),
  moon('mars','phobos','Fobos',11.1,9375,.31891,.015,1.1,169.2,216.3,189.7,.118,1.85,
    'Fobos je veći od dvaju Marsovih mjeseca i obiđe Mars za manje od osam sati. Postupno se približava Marsu.',{shape:[1.21,.82,1.0]}),
  moon('mars','deimos','Deimos',6.2,23457,1.26244,.0003,1.8,54.3,0,205,.083,3.05,
    'Manji od dvaju Marsovih mjeseca prekriven je slojem sitnog kamenja i prašine koji ublažava obrise kratera.',{shape:[1.23,.84,.98]}),
  moon('jupiter','io','Io',1821.6,421800,1.769138,.004,.04,0,49.1,330.9,.091,1.71,
    'Na Jupiterovu mjesecu Io aktivne su stotine vulkana. Gravitacijsko djelovanje Jupitera i obližnjih mjeseca neprestano deformira njegovu unutrašnjost i tako stvara toplinu.',{tone:'#e8c870'}),
  moon('jupiter','europa','Europa',1560.8,671100,3.551181,.009,.47,184,45,345.4,.082,2.36,
    'Ispod ispucale ledene kore Europe vjerojatno se krije slani ocean. Crvenkaste pruge na površini prate pukotine u ledu.'),
  moon('jupiter','ganymede','Ganimed',2634.1,1070400,7.154553,.001,.2,58.5,198.3,324.8,.119,3.12,
    'Ganimed je najveći mjesec Sunčeva sustava i promjerom nadmašuje Merkur. Jedini je poznati mjesec s vlastitim globalnim magnetskim poljem.'),
  moon('jupiter','callisto','Kalisto',2410.3,1882700,16.689018,.007,.3,309.1,43.8,87.4,.11,4.04,
    'Gusta mreža udarnih kratera na Kalistu svjedoči o jednoj od najstarijih sačuvanih površina u Sunčevu sustavu.'),
  moon('saturn','mimas','Mimas',198.2,186000,.94242,.02,1.6,66.2,160.4,275.3,.046,2.72,
    'Krater Herschel zauzima gotovo trećinu promjera Mimasa. Udar koji ga je oblikovao umalo je razbio ovaj mali ledeni mjesec.'),
  moon('saturn','enceladus','Enkelad',252.1,238400,1.37022,.005,0,0,119.5,57,.057,3.08,
    'Kroz pukotine blizu južnog pola izbijaju mlazovi vodene pare i čestica leda. Potječu iz oceana skrivenog ispod ledene kore.'),
  moon('saturn','tethys','Tetija',531.1,295000,1.8878,.001,1.1,273,335.3,0,.067,3.5,
    'Ledenu Tetiju presijeca golema dolina Ithaca Chasma, čija duljina iznosi oko tri četvrtine opsega mjeseca.'),
  moon('saturn','dione','Diona',561.4,377700,2.73692,.002,.02,0,116,212,.07,3.94,
    'Svijetle pruge na Dioni zapravo su strme ledene litice koje su se otkrile pri pucanju kore.'),
  moon('saturn','rhea','Reja',763.8,527200,4.51821,.001,.3,133.7,44.3,31.5,.083,4.46,
    'Drugi najveći Saturnov mjesec sastoji se uglavnom od leda. Okružuje ga vrlo rijedak omotač kisika i ugljikova dioksida.'),
  moon('saturn','titan','Titan',2574.7,1221900,15.94542,.029,.3,78.6,78.3,11.7,.146,5.24,
    'Titan ima gustu atmosferu bogatu dušikom. Na njegovoj površini teku rijeke i prostiru se jezera tekućeg metana i etana.',{tone:'#ecad57',air:[1,.64,.23,.84]}),
  moon('saturn','iapetus','Japet',734.5,3561700,79.3215,.028,15.47,86.5,254.5,74.8,.08,6.27,
    'Jedna strana Japeta vrlo je tamna, dok je druga prekrivena svijetlim ledom. Duž dijela ekvatora proteže se neobičan planinski greben.'),
  moon('uranus','miranda','Miranda',235.8,129846,1.41348,.001,4.4,100.9,154.8,73,.069,2.48,
    'Na Mirandi se izmjenjuju duboki kanjoni, terase i neobična izbrazdana područja. Taj raznolik krajolik snimila je letjelica Voyager 2.'),
  moon('uranus','ariel','Ariel',578.9,190929,2.52038,.001,0,0,9.6,193.5,.09,3.12,
    'Ariel ima brojne rasjede i ravnice. Mali broj velikih kratera na ravnicama upućuje na to da se dio površine obnavljao.'),
  moon('uranus','umbriel','Umbriel',584.7,265986,4.14418,.004,.1,174.8,183.4,253,.091,3.77,
    'Umbriel je najtamniji od pet velikih Uranovih mjeseca. Blizu njegova ekvatora ističe se svijetli prsten u krateru Wunda.'),
  moon('uranus','titania','Titanija',788.9,436298,8.70587,.002,.1,29.5,184,68.1,.109,4.5,
    'Titanija je najveći Uranov mjesec. Dugački rasjedi upućuju na širenje kore dok se unutrašnjost hladila.'),
  moon('uranus','oberon','Oberon',761.4,583511,13.46324,.002,.1,76.8,132.2,143.6,.105,5.26,
    'Oberon je najudaljeniji od pet velikih Uranovih mjeseca. Dna nekih kratera prekrivena su neobično tamnim materijalom.'),
  moon('neptune','triton','Triton',1353.4,354800,5.87685,.00002,157.3,177.7,0,63,.148,3.24,
    'Triton obilazi Neptun u smjeru suprotnom od Neptunove vrtnje. Vjerojatno je nastao u Kuiperovu pojasu prije nego što ga je zahvatila Neptunova gravitacija.'),
  moon('pluto','charon','Haron',606,19600,6.38723,.0002,0,0,0,304.1,.51,3.25,
    'Haronov promjer iznosi približno polovicu Plutonova promjera. Oba su tijela stalno okrenuta istom stranom jedno prema drugomu.'),
  moon('haumea','namaka','Namaka',85,25657,18.28,.25,13,0,0,135,.115,4.47,
    'Namaka je manji od dvaju poznatih Haumeinih mjeseca i kruži bliže Haumei. Kreće se izduženom putanjom, a njegova je veličina procijenjena.',{illustration:true}),
  moon('haumea','hiiaka','Hiʻiaka',160,49880,49.46,.05,2,0,0,24,.2,6.35,
    'Veći Haumein mjesec pokriven je kristalnim vodenim ledom. Njegov promjer procjenjuje se na oko 320 kilometara.',{illustration:true}),
  moon('eris','dysnomia','Disnomija',350,37273,15.7859,.006,0,0,0,232,.28,3.42,
    'Praćenje putanje Disnomije omogućilo je astronomima da procijene masu Eris. Točna veličina toga tamnog mjeseca još nije poznata.',{illustration:true})
]

export const bodies = [sun,...planets,...dwarfs,...moons]
export const byId = Object.fromEntries(bodies.map(b => [b.id,b]))
export const kinds = {star:'Zvijezda',planet:'Planet',dwarf:'Patuljasti planet',moon:'Mjesec'}
