import { useState, useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend, AreaChart, Area,
  ComposedChart, ScatterChart, Scatter, ZAxis
} from "recharts";

// ============================================================================
// DATA — computed from final_dataset.csv with the following bucket rules:
//   Won   = Status == "Won"
//   Lost  = Status == "Lost"
//   Cold  = Status == "Cold"  OR  (active-status lead AND age >= 60 days)
//   Other = active-status leads less than 60 days old (still in pipeline)
//   Excluded = duplicate / opt-out / unqualified / not-available
// ============================================================================

const PD = {"QuickSignage.com":{"name":"QuickSignage.com","total":4385,"status":{"Won":399,"Lost":817,"Cold":2852,"Other":281,"Excluded":36},"stats":{"Won":{"count":399,"avgP":1644,"medP":1259,"minP":0,"maxP":13580,"avgR":2.64,"totRev":655862,"cpl":14.04,"epl":13.03},"Lost":{"count":817,"avgP":2878,"medP":1768,"minP":0,"maxP":46032,"avgR":0.57,"totRev":0,"cpl":22.4,"epl":20.81},"Cold":{"count":2852,"avgP":2429,"medP":1660,"minP":0,"maxP":40003,"avgR":0.58,"totRev":0,"cpl":16.58,"epl":15.67}},"countrySales":[{"c":"United States","rev":583573,"n":356},{"c":"Pakistan","rev":45243,"n":22},{"c":"Unknown","rev":17478,"n":10},{"c":"Canada","rev":3747,"n":6},{"c":"Colombia","rev":3290,"n":1},{"c":"France","rev":1420,"n":2},{"c":"Israel","rev":631,"n":1},{"c":"Italy","rev":480,"n":1}],"stateSales":[{"s":"Unknown","rev":582556,"c":351},{"s":"California","rev":11950,"c":8},{"s":"Hawaii","rev":10850,"c":2},{"s":"Florida","rev":9257,"c":6},{"s":"New Jersey","rev":4857,"c":3},{"s":"Rhode Island","rev":4843,"c":3},{"s":"New York","rev":4611,"c":3},{"s":"Washington","rev":3427,"c":2},{"s":"Michigan","rev":2525,"c":2},{"s":"Texas","rev":2520,"c":3},{"s":"Georgia","rev":2260,"c":1},{"s":"Nevada","rev":1998,"c":1},{"s":"Colorado","rev":1944,"c":3},{"s":"Maryland","rev":1870,"c":1},{"s":"Indiana","rev":1855,"c":2},{"s":"Illinois","rev":1824,"c":2},{"s":"Minnesota","rev":1655,"c":1},{"s":"Virginia","rev":1390,"c":1},{"s":"Missouri","rev":1220,"c":1},{"s":"Tennessee","rev":1080,"c":1}],"lostStates":[{"s":"Unknown","c":727},{"s":"Florida","c":12},{"s":"Texas","c":9},{"s":"California","c":8},{"s":"New York","c":7},{"s":"Ohio","c":5},{"s":"Virginia","c":4},{"s":"New Jersey","c":4},{"s":"Michigan","c":4},{"s":"Washington","c":3},{"s":"Utah","c":3},{"s":"Colorado","c":3},{"s":"Minnesota","c":3},{"s":"Pennsylvania","c":3},{"s":"Connecticut","c":3}],"coldStates":[{"s":"Unknown","c":2590},{"s":"Florida","c":25},{"s":"California","c":23},{"s":"Texas","c":17},{"s":"Pennsylvania","c":16},{"s":"Georgia","c":14},{"s":"New York","c":12},{"s":"North Carolina","c":12},{"s":"New Jersey","c":11},{"s":"Virginia","c":11},{"s":"Massachusetts","c":11},{"s":"Washington","c":10},{"s":"Illinois","c":8},{"s":"Louisiana","c":7},{"s":"Ohio","c":7}],"signReq":[{"t":"3D METAL BACKLIT","c":111},{"t":"3D Sign","c":95},{"t":"3D Acrylic frontlit sign","c":93},{"t":"2D Metal/Acrylic","c":76},{"t":"Lightbox Sign","c":44},{"t":"3D/2D  Blade sign","c":41},{"t":"Lightbox","c":21},{"t":"3D Metal backlit Signs","c":14},{"t":"Channel Letters","c":12},{"t":"3D frontlit Signs","c":12},{"t":"Push through cabinet","c":10},{"t":"Cabinet Signs","c":10},{"t":"2D Letter Signs","c":8},{"t":"2D Letter Sign","c":7}],"signWon":[["3D Sign",12],["3D METAL BACKLIT",7],["3D Acrylic frontlit sign",7],["2D Metal/Acrylic",6],["3D/2D  Blade sign",4],["Lightbox",2],["Lightbox Sign",1],["3D Metal backlit Signs",1]],"signLost":[["3D Acrylic frontlit sign",17],["3D Sign",13],["3D METAL BACKLIT",13],["2D Metal/Acrylic",9],["Lightbox Sign",6],["3D/2D  Blade sign",6],["Lightbox",2],["Cabinet Signs",2],["Push through cabinet",1],["3D Metal backlit Signs",1]],"signCold":[["3D METAL BACKLIT",16],["3D Acrylic frontlit sign",11],["3D Sign",8],["Lightbox Sign",7],["2D Metal/Acrylic",5],["3D/2D  Blade sign",3],["Lightbox",1]],"signSales":[{"t":"3D Sign","rev":15053,"c":12,"avg":1254},{"t":"3D Acrylic frontlit sign","rev":14737,"c":7,"avg":2105},{"t":"3D METAL BACKLIT","rev":13200,"c":7,"avg":1886},{"t":"3D/2D  Blade sign","rev":5011,"c":4,"avg":1253},{"t":"2D Metal/Acrylic","rev":4437,"c":6,"avg":739},{"t":"Lightbox","rev":1734,"c":2,"avg":867},{"t":"Lightbox Sign","rev":1166,"c":1,"avg":1166},{"t":"3D Metal backlit Signs","rev":564,"c":1,"avg":564}],"signConv":[{"t":"3D Sign","req":95,"won":12,"rate":12.6},{"t":"3D/2D  Blade sign","req":41,"won":4,"rate":9.8},{"t":"Lightbox","req":21,"won":2,"rate":9.5},{"t":"2D Metal/Acrylic","req":76,"won":6,"rate":7.9},{"t":"3D Acrylic frontlit sign","req":93,"won":7,"rate":7.5},{"t":"3D Metal backlit Signs","req":14,"won":1,"rate":7.1},{"t":"3D METAL BACKLIT","req":111,"won":7,"rate":6.3},{"t":"Lightbox Sign","req":44,"won":1,"rate":2.3},{"t":"Channel Letters","req":12,"won":0,"rate":0.0},{"t":"3D frontlit Signs","req":12,"won":0,"rate":0.0},{"t":"Push through cabinet","req":10,"won":0,"rate":0.0},{"t":"Cabinet Signs","req":10,"won":0,"rate":0.0}],"priceDist":[{"r":"$0-500","Won":37,"Lost":73,"Cold":347},{"r":"$500-1K","Won":109,"Lost":134,"Cold":449},{"r":"$1K-2K","Won":163,"Lost":257,"Cold":895},{"r":"$2K-3K","Won":55,"Lost":137,"Cold":517},{"r":"$3K-5K","Won":20,"Lost":110,"Cold":368},{"r":"$5K-10K","Won":13,"Lost":68,"Cold":187},{"r":"$10K+","Won":2,"Lost":38,"Cold":89}],"priceRange":{"min":0,"max":13580,"mean":1644,"median":1259,"q25":834,"q75":1903},"priceConv":[{"r":"$0-500","total":457,"won":37,"rate":8.1},{"r":"$500-1K","total":692,"won":109,"rate":15.8},{"r":"$1K-2K","total":1315,"won":163,"rate":12.4},{"r":"$2K-3K","total":709,"won":55,"rate":7.8},{"r":"$3K-5K","total":498,"won":20,"rate":4.0},{"r":"$5K-10K","total":268,"won":13,"rate":4.9},{"r":"$10K+","total":129,"won":2,"rate":1.6}],"revConv":[{"rev":"0","total":2722,"won":104,"rate":3.8},{"rev":"1","total":671,"won":72,"rate":10.7},{"rev":"2","total":281,"won":70,"rate":24.9},{"rev":"3","total":145,"won":52,"rate":35.9},{"rev":"4","total":79,"won":25,"rate":31.6},{"rev":"5","total":51,"won":16,"rate":31.4},{"rev":"6","total":34,"won":12,"rate":35.3},{"rev":"7","total":24,"won":16,"rate":66.7},{"rev":"8","total":36,"won":15,"rate":41.7},{"rev":"9","total":8,"won":6,"rate":75.0},{"rev":"10+","total":17,"won":11,"rate":64.7}],"revBeh":[{"m":"0 Rev","Won":104,"Lost":559,"Cold":2059},{"m":"1-2","Won":142,"Lost":209,"Cold":601},{"m":"3-4","Won":77,"Lost":33,"Cold":114},{"m":"5-9","Won":65,"Lost":15,"Cold":73},{"m":"10+","Won":11,"Lost":1,"Cold":5}],"leadSrc":[{"src":"Google","Won":258,"Lost":612,"Cold":1916},{"src":"Not a Lead","Won":135,"Lost":193,"Cold":902},{"src":"Not Available","Won":6,"Lost":9,"Cold":32},{"src":"FaceBook","Won":0,"Lost":3,"Cold":2}],"monthly":[{"m":"Aug'24","rev":0,"c":0,"leads":27},{"m":"Sep'24","rev":13370,"c":9,"leads":118},{"m":"Oct'24","rev":36510,"c":30,"leads":204},{"m":"Nov'24","rev":16981,"c":11,"leads":168},{"m":"Dec'24","rev":26307,"c":24,"leads":199},{"m":"Jan'25","rev":36856,"c":23,"leads":274},{"m":"Feb'25","rev":22193,"c":15,"leads":157},{"m":"Mar'25","rev":19614,"c":17,"leads":211},{"m":"Apr'25","rev":47445,"c":27,"leads":238},{"m":"May'25","rev":32578,"c":22,"leads":258},{"m":"Jun'25","rev":26794,"c":12,"leads":260},{"m":"Jul'25","rev":78855,"c":28,"leads":411},{"m":"Aug'25","rev":55460,"c":23,"leads":338},{"m":"Sep'25","rev":62901,"c":33,"leads":323},{"m":"Oct'25","rev":59002,"c":36,"leads":262},{"m":"Nov'25","rev":9693,"c":7,"leads":11},{"m":"Dec'25","rev":20674,"c":17,"leads":191},{"m":"Jan'26","rev":36552,"c":25,"leads":215},{"m":"Feb'26","rev":24953,"c":24,"leads":243},{"m":"Mar'26","rev":29124,"c":16,"leads":262},{"m":"Apr'26","rev":0,"c":0,"leads":15}],"daily":[{"d":"Mon","leads":568,"c":57,"rev":103667,"rate":10.0},{"d":"Tue","leads":803,"c":73,"rev":117481,"rate":9.1},{"d":"Wed","leads":790,"c":77,"rev":118584,"rate":9.7},{"d":"Thu","leads":751,"c":68,"rev":119653,"rate":9.1},{"d":"Fri","leads":731,"c":61,"rev":102375,"rate":8.3},{"d":"Sat","leads":433,"c":39,"rev":58369,"rate":9.0},{"d":"Sun","leads":309,"c":24,"rev":35732,"rate":7.8}],"hourly":[{"h":0,"leads":295,"c":32,"rate":10.8},{"h":1,"leads":335,"c":28,"rate":8.4},{"h":2,"leads":272,"c":27,"rate":9.9},{"h":3,"leads":288,"c":26,"rate":9.0},{"h":4,"leads":204,"c":18,"rate":8.8},{"h":5,"leads":163,"c":17,"rate":10.4},{"h":6,"leads":141,"c":13,"rate":9.2},{"h":7,"leads":151,"c":11,"rate":7.3},{"h":8,"leads":127,"c":15,"rate":11.8},{"h":9,"leads":112,"c":5,"rate":4.5},{"h":10,"leads":123,"c":10,"rate":8.1},{"h":11,"leads":115,"c":7,"rate":6.1},{"h":12,"leads":150,"c":8,"rate":5.3},{"h":13,"leads":69,"c":4,"rate":5.8},{"h":14,"leads":90,"c":3,"rate":3.3},{"h":15,"leads":129,"c":7,"rate":5.4},{"h":16,"leads":86,"c":5,"rate":5.8},{"h":17,"leads":112,"c":5,"rate":4.5},{"h":18,"leads":138,"c":19,"rate":13.8},{"h":19,"leads":188,"c":18,"rate":9.6},{"h":20,"leads":271,"c":30,"rate":11.1},{"h":21,"leads":240,"c":31,"rate":12.9},{"h":22,"leads":279,"c":30,"rate":10.8},{"h":23,"leads":307,"c":30,"rate":9.8}],"emailType":[{"cat":"Won","B":205,"P":194},{"cat":"Lost","B":257,"P":560},{"cat":"Cold","B":905,"P":1942}],"journey":[{"j":"New","Won":151,"Lost":744,"Cold":2566},{"j":"Purchased","Won":215,"Lost":2,"Cold":7},{"j":"Not Available","Won":9,"Lost":37,"Cold":145},{"j":"Abandoned Cart","Won":12,"Lost":24,"Cold":104},{"j":"Added to cart","Won":12,"Lost":9,"Cold":25},{"j":"Begin Checkout","Won":0,"Lost":1,"Cold":5}],"traffic":[{"src":"Google Organic","Won":164,"Lost":403,"Cold":1329},{"src":"Not a Lead","Won":135,"Lost":193,"Cold":902},{"src":"Google PPC","Won":94,"Lost":209,"Cold":587},{"src":"Not Available","Won":6,"Lost":9,"Cold":32},{"src":"FaceBook","Won":0,"Lost":3,"Cold":2}],"utmTerms":[{"k":"company signs","c":17},{"k":"custom logo sign","c":9},{"k":"backlit sign","c":4},{"k":"outdoor building signage","c":4},{"k":"illuminated signs for businesses","c":3},{"k":"storefront signs","c":3},{"k":"corporate signage","c":3},{"k":"business logo sign","c":2},{"k":"logo signs for wall","c":2},{"k":"illuminated signage","c":1},{"k":"lightbox sign","c":1},{"k":"outdoor backlit signs","c":1},{"k":"custom logo sign for wall","c":1},{"k":"building lettering signage","c":1},{"k":"backlit signs for business","c":1}],"utmSources":[{"k":"adwords","c":204},{"k":"google","c":12},{"k":"ProposalEmail","c":8},{"k":"hs_automation","c":3},{"k":"chatgpt.com","c":2},{"k":"referral","c":1},{"k":"EmailORWA2nd","c":1}],"wonDur":[{"r":"<1d","c":14},{"r":"1-3d","c":63},{"r":"3-7d","c":83},{"r":"1-2wk","c":69},{"r":"2-4wk","c":70},{"r":"1-3mo","c":73},{"r":"3mo+","c":27}],"wonDurStats":{"mean":26.1,"median":10.0},"coldTargeting":{"topStates":[{"k":"Unknown","c":2590},{"k":"Florida","c":25},{"k":"California","c":23},{"k":"Texas","c":17},{"k":"Pennsylvania","c":16},{"k":"Georgia","c":14},{"k":"New York","c":12},{"k":"North Carolina","c":12},{"k":"New Jersey","c":11},{"k":"Virginia","c":11}],"topCountries":[{"k":"United States","c":2435},{"k":"Pakistan","c":326},{"k":"Unknown","c":57},{"k":"Canada","c":8},{"k":"France","c":8},{"k":"Mexico","c":5},{"k":"United Kingdom","c":4},{"k":"Australia","c":3}],"topSigns":[{"k":"3D METAL BACKLIT","c":16},{"k":"3D Acrylic frontlit sign","c":11},{"k":"3D Sign","c":8},{"k":"Lightbox Sign","c":7},{"k":"2D Metal/Acrylic","c":5},{"k":"3D/2D  Blade sign","c":3},{"k":"Lightbox","c":1}],"avgQuote":2429,"medQuote":1660,"emailKind":{"Business":905,"Personal":1942}},"lostTargeting":{"topStates":[{"k":"Unknown","c":727},{"k":"Florida","c":12},{"k":"Texas","c":9},{"k":"California","c":8},{"k":"New York","c":7},{"k":"Ohio","c":5},{"k":"Virginia","c":4},{"k":"New Jersey","c":4},{"k":"Michigan","c":4},{"k":"Washington","c":3}],"topCountries":[{"k":"United States","c":723},{"k":"Pakistan","c":60},{"k":"Unknown","c":21},{"k":"Canada","c":9},{"k":"France","c":2},{"k":"Austria","c":1},{"k":"Germany","c":1}],"topSigns":[{"k":"3D Acrylic frontlit sign","c":17},{"k":"3D Sign","c":13},{"k":"3D METAL BACKLIT","c":13},{"k":"2D Metal/Acrylic","c":9},{"k":"Lightbox Sign","c":6},{"k":"3D/2D  Blade sign","c":6},{"k":"Lightbox","c":2},{"k":"Cabinet Signs","c":2},{"k":"Push through cabinet","c":1},{"k":"3D Metal backlit Signs","c":1}],"avgQuote":2878,"medQuote":1768,"emailKind":{"Business":257,"Personal":560}}},"SignMakerz.com":{"name":"SignMakerz.com","total":11982,"status":{"Won":1506,"Lost":2318,"Cold":7664,"Other":410,"Excluded":84},"stats":{"Won":{"count":1506,"avgP":1458,"medP":1007,"minP":0,"maxP":17870,"avgR":1.56,"totRev":2195269,"cpl":37.85,"epl":52.39},"Lost":{"count":2318,"avgP":2182,"medP":1233,"minP":0,"maxP":77210,"avgR":0.33,"totRev":0,"cpl":49.44,"epl":30.03},"Cold":{"count":7664,"avgP":2009,"medP":1357,"minP":0,"maxP":133481,"avgR":0.33,"totRev":0,"cpl":34.2,"epl":24.7}},"countrySales":[{"c":"United States","rev":2067445,"n":1385},{"c":"Unknown","rev":77456,"n":73},{"c":"Pakistan","rev":33215,"n":19},{"c":"United Kingdom","rev":11038,"n":18},{"c":"Germany","rev":2437,"n":3},{"c":"Mexico","rev":1137,"n":1},{"c":"Portugal","rev":1093,"n":1},{"c":"Spain","rev":587,"n":1},{"c":"Canada","rev":500,"n":4},{"c":"Nigeria","rev":361,"n":1}],"stateSales":[{"s":"California","rev":233078,"c":177},{"s":"Florida","rev":231087,"c":138},{"s":"Texas","rev":206319,"c":134},{"s":"New York","rev":129192,"c":108},{"s":"Unknown","rev":124567,"c":119},{"s":"New Jersey","rev":87823,"c":66},{"s":"Illinois","rev":75847,"c":48},{"s":"Arizona","rev":66676,"c":44},{"s":"Colorado","rev":62523,"c":39},{"s":"Pennsylvania","rev":59751,"c":35},{"s":"Georgia","rev":57879,"c":46},{"s":"Virginia","rev":57079,"c":39},{"s":"Michigan","rev":55251,"c":33},{"s":"North Carolina","rev":54010,"c":37},{"s":"Ohio","rev":53407,"c":31},{"s":"Massachusetts","rev":52985,"c":34},{"s":"Washington","rev":46090,"c":34},{"s":"Missouri","rev":44505,"c":32},{"s":"Nevada","rev":38157,"c":25},{"s":"Utah","rev":36780,"c":19}],"lostStates":[{"s":"California","c":236},{"s":"Unknown","c":233},{"s":"Florida","c":231},{"s":"Texas","c":223},{"s":"New York","c":150},{"s":"Georgia","c":112},{"s":"Illinois","c":90},{"s":"New Jersey","c":62},{"s":"Massachusetts","c":56},{"s":"Virginia","c":56},{"s":"North Carolina","c":53},{"s":"Pennsylvania","c":52},{"s":"Arizona","c":50},{"s":"Ohio","c":47},{"s":"Michigan","c":47}],"coldStates":[{"s":"Unknown","c":1226},{"s":"California","c":721},{"s":"Florida","c":661},{"s":"Texas","c":611},{"s":"New York","c":409},{"s":"Georgia","c":353},{"s":"Illinois","c":269},{"s":"North Carolina","c":223},{"s":"New Jersey","c":197},{"s":"Pennsylvania","c":191},{"s":"Ohio","c":179},{"s":"Massachusetts","c":171},{"s":"Arizona","c":166},{"s":"Michigan","c":166},{"s":"Virginia","c":165}],"signReq":[{"t":"3D Metal Back-lit","c":868},{"t":"2D Letter Sign","c":546},{"t":"3D Frontlit","c":386},{"t":"Backlit","c":386},{"t":"Acrylic Front-lit","c":303},{"t":"Blade Sign","c":219},{"t":"Lightbox Sign","c":180},{"t":"Halo lit / 3D Metal Backlit Signs","c":38},{"t":"Push Through / Push-Thru Letters","c":27},{"t":"Flat cut signs / 2D Letter Sign","c":25},{"t":"Face lit / 3D Frontlit Signs","c":21},{"t":"Fabricated / 3D Non-Lit Signs / 3D Metal Letters","c":20},{"t":"Lightbox / Cabinet Signs","c":5}],"signWon":[["3D Metal Back-lit",168],["2D Letter Sign",107],["3D Frontlit",48],["Backlit",48],["Acrylic Front-lit",23],["Lightbox Sign",16],["Blade Sign",14],["Halo lit / 3D Metal Backlit Signs",4],["Face lit / 3D Frontlit Signs",3],["Flat cut signs / 2D Letter Sign",2],["Fabricated / 3D Non-Lit Signs / 3D Metal Letters",2],["Lightbox / Cabinet Signs",1]],"signLost":[["3D Metal Back-lit",145],["2D Letter Sign",84],["3D Frontlit",67],["Backlit",67],["Blade Sign",46],["Acrylic Front-lit",42],["Lightbox Sign",37],["Lightbox / Cabinet Signs",2],["Fabricated / 3D Non-Lit Signs / 3D Metal Letters",1],["Push Through / Push-Thru Letters",1],["Face lit / 3D Frontlit Signs",1],["Flat cut signs / 2D Letter Sign",1]],"signCold":[["3D Metal Back-lit",416],["2D Letter Sign",264],["3D Frontlit",205],["Backlit",205],["Acrylic Front-lit",175],["Blade Sign",126],["Lightbox Sign",100]],"signSales":[{"t":"3D Metal Back-lit","rev":214337,"c":168,"avg":1276},{"t":"3D Frontlit","rev":84796,"c":48,"avg":1767},{"t":"Backlit","rev":84796,"c":48,"avg":1767},{"t":"2D Letter Sign","rev":82763,"c":107,"avg":773},{"t":"Acrylic Front-lit","rev":42763,"c":23,"avg":1859},{"t":"Lightbox Sign","rev":35538,"c":16,"avg":2221},{"t":"Blade Sign","rev":17765,"c":14,"avg":1269},{"t":"Halo lit / 3D Metal Backlit Signs","rev":6383,"c":4,"avg":1596},{"t":"Face lit / 3D Frontlit Signs","rev":4501,"c":3,"avg":1500},{"t":"Lightbox / Cabinet Signs","rev":1882,"c":1,"avg":1882},{"t":"Fabricated / 3D Non-Lit Signs / 3D Metal Letters","rev":765,"c":2,"avg":382},{"t":"Flat cut signs / 2D Letter Sign","rev":477,"c":2,"avg":238},{"t":"Push Through / Push-Thru Letters","rev":423,"c":1,"avg":423}],"signConv":[{"t":"2D Letter Sign","req":546,"won":107,"rate":19.6},{"t":"3D Metal Back-lit","req":868,"won":168,"rate":19.4},{"t":"Face lit / 3D Frontlit Signs","req":21,"won":3,"rate":14.3},{"t":"3D Frontlit","req":386,"won":48,"rate":12.4},{"t":"Backlit","req":386,"won":48,"rate":12.4},{"t":"Halo lit / 3D Metal Backlit Signs","req":38,"won":4,"rate":10.5},{"t":"Fabricated / 3D Non-Lit Signs / 3D Metal Letters","req":20,"won":2,"rate":10.0},{"t":"Lightbox Sign","req":180,"won":16,"rate":8.9},{"t":"Flat cut signs / 2D Letter Sign","req":25,"won":2,"rate":8.0},{"t":"Acrylic Front-lit","req":303,"won":23,"rate":7.6},{"t":"Blade Sign","req":219,"won":14,"rate":6.4},{"t":"Push Through / Push-Thru Letters","req":27,"won":1,"rate":3.7}],"priceDist":[{"r":"$0-500","Won":339,"Lost":484,"Cold":1213},{"r":"$500-1K","Won":404,"Lost":428,"Cold":1466},{"r":"$1K-2K","Won":457,"Lost":673,"Cold":2629},{"r":"$2K-3K","Won":154,"Lost":314,"Cold":1148},{"r":"$3K-5K","Won":94,"Lost":217,"Cold":682},{"r":"$5K-10K","Won":44,"Lost":127,"Cold":393},{"r":"$10K+","Won":14,"Lost":75,"Cold":133}],"priceRange":{"min":0,"max":17870,"mean":1458,"median":1007,"q25":535,"q75":1738},"priceConv":[{"r":"$0-500","total":2036,"won":339,"rate":16.7},{"r":"$500-1K","total":2298,"won":404,"rate":17.6},{"r":"$1K-2K","total":3759,"won":457,"rate":12.2},{"r":"$2K-3K","total":1616,"won":154,"rate":9.5},{"r":"$3K-5K","total":993,"won":94,"rate":9.5},{"r":"$5K-10K","total":564,"won":44,"rate":7.8},{"r":"$10K+","total":222,"won":14,"rate":6.3}],"revConv":[{"rev":"0","total":8836,"won":639,"rate":7.2},{"rev":"1","total":1388,"won":312,"rate":22.5},{"rev":"2","total":602,"won":221,"rate":36.7},{"rev":"3","total":263,"won":106,"rate":40.3},{"rev":"4","total":165,"won":92,"rate":55.8},{"rev":"5","total":85,"won":53,"rate":62.4},{"rev":"6","total":48,"won":29,"rate":60.4},{"rev":"7","total":33,"won":20,"rate":60.6},{"rev":"8","total":47,"won":20,"rate":42.6},{"rev":"9","total":8,"won":7,"rate":87.5},{"rev":"10+","total":13,"won":7,"rate":53.8}],"revBeh":[{"m":"0 Rev","Won":639,"Lost":1869,"Cold":6328},{"m":"1-2","Won":533,"Lost":383,"Cold":1074},{"m":"3-4","Won":198,"Lost":50,"Cold":180},{"m":"5-9","Won":129,"Lost":16,"Cold":76},{"m":"10+","Won":7,"Lost":0,"Cold":6}],"leadSrc":[{"src":"Google","Won":743,"Lost":1354,"Cold":3947},{"src":"Not a Lead","Won":647,"Lost":765,"Cold":3048},{"src":"Not Available","Won":115,"Lost":189,"Cold":625},{"src":"FaceBook","Won":1,"Lost":4,"Cold":24},{"src":"Instagram","Won":0,"Lost":2,"Cold":14},{"src":"Bing","Won":0,"Lost":4,"Cold":6}],"monthly":[{"m":"Feb'24","rev":0,"c":4,"leads":122},{"m":"Mar'24","rev":7236,"c":88,"leads":595},{"m":"Apr'24","rev":43702,"c":63,"leads":680},{"m":"May'24","rev":42147,"c":29,"leads":467},{"m":"Jun'24","rev":65587,"c":33,"leads":628},{"m":"Jul'24","rev":121973,"c":62,"leads":601},{"m":"Aug'24","rev":60958,"c":43,"leads":512},{"m":"Sep'24","rev":89523,"c":43,"leads":337},{"m":"Oct'24","rev":137533,"c":70,"leads":546},{"m":"Nov'24","rev":80900,"c":51,"leads":375},{"m":"Dec'24","rev":128348,"c":53,"leads":327},{"m":"Jan'25","rev":140879,"c":75,"leads":578},{"m":"Feb'25","rev":119880,"c":81,"leads":501},{"m":"Mar'25","rev":117724,"c":64,"leads":419},{"m":"Apr'25","rev":128773,"c":84,"leads":558},{"m":"May'25","rev":93602,"c":66,"leads":561},{"m":"Jun'25","rev":60828,"c":43,"leads":369},{"m":"Jul'25","rev":98592,"c":62,"leads":446},{"m":"Aug'25","rev":109573,"c":54,"leads":375},{"m":"Sep'25","rev":81812,"c":58,"leads":418},{"m":"Oct'25","rev":88340,"c":66,"leads":352},{"m":"Nov'25","rev":74444,"c":66,"leads":396},{"m":"Dec'25","rev":105844,"c":73,"leads":410},{"m":"Jan'26","rev":85032,"c":70,"leads":514},{"m":"Feb'26","rev":76192,"c":72,"leads":549},{"m":"Mar'26","rev":35846,"c":33,"leads":324},{"m":"Apr'26","rev":0,"c":0,"leads":21}],"daily":[{"d":"Mon","leads":1603,"c":190,"rev":267294,"rate":11.9},{"d":"Tue","leads":2023,"c":261,"rev":363307,"rate":12.9},{"d":"Wed","leads":1981,"c":262,"rev":375358,"rate":13.2},{"d":"Thu","leads":1959,"c":238,"rev":368610,"rate":12.1},{"d":"Fri","leads":1784,"c":242,"rev":379074,"rate":13.6},{"d":"Sat","leads":1450,"c":170,"rev":271076,"rate":11.7},{"d":"Sun","leads":1182,"c":143,"rev":170549,"rate":12.1}],"hourly":[{"h":0,"leads":742,"c":86,"rate":11.6},{"h":1,"leads":791,"c":106,"rate":13.4},{"h":2,"leads":714,"c":92,"rate":12.9},{"h":3,"leads":593,"c":66,"rate":11.1},{"h":4,"leads":578,"c":77,"rate":13.3},{"h":5,"leads":401,"c":42,"rate":10.5},{"h":6,"leads":366,"c":53,"rate":14.5},{"h":7,"leads":398,"c":67,"rate":16.8},{"h":8,"leads":454,"c":54,"rate":11.9},{"h":9,"leads":415,"c":57,"rate":13.7},{"h":10,"leads":670,"c":85,"rate":12.7},{"h":11,"leads":311,"c":35,"rate":11.3},{"h":12,"leads":263,"c":19,"rate":7.2},{"h":13,"leads":132,"c":8,"rate":6.1},{"h":14,"leads":210,"c":18,"rate":8.6},{"h":15,"leads":471,"c":50,"rate":10.6},{"h":16,"leads":424,"c":42,"rate":9.9},{"h":17,"leads":224,"c":22,"rate":9.8},{"h":18,"leads":258,"c":29,"rate":11.2},{"h":19,"leads":434,"c":73,"rate":16.8},{"h":20,"leads":999,"c":126,"rate":12.6},{"h":21,"leads":690,"c":86,"rate":12.5},{"h":22,"leads":697,"c":98,"rate":14.1},{"h":23,"leads":747,"c":115,"rate":15.4}],"emailType":[{"cat":"Won","B":671,"P":834},{"cat":"Lost","B":673,"P":1645},{"cat":"Cold","B":2090,"P":5571}],"journey":[{"j":"New","Won":130,"Lost":1153,"Cold":3320},{"j":"Not Available","Won":344,"Lost":764,"Cold":2879},{"j":"Visited","Won":50,"Lost":309,"Cold":1001},{"j":"Purchased","Won":672,"Lost":2,"Cold":24},{"j":"Added To Cart","Won":150,"Lost":49,"Cold":229},{"j":"Begin Checkout","Won":152,"Lost":37,"Cold":192},{"j":"Abondoned Checkout","Won":8,"Lost":4,"Cold":19}],"traffic":[{"src":"Not a Lead","Won":528,"Lost":679,"Cold":2764},{"src":"Google Organic","Won":391,"Lost":734,"Cold":2282},{"src":"Google PPC","Won":472,"Lost":706,"Cold":1952},{"src":"Not Available","Won":114,"Lost":189,"Cold":621},{"src":"FaceBook","Won":1,"Lost":4,"Cold":24},{"src":"Instagram","Won":0,"Lost":2,"Cold":14},{"src":"Bing","Won":0,"Lost":4,"Cold":6},{"src":"checkmate","Won":0,"Lost":0,"Cold":1}],"utmTerms":[{"k":"backlit sign","c":90},{"k":"logo signs for business","c":55},{"k":"corporate signage","c":43},{"k":"3d signs","c":38},{"k":"sign design","c":38},{"k":"signmakerz","c":26},{"k":"acrylic sign","c":16},{"k":"custom backlit signage","c":15},{"k":"metal sign","c":13},{"k":"business sign","c":11},{"k":"indoor signs for business","c":9},{"k":"storefront signs","c":8},{"k":"illuminated sign","c":8},{"k":"acrylic business sign","c":8},{"k":"light up signs for business","c":8}],"utmSources":[{"k":"adwords","c":3446},{"k":"copyToPasteBoard","c":29},{"k":"hs_automation","c":14},{"k":"hs_sms","c":10},{"k":"referral","c":8},{"k":"hs_email","c":3},{"k":"chatgpt.com","c":2},{"k":"checkmate","c":2},{"k":"email","c":1},{"k":"EmailORW1st","c":1},{"k":"trustpilot","c":1},{"k":"shopify_email","c":1}],"wonDur":[{"r":"<1d","c":237},{"r":"1-3d","c":288},{"r":"3-7d","c":255},{"r":"1-2wk","c":199},{"r":"2-4wk","c":201},{"r":"1-3mo","c":193},{"r":"3mo+","c":133}],"wonDurStats":{"mean":29.0,"median":6.4},"coldTargeting":{"topStates":[{"k":"Unknown","c":1226},{"k":"California","c":721},{"k":"Florida","c":661},{"k":"Texas","c":611},{"k":"New York","c":409},{"k":"Georgia","c":353},{"k":"Illinois","c":269},{"k":"North Carolina","c":223},{"k":"New Jersey","c":197},{"k":"Pennsylvania","c":191}],"topCountries":[{"k":"United States","c":6430},{"k":"Unknown","c":526},{"k":"United Kingdom","c":288},{"k":"Pakistan","c":223},{"k":"Germany","c":69},{"k":"Sweden","c":31},{"k":"Canada","c":21},{"k":"France","c":13}],"topSigns":[{"k":"3D Metal Back-lit","c":416},{"k":"2D Letter Sign","c":264},{"k":"3D Frontlit","c":205},{"k":"Backlit","c":205},{"k":"Acrylic Front-lit","c":175},{"k":"Blade Sign","c":126},{"k":"Lightbox Sign","c":100}],"avgQuote":2009,"medQuote":1357,"emailKind":{"Business":2090,"Personal":5571}},"lostTargeting":{"topStates":[{"k":"California","c":236},{"k":"Unknown","c":233},{"k":"Florida","c":231},{"k":"Texas","c":223},{"k":"New York","c":150},{"k":"Georgia","c":112},{"k":"Illinois","c":90},{"k":"New Jersey","c":62},{"k":"Massachusetts","c":56},{"k":"Virginia","c":56}],"topCountries":[{"k":"United States","c":2083},{"k":"Unknown","c":112},{"k":"United Kingdom","c":57},{"k":"Pakistan","c":52},{"k":"Canada","c":8},{"k":"Australia","c":2},{"k":"Peru","c":2},{"k":"Philippines","c":1}],"topSigns":[{"k":"3D Metal Back-lit","c":145},{"k":"2D Letter Sign","c":84},{"k":"3D Frontlit","c":67},{"k":"Backlit","c":67},{"k":"Blade Sign","c":46},{"k":"Acrylic Front-lit","c":42},{"k":"Lightbox Sign","c":37},{"k":"Lightbox / Cabinet Signs","c":2},{"k":"Fabricated / 3D Non-Lit Signs / 3D Metal Letters","c":1},{"k":"Push Through / Push-Thru Letters","c":1}],"avgQuote":2182,"medQuote":1233,"emailKind":{"Business":673,"Personal":1645}}},"Signage.com":{"name":"Signage.com","total":753,"status":{"Won":10,"Lost":743,"Cold":0,"Other":0,"Excluded":0},"stats":{"Won":{"count":10,"avgP":2063,"medP":1196,"minP":0,"maxP":6942,"avgR":2.0,"totRev":20630,"cpl":20.0,"epl":10.0},"Lost":{"count":743,"avgP":1274,"medP":159,"minP":0,"maxP":26282,"avgR":0.16,"totRev":0,"cpl":8.34,"epl":4.17},"Cold":{"count":0,"avgP":0,"medP":0,"minP":0,"maxP":0,"avgR":0,"totRev":0,"cpl":0,"epl":0}},"countrySales":[{"c":"United States","rev":18890,"n":8},{"c":"Unknown","rev":1740,"n":2}],"stateSales":[{"s":"Unknown","rev":20630,"c":10}],"lostStates":[{"s":"Unknown","c":743}],"coldStates":[],"signReq":[{"t":"3D Metal Back-Lit","c":58},{"t":"Acrylic Face-Lit","c":53},{"t":"Flat Cut Letters","c":44},{"t":"Lightbox Sign","c":37},{"t":"3D Frontlit","c":35},{"t":"Backlit","c":35},{"t":"3D Front-Lit","c":34},{"t":"Back-Lit","c":34},{"t":"3D Blade Sign","c":21},{"t":"Lightbox","c":17},{"t":"Halo-Lit (Back-lit)","c":16},{"t":"Acrylic","c":13},{"t":"Halo-Lit","c":9},{"t":"Face &amp","c":8},{"t":"Painted Finish (Same as logo)","c":8}],"signWon":[["Flat Cut Letters",3],["Lightbox Sign",2],["3D Frontlit",1],["Backlit",1],["Acrylic Face-Lit",1],["3D Metal Back-Lit",1],["3D Blade Sign",1]],"signLost":[["3D Metal Back-Lit",57],["Acrylic Face-Lit",52],["Flat Cut Letters",41],["Lightbox Sign",35],["3D Front-Lit",34],["Back-Lit",34],["3D Frontlit",34],["Backlit",34],["3D Blade Sign",20],["Lightbox",17],["Halo-Lit (Back-lit)",16],["Acrylic",13]],"signCold":[],"signSales":[{"t":"Lightbox Sign","rev":8393,"c":2,"avg":4196},{"t":"Flat Cut Letters","rev":6444,"c":3,"avg":2148},{"t":"Acrylic Face-Lit","rev":4880,"c":1,"avg":4880},{"t":"3D Metal Back-Lit","rev":4880,"c":1,"avg":4880},{"t":"3D Blade Sign","rev":4880,"c":1,"avg":4880},{"t":"3D Frontlit","rev":0,"c":1,"avg":0},{"t":"Backlit","rev":0,"c":1,"avg":0}],"signConv":[{"t":"Flat Cut Letters","req":44,"won":3,"rate":6.8},{"t":"Lightbox Sign","req":37,"won":2,"rate":5.4},{"t":"3D Blade Sign","req":21,"won":1,"rate":4.8},{"t":"3D Frontlit","req":35,"won":1,"rate":2.9},{"t":"Backlit","req":35,"won":1,"rate":2.9},{"t":"Acrylic Face-Lit","req":53,"won":1,"rate":1.9},{"t":"3D Metal Back-Lit","req":58,"won":1,"rate":1.7},{"t":"3D Front-Lit","req":34,"won":0,"rate":0.0},{"t":"Back-Lit","req":34,"won":0,"rate":0.0},{"t":"Lightbox","req":17,"won":0,"rate":0.0},{"t":"Halo-Lit (Back-lit)","req":16,"won":0,"rate":0.0},{"t":"Acrylic","req":13,"won":0,"rate":0.0}],"priceDist":[{"r":"$0-500","Won":2,"Lost":389,"Cold":0},{"r":"$500-1K","Won":3,"Lost":43,"Cold":0},{"r":"$1K-2K","Won":2,"Lost":138,"Cold":0},{"r":"$2K-3K","Won":0,"Lost":82,"Cold":0},{"r":"$3K-5K","Won":2,"Lost":63,"Cold":0},{"r":"$5K-10K","Won":1,"Lost":19,"Cold":0},{"r":"$10K+","Won":0,"Lost":9,"Cold":0}],"priceRange":{"min":0,"max":6942,"mean":2063,"median":1196,"q25":660,"q75":2897},"priceConv":[{"r":"$0-500","total":391,"won":2,"rate":0.5},{"r":"$500-1K","total":46,"won":3,"rate":6.5},{"r":"$1K-2K","total":140,"won":2,"rate":1.4},{"r":"$2K-3K","total":82,"won":0,"rate":0.0},{"r":"$3K-5K","total":65,"won":2,"rate":3.1},{"r":"$5K-10K","total":20,"won":1,"rate":5.0},{"r":"$10K+","total":9,"won":0,"rate":0.0}],"revConv":[{"rev":"0","total":674,"won":4,"rate":0.6},{"rev":"1","total":51,"won":2,"rate":3.9},{"rev":"2","total":17,"won":2,"rate":11.8},{"rev":"3","total":4,"won":0,"rate":0.0}],"revBeh":[{"m":"0 Rev","Won":4,"Lost":670,"Cold":0},{"m":"1-2","Won":4,"Lost":64,"Cold":0},{"m":"3-4","Won":0,"Lost":6,"Cold":0},{"m":"5-9","Won":2,"Lost":3,"Cold":0},{"m":"10+","Won":0,"Lost":0,"Cold":0}],"leadSrc":[{"src":"Google","Won":6,"Lost":412,"Cold":0},{"src":"Not a Lead","Won":3,"Lost":312,"Cold":0},{"src":"Not Available","Won":1,"Lost":18,"Cold":0},{"src":"FaceBook","Won":0,"Lost":1,"Cold":0}],"monthly":[{"m":"Feb'25","rev":0,"c":0,"leads":9},{"m":"Mar'25","rev":0,"c":0,"leads":1},{"m":"Apr'25","rev":0,"c":0,"leads":68},{"m":"May'25","rev":1740,"c":2,"leads":57},{"m":"Jun'25","rev":0,"c":0,"leads":1},{"m":"Jul'25","rev":0,"c":0,"leads":18},{"m":"Aug'25","rev":770,"c":1,"leads":47},{"m":"Sep'25","rev":3283,"c":1,"leads":34},{"m":"Oct'25","rev":0,"c":0,"leads":4},{"m":"Nov'25","rev":0,"c":0,"leads":7},{"m":"Dec'25","rev":0,"c":0,"leads":15},{"m":"Feb'26","rev":0,"c":0,"leads":76},{"m":"Mar'26","rev":14836,"c":6,"leads":399},{"m":"Apr'26","rev":0,"c":0,"leads":17}],"daily":[{"d":"Mon","leads":96,"c":1,"rev":1451,"rate":1.0},{"d":"Tue","leads":172,"c":4,"rev":6620,"rate":2.3},{"d":"Wed","leads":131,"c":2,"rev":4223,"rate":1.5},{"d":"Thu","leads":118,"c":2,"rev":7712,"rate":1.7},{"d":"Fri","leads":154,"c":1,"rev":624,"rate":0.6},{"d":"Sat","leads":47,"c":0,"rev":0,"rate":0.0},{"d":"Sun","leads":35,"c":0,"rev":0,"rate":0.0}],"hourly":[{"h":0,"leads":32,"c":0,"rate":0.0},{"h":1,"leads":33,"c":0,"rate":0.0},{"h":2,"leads":35,"c":1,"rate":2.9},{"h":3,"leads":34,"c":1,"rate":2.9},{"h":4,"leads":35,"c":0,"rate":0.0},{"h":5,"leads":29,"c":1,"rate":3.4},{"h":6,"leads":40,"c":0,"rate":0.0},{"h":7,"leads":24,"c":0,"rate":0.0},{"h":8,"leads":23,"c":1,"rate":4.3},{"h":9,"leads":22,"c":0,"rate":0.0},{"h":10,"leads":32,"c":0,"rate":0.0},{"h":11,"leads":25,"c":0,"rate":0.0},{"h":12,"leads":14,"c":0,"rate":0.0},{"h":13,"leads":20,"c":0,"rate":0.0},{"h":14,"leads":15,"c":0,"rate":0.0},{"h":15,"leads":33,"c":0,"rate":0.0},{"h":16,"leads":67,"c":0,"rate":0.0},{"h":17,"leads":20,"c":1,"rate":5.0},{"h":18,"leads":21,"c":0,"rate":0.0},{"h":19,"leads":34,"c":1,"rate":2.9},{"h":20,"leads":37,"c":1,"rate":2.7},{"h":21,"leads":42,"c":0,"rate":0.0},{"h":22,"leads":49,"c":2,"rate":4.1},{"h":23,"leads":37,"c":1,"rate":2.7}],"emailType":[{"cat":"Won","B":3,"P":7},{"cat":"Lost","B":213,"P":530},{"cat":"Cold","B":0,"P":0}],"journey":[{"j":"New","Won":1,"Lost":463,"Cold":0},{"j":"Visited","Won":2,"Lost":238,"Cold":0},{"j":"Begin Checkout","Won":0,"Lost":21,"Cold":0},{"j":"Added to cart","Won":1,"Lost":13,"Cold":0},{"j":"Abandoned Cart","Won":0,"Lost":8,"Cold":0},{"j":"Purchased","Won":6,"Lost":0,"Cold":0}],"traffic":[{"src":"Google Organic","Won":6,"Lost":412,"Cold":0},{"src":"Not a Lead","Won":3,"Lost":312,"Cold":0},{"src":"Not Available","Won":1,"Lost":18,"Cold":0},{"src":"FaceBook","Won":0,"Lost":1,"Cold":0}],"utmTerms":[],"utmSources":[],"wonDur":[{"r":"<1d","c":1},{"r":"1-3d","c":2},{"r":"3-7d","c":2},{"r":"1-2wk","c":2},{"r":"2-4wk","c":2},{"r":"1-3mo","c":0},{"r":"3mo+","c":1}],"wonDurStats":{"mean":35.9,"median":6.5},"coldTargeting":{"topStates":[],"topCountries":[],"topSigns":[],"avgQuote":0,"medQuote":0,"emailKind":{"Business":0,"Personal":0}},"lostTargeting":{"topStates":[{"k":"Unknown","c":743}],"topCountries":[{"k":"United States","c":430},{"k":"Unknown","c":193},{"k":"South Africa","c":31},{"k":"India","c":19},{"k":"Philippines","c":10},{"k":"Germany","c":8},{"k":"Canada","c":7},{"k":"Sweden","c":7}],"topSigns":[{"k":"3D Metal Back-Lit","c":57},{"k":"Acrylic Face-Lit","c":52},{"k":"Flat Cut Letters","c":41},{"k":"Lightbox Sign","c":35},{"k":"3D Front-Lit","c":34},{"k":"Back-Lit","c":34},{"k":"3D Frontlit","c":34},{"k":"Backlit","c":34},{"k":"3D Blade Sign","c":20},{"k":"Lightbox","c":17}],"avgQuote":1274,"medQuote":159,"emailKind":{"Business":213,"Personal":530}}},"Signage.inc":{"name":"Signage.inc","total":972,"status":{"Won":118,"Lost":269,"Cold":516,"Other":68,"Excluded":1},"stats":{"Won":{"count":118,"avgP":1315,"medP":1090,"minP":148,"maxP":5968,"avgR":1.93,"totRev":155225,"cpl":38.98,"epl":11.86},"Lost":{"count":269,"avgP":2653,"medP":1500,"minP":0,"maxP":35920,"avgR":0.54,"totRev":0,"cpl":46.84,"epl":26.39},"Cold":{"count":516,"avgP":2490,"medP":1448,"minP":0,"maxP":103036,"avgR":0.54,"totRev":0,"cpl":33.91,"epl":18.02}},"countrySales":[{"c":"United States","rev":123373,"n":98},{"c":"Unknown","rev":26142,"n":14},{"c":"Pakistan","rev":2568,"n":2},{"c":"India","rev":1334,"n":1},{"c":"Canada","rev":1076,"n":1},{"c":"Japan","rev":564,"n":1},{"c":"France","rev":167,"n":1}],"stateSales":[{"s":"Unknown","rev":76732,"c":47},{"s":"California","rev":7774,"c":8},{"s":"Virginia","rev":6556,"c":5},{"s":"Georgia","rev":6051,"c":4},{"s":"New York","rev":5374,"c":7},{"s":"Washington","rev":4976,"c":4},{"s":"Oregon","rev":4916,"c":1},{"s":"New Jersey","rev":4770,"c":5},{"s":"Michigan","rev":4000,"c":3},{"s":"Texas","rev":3956,"c":3},{"s":"Florida","rev":3951,"c":5},{"s":"Illinois","rev":3107,"c":4},{"s":"Pennsylvania","rev":3107,"c":3},{"s":"North Carolina","rev":2841,"c":3},{"s":"Ohio","rev":2170,"c":2},{"s":"Colorado","rev":2155,"c":2},{"s":"Maryland","rev":2091,"c":2},{"s":"Kansas","rev":2082,"c":1},{"s":"Arizona","rev":1968,"c":1},{"s":"Indiana","rev":1415,"c":1}],"lostStates":[{"s":"Unknown","c":160},{"s":"California","c":15},{"s":"Florida","c":11},{"s":"Georgia","c":9},{"s":"Illinois","c":7},{"s":"New York","c":7},{"s":"New Jersey","c":5},{"s":"Texas","c":5},{"s":"Michigan","c":4},{"s":"Colorado","c":3},{"s":"Minnesota","c":3},{"s":"Louisiana","c":3},{"s":"Ohio","c":3},{"s":"Virginia","c":3},{"s":"Arizona","c":3}],"coldStates":[{"s":"Unknown","c":252},{"s":"Florida","c":29},{"s":"California","c":25},{"s":"Texas","c":22},{"s":"New York","c":21},{"s":"Ohio","c":14},{"s":"Georgia","c":13},{"s":"Indiana","c":10},{"s":"Pennsylvania","c":10},{"s":"Maryland","c":8},{"s":"Michigan","c":8},{"s":"Illinois","c":7},{"s":"Arizona","c":7},{"s":"New Jersey","c":7},{"s":"Utah","c":6}],"signReq":[{"t":"3D Metal Backlit","c":140},{"t":"Acrylic Front-lit","c":69},{"t":"3D Frontlit","c":59},{"t":"Backlit","c":59},{"t":"Flat Cut Letters","c":57},{"t":"3D Blade Sign","c":30},{"t":"Lightbox Sign","c":29},{"t":"Lightbox","c":20},{"t":"Halo lit / 3D Metal Backlit Signs","c":11},{"t":"Face lit / 3D Frontlit Signs","c":8},{"t":"Fabricated / 3D Non-Lit Signs / 3D Metal Letters","c":6},{"t":"Flat cut signs / 2D Letter Sign","c":5},{"t":"Push Through / Push-Thru Letters","c":5},{"t":"Lightbox / Cabinet Signs","c":3},{"t":"3D Signages","c":1}],"signWon":[["3D Metal Backlit",20],["Flat Cut Letters",18],["3D Frontlit",10],["Backlit",10],["Acrylic Front-lit",8],["3D Blade Sign",2],["Lightbox Sign",1]],"signLost":[["3D Metal Backlit",30],["Acrylic Front-lit",15],["3D Frontlit",12],["Backlit",12],["3D Blade Sign",8],["Flat Cut Letters",8],["Lightbox Sign",6],["Lightbox",2],["Fabricated / 3D Non-Lit Signs / 3D Metal Letters",2],["Halo lit / 3D Metal Backlit Signs",1]],"signCold":[["3D Metal Backlit",69],["Acrylic Front-lit",36],["3D Frontlit",27],["Backlit",27],["Lightbox Sign",21],["Flat Cut Letters",17],["3D Blade Sign",14],["Lightbox",12],["3D Signages",1]],"signSales":[{"t":"3D Metal Backlit","rev":19593,"c":20,"avg":980},{"t":"Acrylic Front-lit","rev":13784,"c":8,"avg":1723},{"t":"3D Frontlit","rev":13605,"c":10,"avg":1361},{"t":"Backlit","rev":13605,"c":10,"avg":1361},{"t":"Flat Cut Letters","rev":13532,"c":18,"avg":752},{"t":"3D Blade Sign","rev":1572,"c":2,"avg":786},{"t":"Lightbox Sign","rev":894,"c":1,"avg":894}],"signConv":[{"t":"Flat Cut Letters","req":57,"won":18,"rate":31.6},{"t":"3D Frontlit","req":59,"won":10,"rate":16.9},{"t":"Backlit","req":59,"won":10,"rate":16.9},{"t":"3D Metal Backlit","req":140,"won":20,"rate":14.3},{"t":"Acrylic Front-lit","req":69,"won":8,"rate":11.6},{"t":"3D Blade Sign","req":30,"won":2,"rate":6.7},{"t":"Lightbox Sign","req":29,"won":1,"rate":3.4},{"t":"Lightbox","req":20,"won":0,"rate":0.0},{"t":"Halo lit / 3D Metal Backlit Signs","req":11,"won":0,"rate":0.0},{"t":"Face lit / 3D Frontlit Signs","req":8,"won":0,"rate":0.0},{"t":"Fabricated / 3D Non-Lit Signs / 3D Metal Letters","req":6,"won":0,"rate":0.0},{"t":"Flat cut signs / 2D Letter Sign","req":5,"won":0,"rate":0.0}],"priceDist":[{"r":"$0-500","Won":14,"Lost":26,"Cold":62},{"r":"$500-1K","Won":35,"Lost":58,"Cold":103},{"r":"$1K-2K","Won":51,"Lost":82,"Cold":168},{"r":"$2K-3K","Won":9,"Lost":41,"Cold":80},{"r":"$3K-5K","Won":8,"Lost":30,"Cold":54},{"r":"$5K-10K","Won":1,"Lost":20,"Cold":33},{"r":"$10K+","Won":0,"Lost":12,"Cold":16}],"priceRange":{"min":148,"max":5968,"mean":1315,"median":1090,"q25":785,"q75":1500},"priceConv":[{"r":"$0-500","total":102,"won":14,"rate":13.7},{"r":"$500-1K","total":196,"won":35,"rate":17.9},{"r":"$1K-2K","total":301,"won":51,"rate":16.9},{"r":"$2K-3K","total":130,"won":9,"rate":6.9},{"r":"$3K-5K","total":92,"won":8,"rate":8.7},{"r":"$5K-10K","total":54,"won":1,"rate":1.9},{"r":"$10K+","total":28,"won":0,"rate":0.0}],"revConv":[{"rev":"0","total":601,"won":38,"rate":6.3},{"rev":"1","total":157,"won":28,"rate":17.8},{"rev":"2","total":60,"won":16,"rate":26.7},{"rev":"3","total":32,"won":11,"rate":34.4},{"rev":"4","total":25,"won":11,"rate":44.0},{"rev":"5","total":8,"won":2,"rate":25.0},{"rev":"6","total":8,"won":6,"rate":75.0},{"rev":"7","total":6,"won":3,"rate":50.0},{"rev":"8","total":6,"won":3,"rate":50.0}],"revBeh":[{"m":"0 Rev","Won":38,"Lost":197,"Cold":366},{"m":"1-2","Won":44,"Lost":55,"Cold":118},{"m":"3-4","Won":22,"Lost":12,"Cold":23},{"m":"5-9","Won":14,"Lost":5,"Cold":9},{"m":"10+","Won":0,"Lost":0,"Cold":0}],"leadSrc":[{"src":"Google","Won":57,"Lost":144,"Cold":286},{"src":"Not a Lead","Won":55,"Lost":112,"Cold":208},{"src":"Not Available","Won":6,"Lost":12,"Cold":22},{"src":"Live Chat","Won":0,"Lost":1,"Cold":0}],"monthly":[{"m":"May'25","rev":11388,"c":5,"leads":41},{"m":"Jun'25","rev":11627,"c":5,"leads":72},{"m":"Jul'25","rev":10351,"c":8,"leads":83},{"m":"Aug'25","rev":18835,"c":12,"leads":134},{"m":"Sep'25","rev":21865,"c":15,"leads":151},{"m":"Oct'25","rev":32483,"c":27,"leads":130},{"m":"Nov'25","rev":11179,"c":8,"leads":76},{"m":"Dec'25","rev":6642,"c":8,"leads":54},{"m":"Jan'26","rev":10990,"c":10,"leads":67},{"m":"Feb'26","rev":15301,"c":15,"leads":100},{"m":"Mar'26","rev":4565,"c":5,"leads":62},{"m":"Apr'26","rev":0,"c":0,"leads":2}],"daily":[{"d":"Mon","leads":116,"c":11,"rev":17628,"rate":9.5},{"d":"Tue","leads":175,"c":21,"rev":19410,"rate":12.0},{"d":"Wed","leads":199,"c":22,"rev":28886,"rate":11.1},{"d":"Thu","leads":209,"c":27,"rev":33785,"rate":12.9},{"d":"Fri","leads":130,"c":17,"rev":27368,"rate":13.1},{"d":"Sat","leads":90,"c":13,"rev":14106,"rate":14.4},{"d":"Sun","leads":53,"c":7,"rev":14042,"rate":13.2}],"hourly":[{"h":0,"leads":61,"c":9,"rate":14.8},{"h":1,"leads":67,"c":11,"rate":16.4},{"h":2,"leads":53,"c":10,"rate":18.9},{"h":3,"leads":41,"c":5,"rate":12.2},{"h":4,"leads":48,"c":4,"rate":8.3},{"h":5,"leads":45,"c":6,"rate":13.3},{"h":6,"leads":44,"c":8,"rate":18.2},{"h":7,"leads":39,"c":4,"rate":10.3},{"h":8,"leads":32,"c":2,"rate":6.2},{"h":9,"leads":25,"c":1,"rate":4.0},{"h":10,"leads":32,"c":3,"rate":9.4},{"h":11,"leads":25,"c":1,"rate":4.0},{"h":12,"leads":20,"c":0,"rate":0.0},{"h":13,"leads":26,"c":3,"rate":11.5},{"h":14,"leads":11,"c":0,"rate":0.0},{"h":15,"leads":31,"c":3,"rate":9.7},{"h":16,"leads":29,"c":2,"rate":6.9},{"h":17,"leads":19,"c":3,"rate":15.8},{"h":18,"leads":29,"c":3,"rate":10.3},{"h":19,"leads":41,"c":5,"rate":12.2},{"h":20,"leads":47,"c":8,"rate":17.0},{"h":21,"leads":67,"c":5,"rate":7.5},{"h":22,"leads":68,"c":10,"rate":14.7},{"h":23,"leads":72,"c":12,"rate":16.7}],"emailType":[{"cat":"Won","B":61,"P":57},{"cat":"Lost","B":108,"P":161},{"cat":"Cold","B":197,"P":319}],"journey":[{"j":"New","Won":2,"Lost":192,"Cold":309},{"j":"Visited","Won":2,"Lost":52,"Cold":142},{"j":"Begin Checkout","Won":32,"Lost":13,"Cold":44},{"j":"Purchased","Won":64,"Lost":0,"Cold":0},{"j":"Added To Cart","Won":18,"Lost":12,"Cold":21}],"traffic":[{"src":"Google PPC","Won":86,"Lost":191,"Cold":379},{"src":"Not a Lead","Won":27,"Lost":64,"Cold":109},{"src":"Not Available","Won":5,"Lost":13,"Cold":19},{"src":"Google Organic","Won":0,"Lost":1,"Cold":9}],"utmTerms":[{"k":"backlit signs for business","c":4},{"k":"interior signs for business","c":4},{"k":"business outdoor signs near me","c":3},{"k":"storefront sign maker","c":3},{"k":"exterior signs for business","c":3},{"k":"outdoor backlit signs","c":2},{"k":"back lit sign","c":2},{"k":"interior office signs","c":2},{"k":"backlit sign","c":2},{"k":"outdoor illuminated sign","c":2},{"k":"acrylic business sign","c":2},{"k":"indoor office signs","c":2},{"k":"metal signs for business","c":2},{"k":"retail shop signs","c":2},{"k":"3d signage","c":2}],"utmSources":[{"k":"adwords","c":201},{"k":"Followup","c":19},{"k":"EmailM2nd","c":14},{"k":"google","c":9},{"k":"referral","c":2},{"k":"outdoorbox","c":2},{"k":"quote","c":2},{"k":"hs_automation","c":1}],"wonDur":[{"r":"<1d","c":6},{"r":"1-3d","c":26},{"r":"3-7d","c":32},{"r":"1-2wk","c":19},{"r":"2-4wk","c":19},{"r":"1-3mo","c":15},{"r":"3mo+","c":1}],"wonDurStats":{"mean":14.1,"median":6.0},"coldTargeting":{"topStates":[{"k":"Unknown","c":252},{"k":"Florida","c":29},{"k":"California","c":25},{"k":"Texas","c":22},{"k":"New York","c":21},{"k":"Ohio","c":14},{"k":"Georgia","c":13},{"k":"Indiana","c":10},{"k":"Pennsylvania","c":10},{"k":"Maryland","c":8}],"topCountries":[{"k":"United States","c":426},{"k":"Unknown","c":60},{"k":"Pakistan","c":21},{"k":"India","c":2},{"k":"Philippines","c":2},{"k":"Mexico","c":2},{"k":"Canada","c":2},{"k":"Switzerland","c":1}],"topSigns":[{"k":"3D Metal Backlit","c":69},{"k":"Acrylic Front-lit","c":36},{"k":"3D Frontlit","c":27},{"k":"Backlit","c":27},{"k":"Lightbox Sign","c":21},{"k":"Flat Cut Letters","c":17},{"k":"3D Blade Sign","c":14},{"k":"Lightbox","c":12},{"k":"3D Signages","c":1}],"avgQuote":2490,"medQuote":1448,"emailKind":{"Business":197,"Personal":319}},"lostTargeting":{"topStates":[{"k":"Unknown","c":160},{"k":"California","c":15},{"k":"Florida","c":11},{"k":"Georgia","c":9},{"k":"Illinois","c":7},{"k":"New York","c":7},{"k":"New Jersey","c":5},{"k":"Texas","c":5},{"k":"Michigan","c":4},{"k":"Colorado","c":3}],"topCountries":[{"k":"United States","c":214},{"k":"Unknown","c":35},{"k":"Pakistan","c":11},{"k":"Canada","c":5},{"k":"Philippines","c":2},{"k":"Mexico","c":1},{"k":"India","c":1}],"topSigns":[{"k":"3D Metal Backlit","c":30},{"k":"Acrylic Front-lit","c":15},{"k":"3D Frontlit","c":12},{"k":"Backlit","c":12},{"k":"3D Blade Sign","c":8},{"k":"Flat Cut Letters","c":8},{"k":"Lightbox Sign","c":6},{"k":"Lightbox","c":2},{"k":"Fabricated / 3D Non-Lit Signs / 3D Metal Letters","c":2},{"k":"Halo lit / 3D Metal Backlit Signs","c":1}],"avgQuote":2653,"medQuote":1500,"emailKind":{"Business":108,"Personal":161}}},"Signize.us":{"name":"Signize.us","total":4041,"status":{"Won":369,"Lost":949,"Cold":2498,"Other":63,"Excluded":162},"stats":{"Won":{"count":369,"avgP":1706,"medP":1235,"minP":0,"maxP":13229,"avgR":2.34,"totRev":629348,"cpl":12.47,"epl":16.8},"Lost":{"count":949,"avgP":2808,"medP":1780,"minP":0,"maxP":30348,"avgR":0.61,"totRev":0,"cpl":23.6,"epl":17.49},"Cold":{"count":2498,"avgP":2119,"medP":1405,"minP":0,"maxP":87407,"avgR":0.42,"totRev":0,"cpl":16.97,"epl":10.93}},"countrySales":[{"c":"United States","rev":573963,"n":334},{"c":"Unknown","rev":32274,"n":17},{"c":"Pakistan","rev":23111,"n":18}],"stateSales":[{"s":"Florida","rev":74822,"c":38},{"s":"California","rev":61791,"c":35},{"s":"Unknown","rev":55385,"c":35},{"s":"Texas","rev":54283,"c":33},{"s":"New York","rev":28989,"c":21},{"s":"Indiana","rev":23077,"c":10},{"s":"Georgia","rev":22340,"c":12},{"s":"Massachusetts","rev":19122,"c":14},{"s":"Louisiana","rev":19098,"c":5},{"s":"Illinois","rev":18513,"c":14},{"s":"New Jersey","rev":17855,"c":14},{"s":"Maryland","rev":17215,"c":7},{"s":"Michigan","rev":15273,"c":8},{"s":"North Carolina","rev":14812,"c":7},{"s":"Virginia","rev":14326,"c":10},{"s":"Utah","rev":11668,"c":7},{"s":"Pennsylvania","rev":11625,"c":9},{"s":"Arizona","rev":9812,"c":8},{"s":"Washington","rev":9620,"c":5},{"s":"Arkansas","rev":9603,"c":2}],"lostStates":[{"s":"Unknown","c":198},{"s":"California","c":82},{"s":"Texas","c":68},{"s":"Florida","c":64},{"s":"New York","c":49},{"s":"Georgia","c":42},{"s":"Illinois","c":34},{"s":"New Jersey","c":32},{"s":"North Carolina","c":27},{"s":"Virginia","c":26},{"s":"Ohio","c":22},{"s":"Arizona","c":20},{"s":"Michigan","c":20},{"s":"Massachusetts","c":18},{"s":"Pennsylvania","c":18}],"coldStates":[{"s":"Unknown","c":684},{"s":"California","c":162},{"s":"Florida","c":153},{"s":"Texas","c":144},{"s":"New York","c":129},{"s":"Georgia","c":94},{"s":"Illinois","c":87},{"s":"Ohio","c":69},{"s":"Michigan","c":60},{"s":"Pennsylvania","c":52},{"s":"North Carolina","c":50},{"s":"Arizona","c":49},{"s":"Maryland","c":47},{"s":"Virginia","c":46},{"s":"Alabama","c":44}],"signReq":[{"t":"3D Metal back-lit","c":208},{"t":"3D Frontlit","c":172},{"t":"Backlit","c":172},{"t":"2D Metal/Acrylic","c":162},{"t":"Acrylic Storefront Sign","c":151},{"t":"3D Metal Blade Sign","c":96},{"t":"Lightbox Sign","c":66},{"t":"Lightbox","c":41},{"t":"Halo lit / 3D Metal Backlit Signs","c":6},{"t":"Fabricated / 3D Non-Lit Signs / 3D Metal Letters","c":3},{"t":"Face lit / 3D Frontlit Signs","c":2},{"t":"Push Through / Push-Thru Letters","c":2},{"t":"Lightbox / Cabinet Signs","c":2}],"signWon":[["2D Metal/Acrylic",26],["3D Metal back-lit",24],["3D Frontlit",12],["Backlit",12],["Acrylic Storefront Sign",10],["3D Metal Blade Sign",7],["Lightbox Sign",3],["Lightbox",1]],"signLost":[["2D Metal/Acrylic",44],["3D Metal back-lit",44],["3D Frontlit",44],["Backlit",44],["Acrylic Storefront Sign",30],["3D Metal Blade Sign",20],["Lightbox Sign",16],["Lightbox",10]],"signCold":[["3D Metal back-lit",130],["3D Frontlit",104],["Backlit",104],["Acrylic Storefront Sign",97],["2D Metal/Acrylic",81],["3D Metal Blade Sign",66],["Lightbox Sign",44],["Lightbox",28]],"signSales":[{"t":"3D Metal back-lit","rev":34745,"c":24,"avg":1448},{"t":"2D Metal/Acrylic","rev":31946,"c":26,"avg":1229},{"t":"3D Frontlit","rev":24935,"c":12,"avg":2078},{"t":"Backlit","rev":24935,"c":12,"avg":2078},{"t":"Acrylic Storefront Sign","rev":17696,"c":10,"avg":1770},{"t":"Lightbox Sign","rev":6602,"c":3,"avg":2201},{"t":"3D Metal Blade Sign","rev":6034,"c":7,"avg":862},{"t":"Lightbox","rev":2873,"c":1,"avg":2873}],"signConv":[{"t":"2D Metal/Acrylic","req":162,"won":26,"rate":16.0},{"t":"3D Metal back-lit","req":208,"won":24,"rate":11.5},{"t":"3D Metal Blade Sign","req":96,"won":7,"rate":7.3},{"t":"3D Frontlit","req":172,"won":12,"rate":7.0},{"t":"Backlit","req":172,"won":12,"rate":7.0},{"t":"Acrylic Storefront Sign","req":151,"won":10,"rate":6.6},{"t":"Lightbox Sign","req":66,"won":3,"rate":4.5},{"t":"Lightbox","req":41,"won":1,"rate":2.4},{"t":"Halo lit / 3D Metal Backlit Signs","req":6,"won":0,"rate":0.0}],"priceDist":[{"r":"$0-500","Won":51,"Lost":123,"Cold":598},{"r":"$500-1K","Won":97,"Lost":130,"Cold":349},{"r":"$1K-2K","Won":130,"Lost":264,"Cold":699},{"r":"$2K-3K","Won":42,"Lost":165,"Cold":372},{"r":"$3K-5K","Won":28,"Lost":134,"Cold":261},{"r":"$5K-10K","Won":19,"Lost":91,"Cold":158},{"r":"$10K+","Won":2,"Lost":42,"Cold":61}],"priceRange":{"min":0,"max":13229,"mean":1706,"median":1235,"q25":705,"q75":1990},"priceConv":[{"r":"$0-500","total":772,"won":51,"rate":6.6},{"r":"$500-1K","total":576,"won":97,"rate":16.8},{"r":"$1K-2K","total":1093,"won":130,"rate":11.9},{"r":"$2K-3K","total":579,"won":42,"rate":7.3},{"r":"$3K-5K","total":423,"won":28,"rate":6.6},{"r":"$5K-10K","total":268,"won":19,"rate":7.1},{"r":"$10K+","total":105,"won":2,"rate":1.9}],"revConv":[{"rev":"0","total":2706,"won":116,"rate":4.3},{"rev":"1","total":571,"won":80,"rate":14.0},{"rev":"2","total":237,"won":46,"rate":19.4},{"rev":"3","total":111,"won":33,"rate":29.7},{"rev":"4","total":72,"won":35,"rate":48.6},{"rev":"5","total":35,"won":17,"rate":48.6},{"rev":"6","total":51,"won":22,"rate":43.1},{"rev":"7","total":11,"won":5,"rate":45.5},{"rev":"8","total":8,"won":5,"rate":62.5},{"rev":"10+","total":13,"won":9,"rate":69.2}],"revBeh":[{"m":"0 Rev","Won":116,"Lost":641,"Cold":1949},{"m":"1-2","Won":126,"Lost":246,"Cold":436},{"m":"3-4","Won":68,"Lost":44,"Cold":71},{"m":"5-9","Won":50,"Lost":17,"Cold":39},{"m":"10+","Won":9,"Lost":1,"Cold":3}],"leadSrc":[{"src":"Google","Won":241,"Lost":664,"Cold":1577},{"src":"Not a Lead","Won":118,"Lost":231,"Cold":837},{"src":"Not Available","Won":10,"Lost":54,"Cold":84}],"monthly":[{"m":"May'24","rev":0,"c":0,"leads":1},{"m":"Jul'24","rev":0,"c":0,"leads":1},{"m":"Sep'24","rev":10510,"c":5,"leads":23},{"m":"Oct'24","rev":13216,"c":8,"leads":124},{"m":"Nov'24","rev":64052,"c":36,"leads":250},{"m":"Dec'24","rev":32144,"c":22,"leads":147},{"m":"Jan'25","rev":48709,"c":22,"leads":260},{"m":"Feb'25","rev":35266,"c":17,"leads":163},{"m":"Mar'25","rev":39473,"c":29,"leads":355},{"m":"Apr'25","rev":34195,"c":32,"leads":367},{"m":"May'25","rev":28700,"c":18,"leads":246},{"m":"Jun'25","rev":29997,"c":14,"leads":219},{"m":"Jul'25","rev":33219,"c":16,"leads":221},{"m":"Aug'25","rev":40244,"c":17,"leads":227},{"m":"Sep'25","rev":43433,"c":20,"leads":279},{"m":"Oct'25","rev":57688,"c":33,"leads":280},{"m":"Nov'25","rev":29828,"c":23,"leads":255},{"m":"Dec'25","rev":30415,"c":20,"leads":219},{"m":"Jan'26","rev":36144,"c":20,"leads":206},{"m":"Feb'26","rev":17570,"c":14,"leads":142},{"m":"Mar'26","rev":4543,"c":3,"leads":54},{"m":"Apr'26","rev":0,"c":0,"leads":2}],"daily":[{"d":"Mon","leads":454,"c":45,"rev":68475,"rate":9.9},{"d":"Tue","leads":694,"c":51,"rev":88901,"rate":7.3},{"d":"Wed","leads":650,"c":63,"rev":102201,"rate":9.7},{"d":"Thu","leads":744,"c":63,"rev":106584,"rate":8.5},{"d":"Fri","leads":672,"c":66,"rev":127670,"rate":9.8},{"d":"Sat","leads":513,"c":52,"rev":80283,"rate":10.1},{"d":"Sun","leads":314,"c":29,"rev":55233,"rate":9.2}],"hourly":[{"h":0,"leads":253,"c":20,"rate":7.9},{"h":1,"leads":215,"c":25,"rate":11.6},{"h":2,"leads":217,"c":25,"rate":11.5},{"h":3,"leads":228,"c":29,"rate":12.7},{"h":4,"leads":215,"c":21,"rate":9.8},{"h":5,"leads":185,"c":11,"rate":5.9},{"h":6,"leads":195,"c":20,"rate":10.3},{"h":7,"leads":182,"c":20,"rate":11.0},{"h":8,"leads":186,"c":17,"rate":9.1},{"h":9,"leads":248,"c":14,"rate":5.6},{"h":10,"leads":127,"c":8,"rate":6.3},{"h":11,"leads":122,"c":2,"rate":1.6},{"h":12,"leads":68,"c":4,"rate":5.9},{"h":13,"leads":59,"c":3,"rate":5.1},{"h":14,"leads":69,"c":3,"rate":4.3},{"h":15,"leads":195,"c":5,"rate":2.6},{"h":16,"leads":126,"c":10,"rate":7.9},{"h":17,"leads":72,"c":10,"rate":13.9},{"h":18,"leads":81,"c":7,"rate":8.6},{"h":19,"leads":112,"c":12,"rate":10.7},{"h":20,"leads":251,"c":20,"rate":8.0},{"h":21,"leads":176,"c":15,"rate":8.5},{"h":22,"leads":232,"c":37,"rate":15.9},{"h":23,"leads":227,"c":31,"rate":13.7}],"emailType":[{"cat":"Won","B":149,"P":220},{"cat":"Lost","B":283,"P":666},{"cat":"Cold","B":598,"P":1895}],"journey":[{"j":"New","Won":47,"Lost":603,"Cold":1607},{"j":"Visited","Won":26,"Lost":219,"Cold":603},{"j":"Begin Checkout","Won":41,"Lost":61,"Cold":114},{"j":"Purchased","Won":208,"Lost":3,"Cold":3},{"j":"Added To Cart","Won":39,"Lost":49,"Cold":116},{"j":"Not Available","Won":4,"Lost":12,"Cold":49},{"j":"Abondoned Checkout","Won":4,"Lost":2,"Cold":6}],"traffic":[{"src":"Google PPC","Won":153,"Lost":497,"Cold":1039},{"src":"Not a Lead","Won":98,"Lost":187,"Cold":755},{"src":"Google Organic","Won":108,"Lost":211,"Cold":621},{"src":"Not Available","Won":10,"Lost":54,"Cold":83}],"utmTerms":[{"k":"custom logo sign","c":16},{"k":"corporate signage","c":10},{"k":"commercial signage company near me","c":8},{"k":"outdoor building signage","c":8},{"k":"3d signs","c":7},{"k":"custom business sign","c":7},{"k":"storefront sign","c":6},{"k":"storefront signs","c":5},{"k":"custom logo sign for wall","c":3},{"k":"business sign maker near me","c":2},{"k":"custom logo signs for business","c":2},{"k":"building lettering signage","c":2},{"k":"interior office signs","c":2},{"k":"front lit signs","c":2},{"k":"3d logo signs","c":1}],"utmSources":[{"k":"adwords","c":520},{"k":"hs_sms","c":120},{"k":"google-light","c":21},{"k":"EmailORW-1st","c":18},{"k":"copyToPasteBoard","c":14},{"k":"google-channel","c":9},{"k":"google-acrylic","c":4},{"k":"hs_automation","c":4},{"k":"hs_email","c":3},{"k":"trustpilot","c":2},{"k":"chatgpt.com","c":2}],"wonDur":[{"r":"<1d","c":15},{"r":"1-3d","c":35},{"r":"3-7d","c":81},{"r":"1-2wk","c":92},{"r":"2-4wk","c":58},{"r":"1-3mo","c":64},{"r":"3mo+","c":24}],"wonDurStats":{"mean":25.5,"median":9.0},"coldTargeting":{"topStates":[{"k":"Unknown","c":684},{"k":"California","c":162},{"k":"Florida","c":153},{"k":"Texas","c":144},{"k":"New York","c":129},{"k":"Georgia","c":94},{"k":"Illinois","c":87},{"k":"Ohio","c":69},{"k":"Michigan","c":60},{"k":"Pennsylvania","c":52}],"topCountries":[{"k":"United States","c":1812},{"k":"Pakistan","c":509},{"k":"Unknown","c":172},{"k":"Canada","c":2},{"k":"Philippines","c":1},{"k":"United Kingdom","c":1},{"k":"Spain","c":1}],"topSigns":[{"k":"3D Metal back-lit","c":130},{"k":"3D Frontlit","c":104},{"k":"Backlit","c":104},{"k":"Acrylic Storefront Sign","c":97},{"k":"2D Metal/Acrylic","c":81},{"k":"3D Metal Blade Sign","c":66},{"k":"Lightbox Sign","c":44},{"k":"Lightbox","c":28}],"avgQuote":2119,"medQuote":1405,"emailKind":{"Business":598,"Personal":1895}},"lostTargeting":{"topStates":[{"k":"Unknown","c":198},{"k":"California","c":82},{"k":"Texas","c":68},{"k":"Florida","c":64},{"k":"New York","c":49},{"k":"Georgia","c":42},{"k":"Illinois","c":34},{"k":"New Jersey","c":32},{"k":"North Carolina","c":27},{"k":"Virginia","c":26}],"topCountries":[{"k":"United States","c":751},{"k":"Pakistan","c":118},{"k":"Unknown","c":77},{"k":"India","c":1},{"k":"Argentina","c":1},{"k":"Canada","c":1}],"topSigns":[{"k":"2D Metal/Acrylic","c":44},{"k":"3D Metal back-lit","c":44},{"k":"3D Frontlit","c":44},{"k":"Backlit","c":44},{"k":"Acrylic Storefront Sign","c":30},{"k":"3D Metal Blade Sign","c":20},{"k":"Lightbox Sign","c":16},{"k":"Lightbox","c":10}],"avgQuote":2808,"medQuote":1780,"emailKind":{"Business":283,"Personal":666}}},"Signs.Inc":{"name":"Signs.Inc","total":7637,"status":{"Won":827,"Lost":1185,"Cold":5207,"Other":409,"Excluded":9},"stats":{"Won":{"count":827,"avgP":1792,"medP":1250,"minP":0,"maxP":14790,"avgR":1.93,"totRev":1481905,"cpl":16.32,"epl":12.45},"Lost":{"count":1185,"avgP":2625,"medP":1616,"minP":0,"maxP":56439,"avgR":0.49,"totRev":0,"cpl":20.59,"epl":17.3},"Cold":{"count":5207,"avgP":2456,"medP":1631,"minP":0,"maxP":370000,"avgR":0.47,"totRev":0,"cpl":17.03,"epl":13.27}},"countrySales":[{"c":"United States","rev":1383768,"n":776},{"c":"Pakistan","rev":61085,"n":31},{"c":"Unknown","rev":31261,"n":18},{"c":"United Kingdom","rev":5460,"n":1},{"c":"Canada","rev":332,"n":1}],"stateSales":[{"s":"California","rev":137295,"c":89},{"s":"Texas","rev":121346,"c":61},{"s":"Unknown","rev":98137,"c":51},{"s":"Florida","rev":95742,"c":67},{"s":"New York","rev":81808,"c":49},{"s":"Illinois","rev":78840,"c":35},{"s":"North Carolina","rev":61356,"c":24},{"s":"Washington","rev":53708,"c":20},{"s":"Pennsylvania","rev":50973,"c":28},{"s":"Virginia","rev":50653,"c":30},{"s":"Arizona","rev":48767,"c":27},{"s":"Georgia","rev":43562,"c":24},{"s":"Louisiana","rev":42503,"c":17},{"s":"New Jersey","rev":39155,"c":27},{"s":"Tennessee","rev":36478,"c":17},{"s":"Kentucky","rev":32791,"c":9},{"s":"Alabama","rev":30528,"c":17},{"s":"Maryland","rev":29361,"c":19},{"s":"Michigan","rev":27507,"c":14},{"s":"Missouri","rev":24357,"c":13}],"lostStates":[{"s":"Unknown","c":110},{"s":"California","c":109},{"s":"Texas","c":106},{"s":"Florida","c":103},{"s":"New York","c":73},{"s":"Georgia","c":58},{"s":"Illinois","c":46},{"s":"Pennsylvania","c":38},{"s":"New Jersey","c":34},{"s":"Ohio","c":33},{"s":"Michigan","c":32},{"s":"North Carolina","c":30},{"s":"Virginia","c":30},{"s":"Washington","c":29},{"s":"Tennessee","c":24}],"coldStates":[{"s":"Unknown","c":615},{"s":"Texas","c":446},{"s":"California","c":439},{"s":"Florida","c":411},{"s":"New York","c":295},{"s":"Illinois","c":188},{"s":"Georgia","c":178},{"s":"North Carolina","c":166},{"s":"Pennsylvania","c":143},{"s":"Ohio","c":139},{"s":"Michigan","c":137},{"s":"Virginia","c":126},{"s":"New Jersey","c":125},{"s":"Massachusetts","c":116},{"s":"Tennessee","c":108}],"signReq":[{"t":"3D Metal Back-lit","c":718},{"t":"Acrylic Storefront Sign","c":461},{"t":"2D Metal/Acrylic","c":458},{"t":"3D Frontlit","c":403},{"t":"Backlit","c":403},{"t":"Lightbox Sign","c":339},{"t":"3D Metal Blade Sign","c":224},{"t":"Halo lit / 3D Metal Backlit Signs","c":40},{"t":"Flat cut signs / 2D Letter Sign","c":32},{"t":"Push Through / Push-Thru Letters","c":29},{"t":"Face lit / 3D Frontlit Signs","c":25},{"t":"Lightbox / Cabinet Signs","c":25},{"t":"Fabricated / 3D Non-Lit Signs / 3D Metal Letters","c":16}],"signWon":[["3D Metal Back-lit",81],["2D Metal/Acrylic",76],["Acrylic Storefront Sign",37],["3D Frontlit",28],["Backlit",28],["3D Metal Blade Sign",17],["Lightbox Sign",15],["Flat cut signs / 2D Letter Sign",4],["Halo lit / 3D Metal Backlit Signs",2]],"signLost":[["3D Metal Back-lit",95],["Acrylic Storefront Sign",77],["Lightbox Sign",63],["2D Metal/Acrylic",59],["3D Frontlit",54],["Backlit",54],["3D Metal Blade Sign",40],["Halo lit / 3D Metal Backlit Signs",3],["Flat cut signs / 2D Letter Sign",3],["Lightbox / Cabinet Signs",3],["Face lit / 3D Frontlit Signs",2],["Push Through / Push-Thru Letters",1]],"signCold":[["3D Metal Back-lit",406],["Acrylic Storefront Sign",252],["2D Metal/Acrylic",248],["3D Frontlit",245],["Backlit",245],["Lightbox Sign",197],["3D Metal Blade Sign",124],["Lightbox / Cabinet Signs",2],["Face lit / 3D Frontlit Signs",2],["Halo lit / 3D Metal Backlit Signs",1],["Flat cut signs / 2D Letter Sign",1],["Fabricated / 3D Non-Lit Signs / 3D Metal Letters",1]],"signSales":[{"t":"3D Metal Back-lit","rev":133622,"c":81,"avg":1650},{"t":"Acrylic Storefront Sign","rev":94091,"c":37,"avg":2543},{"t":"2D Metal/Acrylic","rev":76289,"c":76,"avg":1004},{"t":"3D Frontlit","rev":64911,"c":28,"avg":2318},{"t":"Backlit","rev":64911,"c":28,"avg":2318},{"t":"Lightbox Sign","rev":46915,"c":15,"avg":3128},{"t":"3D Metal Blade Sign","rev":24398,"c":17,"avg":1435},{"t":"Flat cut signs / 2D Letter Sign","rev":6525,"c":4,"avg":1631},{"t":"Halo lit / 3D Metal Backlit Signs","rev":2926,"c":2,"avg":1463}],"signConv":[{"t":"2D Metal/Acrylic","req":458,"won":76,"rate":16.6},{"t":"Flat cut signs / 2D Letter Sign","req":32,"won":4,"rate":12.5},{"t":"3D Metal Back-lit","req":718,"won":81,"rate":11.3},{"t":"Acrylic Storefront Sign","req":461,"won":37,"rate":8.0},{"t":"3D Metal Blade Sign","req":224,"won":17,"rate":7.6},{"t":"3D Frontlit","req":403,"won":28,"rate":6.9},{"t":"Backlit","req":403,"won":28,"rate":6.9},{"t":"Halo lit / 3D Metal Backlit Signs","req":40,"won":2,"rate":5.0},{"t":"Lightbox Sign","req":339,"won":15,"rate":4.4},{"t":"Push Through / Push-Thru Letters","req":29,"won":0,"rate":0.0},{"t":"Face lit / 3D Frontlit Signs","req":25,"won":0,"rate":0.0},{"t":"Lightbox / Cabinet Signs","req":25,"won":0,"rate":0.0}],"priceDist":[{"r":"$0-500","Won":96,"Lost":85,"Cold":382},{"r":"$500-1K","Won":215,"Lost":204,"Cold":893},{"r":"$1K-2K","Won":298,"Lost":411,"Cold":1945},{"r":"$2K-3K","Won":118,"Lost":210,"Cold":962},{"r":"$3K-5K","Won":54,"Lost":146,"Cold":571},{"r":"$5K-10K","Won":38,"Lost":85,"Cold":320},{"r":"$10K+","Won":8,"Lost":44,"Cold":134}],"priceRange":{"min":0,"max":14790,"mean":1792,"median":1250,"q25":758,"q75":2057},"priceConv":[{"r":"$0-500","total":563,"won":96,"rate":17.1},{"r":"$500-1K","total":1312,"won":215,"rate":16.4},{"r":"$1K-2K","total":2654,"won":298,"rate":11.2},{"r":"$2K-3K","total":1290,"won":118,"rate":9.1},{"r":"$3K-5K","total":771,"won":54,"rate":7.0},{"r":"$5K-10K","total":443,"won":38,"rate":8.6},{"r":"$10K+","total":186,"won":8,"rate":4.3}],"revConv":[{"rev":"0","total":5079,"won":275,"rate":5.4},{"rev":"1","total":1118,"won":187,"rate":16.7},{"rev":"2","total":447,"won":130,"rate":29.1},{"rev":"3","total":238,"won":85,"rate":35.7},{"rev":"4","total":130,"won":48,"rate":36.9},{"rev":"5","total":76,"won":37,"rate":48.7},{"rev":"6","total":40,"won":18,"rate":45.0},{"rev":"7","total":26,"won":12,"rate":46.2},{"rev":"8","total":49,"won":26,"rate":53.1},{"rev":"9","total":5,"won":1,"rate":20.0},{"rev":"10+","total":11,"won":8,"rate":72.7}],"revBeh":[{"m":"0 Rev","Won":275,"Lost":876,"Cold":3928},{"m":"1-2","Won":317,"Lost":248,"Cold":1000},{"m":"3-4","Won":133,"Lost":39,"Cold":196},{"m":"5-9","Won":94,"Lost":22,"Cold":80},{"m":"10+","Won":8,"Lost":0,"Cold":3}],"leadSrc":[{"src":"Google","Won":587,"Lost":939,"Cold":3922},{"src":"Not a Lead","Won":224,"Lost":222,"Cold":1122},{"src":"Not Available","Won":16,"Lost":24,"Cold":163}],"monthly":[{"m":"Aug'24","rev":1775,"c":2,"leads":31},{"m":"Sep'24","rev":33263,"c":9,"leads":97},{"m":"Oct'24","rev":46818,"c":21,"leads":171},{"m":"Nov'24","rev":61252,"c":27,"leads":306},{"m":"Dec'24","rev":93179,"c":51,"leads":399},{"m":"Jan'25","rev":60947,"c":35,"leads":358},{"m":"Feb'25","rev":120209,"c":68,"leads":500},{"m":"Mar'25","rev":156211,"c":80,"leads":588},{"m":"Apr'25","rev":104558,"c":53,"leads":400},{"m":"May'25","rev":85797,"c":39,"leads":444},{"m":"Jun'25","rev":79170,"c":44,"leads":451},{"m":"Jul'25","rev":41163,"c":27,"leads":338},{"m":"Aug'25","rev":74145,"c":44,"leads":464},{"m":"Sep'25","rev":80658,"c":40,"leads":406},{"m":"Oct'25","rev":50065,"c":37,"leads":404},{"m":"Nov'25","rev":94850,"c":63,"leads":421},{"m":"Dec'25","rev":99224,"c":54,"leads":458},{"m":"Jan'26","rev":88261,"c":61,"leads":508},{"m":"Feb'26","rev":61156,"c":46,"leads":509},{"m":"Mar'26","rev":49202,"c":26,"leads":350},{"m":"Apr'26","rev":0,"c":0,"leads":32}],"daily":[{"d":"Mon","leads":964,"c":97,"rev":157445,"rate":10.1},{"d":"Tue","leads":1261,"c":128,"rev":225857,"rate":10.2},{"d":"Wed","leads":1301,"c":146,"rev":219127,"rate":11.2},{"d":"Thu","leads":1235,"c":151,"rev":261966,"rate":12.2},{"d":"Fri","leads":1184,"c":133,"rev":252840,"rate":11.2},{"d":"Sat","leads":902,"c":98,"rev":204676,"rate":10.9},{"d":"Sun","leads":790,"c":74,"rev":159994,"rate":9.4}],"hourly":[{"h":0,"leads":466,"c":60,"rate":12.9},{"h":1,"leads":482,"c":43,"rate":8.9},{"h":2,"leads":500,"c":56,"rate":11.2},{"h":3,"leads":388,"c":42,"rate":10.8},{"h":4,"leads":425,"c":44,"rate":10.4},{"h":5,"leads":383,"c":39,"rate":10.2},{"h":6,"leads":440,"c":41,"rate":9.3},{"h":7,"leads":439,"c":54,"rate":12.3},{"h":8,"leads":332,"c":38,"rate":11.4},{"h":9,"leads":258,"c":25,"rate":9.7},{"h":10,"leads":228,"c":26,"rate":11.4},{"h":11,"leads":238,"c":15,"rate":6.3},{"h":12,"leads":190,"c":14,"rate":7.4},{"h":13,"leads":118,"c":4,"rate":3.4},{"h":14,"leads":135,"c":8,"rate":5.9},{"h":15,"leads":162,"c":10,"rate":6.2},{"h":16,"leads":170,"c":14,"rate":8.2},{"h":17,"leads":180,"c":21,"rate":11.7},{"h":18,"leads":206,"c":28,"rate":13.6},{"h":19,"leads":319,"c":45,"rate":14.1},{"h":20,"leads":336,"c":57,"rate":17.0},{"h":21,"leads":407,"c":51,"rate":12.5},{"h":22,"leads":413,"c":40,"rate":9.7},{"h":23,"leads":422,"c":52,"rate":12.3}],"emailType":[{"cat":"Won","B":346,"P":481},{"cat":"Lost","B":314,"P":868},{"cat":"Cold","B":1295,"P":3908}],"journey":[{"j":"Visited","Won":89,"Lost":724,"Cold":3086},{"j":"New","Won":33,"Lost":314,"Cold":1559},{"j":"Purchased","Won":511,"Lost":0,"Cold":25},{"j":"Begin Checkout","Won":129,"Lost":67,"Cold":235},{"j":"Added To Cart","Won":53,"Lost":37,"Cold":179},{"j":"Not Available","Won":12,"Lost":43,"Cold":123}],"traffic":[{"src":"Google PPC","Won":372,"Lost":606,"Cold":2663},{"src":"Google Organic","Won":250,"Lost":378,"Cold":1436},{"src":"Not a Lead","Won":189,"Lost":178,"Cold":949},{"src":"Not Available","Won":16,"Lost":23,"Cold":159}],"utmTerms":[{"k":"business logo sign","c":54},{"k":"backlit sign","c":24},{"k":"custom business signs outdoor","c":19},{"k":"interior signs for business","c":16},{"k":"commercial lighted signs","c":11},{"k":"exterior signs for business","c":7},{"k":"building lettering signage","c":7},{"k":"retail shop signs","c":6},{"k":"metal signs for business","c":6},{"k":"acrylic business sign","c":5},{"k":"custom lightbox sign","c":4},{"k":"custom backlit logo sign","c":4},{"k":"lighted metal signs","c":3},{"k":"front lit sign","c":3},{"k":"halo signage","c":3}],"utmSources":[{"k":"adwords","c":1876},{"k":"hs_sms","c":36},{"k":"hs_automation","c":17},{"k":"MKT-B","c":14},{"k":"chatgpt.com","c":11},{"k":"copyToPasteBoard","c":3},{"k":"trustpilot","c":2},{"k":"email","c":1},{"k":"yotpo","c":1},{"k":"copilot.com","c":1},{"k":"MKT-A","c":1},{"k":"google","c":1}],"wonDur":[{"r":"<1d","c":53},{"r":"1-3d","c":245},{"r":"3-7d","c":169},{"r":"1-2wk","c":103},{"r":"2-4wk","c":112},{"r":"1-3mo","c":102},{"r":"3mo+","c":43}],"wonDurStats":{"mean":19.9,"median":5.0},"coldTargeting":{"topStates":[{"k":"Unknown","c":615},{"k":"Texas","c":446},{"k":"California","c":439},{"k":"Florida","c":411},{"k":"New York","c":295},{"k":"Illinois","c":188},{"k":"Georgia","c":178},{"k":"North Carolina","c":166},{"k":"Pennsylvania","c":143},{"k":"Ohio","c":139}],"topCountries":[{"k":"United States","c":4594},{"k":"Pakistan","c":389},{"k":"Unknown","c":194},{"k":"Canada","c":9},{"k":"United Kingdom","c":6},{"k":"Germany","c":5},{"k":"Mexico","c":2},{"k":"Australia","c":2}],"topSigns":[{"k":"3D Metal Back-lit","c":406},{"k":"Acrylic Storefront Sign","c":252},{"k":"2D Metal/Acrylic","c":248},{"k":"3D Frontlit","c":245},{"k":"Backlit","c":245},{"k":"Lightbox Sign","c":197},{"k":"3D Metal Blade Sign","c":124},{"k":"Lightbox / Cabinet Signs","c":2},{"k":"Face lit / 3D Frontlit Signs","c":2},{"k":"Halo lit / 3D Metal Backlit Signs","c":1}],"avgQuote":2456,"medQuote":1631,"emailKind":{"Business":1295,"Personal":3908}},"lostTargeting":{"topStates":[{"k":"Unknown","c":110},{"k":"California","c":109},{"k":"Texas","c":106},{"k":"Florida","c":103},{"k":"New York","c":73},{"k":"Georgia","c":58},{"k":"Illinois","c":46},{"k":"Pennsylvania","c":38},{"k":"New Jersey","c":34},{"k":"Ohio","c":33}],"topCountries":[{"k":"United States","c":1075},{"k":"Pakistan","c":78},{"k":"Unknown","c":27},{"k":"Canada","c":3},{"k":"Germany","c":1},{"k":"India","c":1}],"topSigns":[{"k":"3D Metal Back-lit","c":95},{"k":"Acrylic Storefront Sign","c":77},{"k":"Lightbox Sign","c":63},{"k":"2D Metal/Acrylic","c":59},{"k":"3D Frontlit","c":54},{"k":"Backlit","c":54},{"k":"3D Metal Blade Sign","c":40},{"k":"Halo lit / 3D Metal Backlit Signs","c":3},{"k":"Flat cut signs / 2D Letter Sign","c":3},{"k":"Lightbox / Cabinet Signs","c":3}],"avgQuote":2625,"medQuote":1616,"emailKind":{"Business":314,"Personal":868}}},"__ALL__":{"name":"All Projects","total":29770,"status":{"Won":3229,"Lost":6281,"Cold":18737,"Other":1231,"Excluded":292},"stats":{"Won":{"count":3229,"avgP":1591,"medP":1134,"minP":0,"maxP":17870,"avgR":1.89,"totRev":5138238,"cpl":26.48,"epl":31.62},"Lost":{"count":6281,"avgP":2363,"medP":1425,"minP":0,"maxP":77210,"avgR":0.42,"totRev":0,"cpl":31.6,"epl":21.32},"Cold":{"count":18737,"avgP":2225,"medP":1493,"minP":0,"maxP":370000,"avgR":0.42,"totRev":0,"cpl":24.44,"epl":18.13}},"countrySales":[{"c":"United States","rev":4751012,"n":2957},{"c":"Unknown","rev":186352,"n":134},{"c":"Pakistan","rev":165222,"n":92},{"c":"United Kingdom","rev":16498,"n":19},{"c":"Canada","rev":5654,"n":12},{"c":"Colombia","rev":3290,"n":1},{"c":"Germany","rev":2437,"n":3},{"c":"France","rev":1587,"n":3},{"c":"India","rev":1334,"n":1},{"c":"Mexico","rev":1137,"n":1},{"c":"Portugal","rev":1093,"n":1},{"c":"Israel","rev":631,"n":1},{"c":"Spain","rev":587,"n":1},{"c":"Japan","rev":564,"n":1},{"c":"Italy","rev":480,"n":1}],"stateSales":[{"s":"Unknown","rev":958008,"c":613},{"s":"California","rev":451888,"c":317},{"s":"Florida","rev":414859,"c":254},{"s":"Texas","rev":388424,"c":234},{"s":"New York","rev":249973,"c":188},{"s":"Illinois","rev":178132,"c":103},{"s":"New Jersey","rev":154459,"c":115},{"s":"North Carolina","rev":133019,"c":71},{"s":"Georgia","rev":132091,"c":87},{"s":"Virginia","rev":130004,"c":85},{"s":"Arizona","rev":127223,"c":80},{"s":"Pennsylvania","rev":125457,"c":75},{"s":"Washington","rev":117821,"c":65},{"s":"Michigan","rev":104556,"c":60},{"s":"Colorado","rev":96417,"c":66},{"s":"Massachusetts","rev":95178,"c":63},{"s":"Louisiana","rev":88884,"c":36},{"s":"Ohio","rev":83463,"c":55},{"s":"Indiana","rev":80486,"c":50},{"s":"Maryland","rev":80338,"c":48}],"lostStates":[{"s":"Unknown","c":2171},{"s":"California","c":450},{"s":"Florida","c":421},{"s":"Texas","c":411},{"s":"New York","c":286},{"s":"Georgia","c":222},{"s":"Illinois","c":178},{"s":"New Jersey","c":137},{"s":"Virginia","c":119},{"s":"Pennsylvania","c":113},{"s":"North Carolina","c":113},{"s":"Ohio","c":110},{"s":"Michigan","c":107},{"s":"Massachusetts","c":90},{"s":"Washington","c":90}],"coldStates":[{"s":"Unknown","c":5367},{"s":"California","c":1370},{"s":"Florida","c":1279},{"s":"Texas","c":1240},{"s":"New York","c":866},{"s":"Georgia","c":652},{"s":"Illinois","c":559},{"s":"North Carolina","c":457},{"s":"Pennsylvania","c":412},{"s":"Ohio","c":408},{"s":"New Jersey","c":382},{"s":"Michigan","c":375},{"s":"Virginia","c":351},{"s":"Massachusetts","c":343},{"s":"Arizona","c":322}],"signReq":[{"t":"3D Metal Back-lit","c":1586},{"t":"3D Frontlit","c":1055},{"t":"Backlit","c":1055},{"t":"2D Metal/Acrylic","c":696},{"t":"Lightbox Sign","c":695},{"t":"Acrylic Storefront Sign","c":612},{"t":"2D Letter Sign","c":553},{"t":"Acrylic Front-lit","c":372},{"t":"3D Metal Blade Sign","c":320},{"t":"Blade Sign","c":219},{"t":"3D Metal back-lit","c":208},{"t":"3D Metal Backlit","c":140},{"t":"3D METAL BACKLIT","c":111},{"t":"Flat Cut Letters","c":101},{"t":"Lightbox","c":99}],"signWon":[["3D Metal Back-lit",249],["2D Metal/Acrylic",108],["2D Letter Sign",107],["3D Frontlit",99],["Backlit",99],["Acrylic Storefront Sign",47],["Lightbox Sign",38],["Acrylic Front-lit",31],["3D Metal Blade Sign",24],["3D Metal back-lit",24],["Flat Cut Letters",21],["3D Metal Backlit",20]],"signLost":[["3D Metal Back-lit",240],["3D Frontlit",211],["Backlit",211],["Lightbox Sign",163],["2D Metal/Acrylic",112],["Acrylic Storefront Sign",107],["2D Letter Sign",84],["3D Metal Blade Sign",60],["Acrylic Front-lit",57],["3D Metal Back-Lit",57],["Acrylic Face-Lit",52],["Flat Cut Letters",49]],"signCold":[["3D Metal Back-lit",822],["3D Frontlit",581],["Backlit",581],["Lightbox Sign",369],["Acrylic Storefront Sign",349],["2D Metal/Acrylic",334],["2D Letter Sign",264],["Acrylic Front-lit",211],["3D Metal Blade Sign",190],["3D Metal back-lit",130],["Blade Sign",126],["3D Metal Backlit",69]],"signSales":[{"t":"3D Metal Back-lit","rev":347959,"c":249,"avg":1397},{"t":"3D Frontlit","rev":188247,"c":99,"avg":1901},{"t":"Backlit","rev":188247,"c":99,"avg":1901},{"t":"2D Metal/Acrylic","rev":112671,"c":108,"avg":1043},{"t":"Acrylic Storefront Sign","rev":111788,"c":47,"avg":2378},{"t":"Lightbox Sign","rev":99509,"c":38,"avg":2619},{"t":"2D Letter Sign","rev":82763,"c":107,"avg":773},{"t":"Acrylic Front-lit","rev":56547,"c":31,"avg":1824},{"t":"3D Metal back-lit","rev":34745,"c":24,"avg":1448},{"t":"3D Metal Blade Sign","rev":30432,"c":24,"avg":1268},{"t":"Flat Cut Letters","rev":19975,"c":21,"avg":951},{"t":"3D Metal Backlit","rev":19593,"c":20,"avg":980},{"t":"Blade Sign","rev":17765,"c":14,"avg":1269},{"t":"3D Sign","rev":15053,"c":12,"avg":1254},{"t":"3D METAL BACKLIT","rev":13200,"c":7,"avg":1886}],"signConv":[{"t":"2D Letter Sign","req":553,"won":107,"rate":19.3},{"t":"3D Metal Back-lit","req":1586,"won":249,"rate":15.7},{"t":"2D Metal/Acrylic","req":696,"won":108,"rate":15.5},{"t":"3D Metal Backlit","req":140,"won":20,"rate":14.3},{"t":"3D Metal back-lit","req":208,"won":24,"rate":11.5},{"t":"3D Frontlit","req":1055,"won":99,"rate":9.4},{"t":"Backlit","req":1055,"won":99,"rate":9.4},{"t":"Acrylic Front-lit","req":372,"won":31,"rate":8.3},{"t":"Acrylic Storefront Sign","req":612,"won":47,"rate":7.7},{"t":"3D Metal Blade Sign","req":320,"won":24,"rate":7.5},{"t":"Blade Sign","req":219,"won":14,"rate":6.4},{"t":"Lightbox Sign","req":695,"won":38,"rate":5.5}],"priceDist":[{"r":"$0-500","Won":539,"Lost":1180,"Cold":2602},{"r":"$500-1K","Won":863,"Lost":997,"Cold":3260},{"r":"$1K-2K","Won":1101,"Lost":1825,"Cold":6336},{"r":"$2K-3K","Won":378,"Lost":949,"Cold":3079},{"r":"$3K-5K","Won":206,"Lost":700,"Cold":1936},{"r":"$5K-10K","Won":116,"Lost":410,"Cold":1091},{"r":"$10K+","Won":26,"Lost":220,"Cold":433}],"priceRange":{"min":0,"max":17870,"mean":1591,"median":1134,"q25":655,"q75":1884},"priceConv":[{"r":"$0-500","total":4321,"won":539,"rate":12.5},{"r":"$500-1K","total":5120,"won":863,"rate":16.9},{"r":"$1K-2K","total":9262,"won":1101,"rate":11.9},{"r":"$2K-3K","total":4406,"won":378,"rate":8.6},{"r":"$3K-5K","total":2842,"won":206,"rate":7.2},{"r":"$5K-10K","total":1617,"won":116,"rate":7.2},{"r":"$10K+","total":679,"won":26,"rate":3.8}],"revConv":[{"rev":"0","total":20618,"won":1176,"rate":5.7},{"rev":"1","total":3956,"won":681,"rate":17.2},{"rev":"2","total":1644,"won":485,"rate":29.5},{"rev":"3","total":793,"won":287,"rate":36.2},{"rev":"4","total":473,"won":211,"rate":44.6},{"rev":"5","total":256,"won":126,"rate":49.2},{"rev":"6","total":183,"won":87,"rate":47.5},{"rev":"7","total":101,"won":56,"rate":55.4},{"rev":"8","total":146,"won":69,"rate":47.3},{"rev":"9","total":23,"won":16,"rate":69.6},{"rev":"10+","total":54,"won":35,"rate":64.8}],"revBeh":[{"m":"0 Rev","Won":1176,"Lost":4812,"Cold":14630},{"m":"1-2","Won":1166,"Lost":1205,"Cold":3229},{"m":"3-4","Won":498,"Lost":184,"Cold":584},{"m":"5-9","Won":354,"Lost":78,"Cold":277},{"m":"10+","Won":35,"Lost":2,"Cold":17}],"leadSrc":[{"src":"Google","Won":1892,"Lost":4125,"Cold":11648},{"src":"Not a Lead","Won":1182,"Lost":1835,"Cold":6117},{"src":"Not Available","Won":154,"Lost":306,"Cold":926},{"src":"FaceBook","Won":1,"Lost":8,"Cold":26},{"src":"Instagram","Won":0,"Lost":2,"Cold":14},{"src":"Bing","Won":0,"Lost":4,"Cold":6},{"src":"Live Chat","Won":0,"Lost":1,"Cold":0}],"monthly":[{"m":"Feb'24","rev":0,"c":4,"leads":122},{"m":"Mar'24","rev":7236,"c":88,"leads":595},{"m":"Apr'24","rev":43702,"c":63,"leads":680},{"m":"May'24","rev":42147,"c":29,"leads":468},{"m":"Jun'24","rev":65587,"c":33,"leads":628},{"m":"Jul'24","rev":121973,"c":62,"leads":602},{"m":"Aug'24","rev":62733,"c":45,"leads":570},{"m":"Sep'24","rev":146666,"c":66,"leads":575},{"m":"Oct'24","rev":234077,"c":129,"leads":1045},{"m":"Nov'24","rev":223185,"c":125,"leads":1099},{"m":"Dec'24","rev":279978,"c":150,"leads":1072},{"m":"Jan'25","rev":287390,"c":155,"leads":1470},{"m":"Feb'25","rev":297548,"c":181,"leads":1330},{"m":"Mar'25","rev":333022,"c":190,"leads":1574},{"m":"Apr'25","rev":314972,"c":196,"leads":1631},{"m":"May'25","rev":253806,"c":152,"leads":1607},{"m":"Jun'25","rev":208415,"c":118,"leads":1372},{"m":"Jul'25","rev":262181,"c":141,"leads":1517},{"m":"Aug'25","rev":299028,"c":151,"leads":1585},{"m":"Sep'25","rev":293952,"c":167,"leads":1611},{"m":"Oct'25","rev":287577,"c":199,"leads":1432},{"m":"Nov'25","rev":219993,"c":167,"leads":1166},{"m":"Dec'25","rev":262799,"c":172,"leads":1347},{"m":"Jan'26","rev":256980,"c":186,"leads":1510},{"m":"Feb'26","rev":195174,"c":171,"leads":1619},{"m":"Mar'26","rev":138116,"c":89,"leads":1451},{"m":"Apr'26","rev":0,"c":0,"leads":89}],"daily":[{"d":"Mon","leads":3801,"c":401,"rev":615960,"rate":10.5},{"d":"Tue","leads":5128,"c":538,"rev":821577,"rate":10.5},{"d":"Wed","leads":5052,"c":572,"rev":848380,"rate":11.3},{"d":"Thu","leads":5016,"c":549,"rev":898311,"rate":10.9},{"d":"Fri","leads":4655,"c":520,"rev":889950,"rate":11.2},{"d":"Sat","leads":3435,"c":372,"rev":628511,"rate":10.8},{"d":"Sun","leads":2683,"c":277,"rev":435549,"rate":10.3}],"hourly":[{"h":0,"leads":1849,"c":207,"rate":11.2},{"h":1,"leads":1923,"c":213,"rate":11.1},{"h":2,"leads":1791,"c":211,"rate":11.8},{"h":3,"leads":1572,"c":169,"rate":10.8},{"h":4,"leads":1505,"c":164,"rate":10.9},{"h":5,"leads":1206,"c":116,"rate":9.6},{"h":6,"leads":1226,"c":135,"rate":11.0},{"h":7,"leads":1233,"c":156,"rate":12.7},{"h":8,"leads":1154,"c":127,"rate":11.0},{"h":9,"leads":1080,"c":102,"rate":9.4},{"h":10,"leads":1212,"c":132,"rate":10.9},{"h":11,"leads":836,"c":60,"rate":7.2},{"h":12,"leads":705,"c":45,"rate":6.4},{"h":13,"leads":424,"c":22,"rate":5.2},{"h":14,"leads":530,"c":32,"rate":6.0},{"h":15,"leads":1021,"c":75,"rate":7.3},{"h":16,"leads":902,"c":73,"rate":8.1},{"h":17,"leads":627,"c":62,"rate":9.9},{"h":18,"leads":733,"c":86,"rate":11.7},{"h":19,"leads":1128,"c":154,"rate":13.7},{"h":20,"leads":1941,"c":242,"rate":12.5},{"h":21,"leads":1622,"c":188,"rate":11.6},{"h":22,"leads":1738,"c":217,"rate":12.5},{"h":23,"leads":1812,"c":241,"rate":13.3}],"emailType":[{"cat":"Won","B":1435,"P":1793},{"cat":"Lost","B":1848,"P":4430},{"cat":"Cold","B":5085,"P":13635}],"journey":[{"j":"New","Won":364,"Lost":3469,"Cold":9361},{"j":"Visited","Won":169,"Lost":1542,"Cold":4832},{"j":"Not Available","Won":369,"Lost":856,"Cold":3196},{"j":"Purchased","Won":1676,"Lost":7,"Cold":59},{"j":"Begin Checkout","Won":354,"Lost":200,"Cold":590},{"j":"Added To Cart","Won":260,"Lost":147,"Cold":545},{"j":"Abandoned Cart","Won":12,"Lost":32,"Cold":104},{"j":"Added to cart","Won":13,"Lost":22,"Cold":25}],"traffic":[{"src":"Google PPC","Won":1177,"Lost":2209,"Cold":6620},{"src":"Google Organic","Won":919,"Lost":2139,"Cold":5677},{"src":"Not a Lead","Won":980,"Lost":1613,"Cold":5479},{"src":"Not Available","Won":152,"Lost":306,"Cold":914},{"src":"FaceBook","Won":1,"Lost":8,"Cold":26},{"src":"Instagram","Won":0,"Lost":2,"Cold":14},{"src":"Bing","Won":0,"Lost":4,"Cold":6},{"src":"checkmate","Won":0,"Lost":0,"Cold":1}],"utmTerms":[{"k":"backlit sign","c":121},{"k":"corporate signage","c":56},{"k":"business logo sign","c":56},{"k":"logo signs for business","c":55},{"k":"3d signs","c":46},{"k":"sign design","c":38},{"k":"custom logo sign","c":27},{"k":"signmakerz","c":26},{"k":"interior signs for business","c":20},{"k":"custom business signs outdoor","c":19},{"k":"custom backlit signage","c":17},{"k":"company signs","c":17},{"k":"storefront signs","c":16},{"k":"acrylic sign","c":16},{"k":"exterior signs for business","c":16}],"utmSources":[{"k":"adwords","c":6247},{"k":"hs_sms","c":166},{"k":"copyToPasteBoard","c":46},{"k":"hs_automation","c":39},{"k":"google","c":22},{"k":"google-light","c":21},{"k":"Followup","c":19},{"k":"EmailORW-1st","c":18},{"k":"chatgpt.com","c":17},{"k":"MKT-B","c":14},{"k":"EmailM2nd","c":14},{"k":"referral","c":11},{"k":"google-channel","c":9},{"k":"ProposalEmail","c":8},{"k":"hs_email","c":6}],"wonDur":[{"r":"<1d","c":326},{"r":"1-3d","c":659},{"r":"3-7d","c":622},{"r":"1-2wk","c":484},{"r":"2-4wk","c":462},{"r":"1-3mo","c":447},{"r":"3mo+","c":229}],"wonDurStats":{"mean":25.4,"median":7.0},"coldTargeting":{"topStates":[{"k":"Unknown","c":5367},{"k":"California","c":1370},{"k":"Florida","c":1279},{"k":"Texas","c":1240},{"k":"New York","c":866},{"k":"Georgia","c":652},{"k":"Illinois","c":559},{"k":"North Carolina","c":457},{"k":"Pennsylvania","c":412},{"k":"Ohio","c":408}],"topCountries":[{"k":"United States","c":15697},{"k":"Pakistan","c":1468},{"k":"Unknown","c":1009},{"k":"United Kingdom","c":299},{"k":"Germany","c":75},{"k":"Canada","c":42},{"k":"Sweden","c":33},{"k":"France","c":21}],"topSigns":[{"k":"3D Metal Back-lit","c":822},{"k":"3D Frontlit","c":581},{"k":"Backlit","c":581},{"k":"Lightbox Sign","c":369},{"k":"Acrylic Storefront Sign","c":349},{"k":"2D Metal/Acrylic","c":334},{"k":"2D Letter Sign","c":264},{"k":"Acrylic Front-lit","c":211},{"k":"3D Metal Blade Sign","c":190},{"k":"3D Metal back-lit","c":130}],"avgQuote":2225,"medQuote":1493,"emailKind":{"Business":5085,"Personal":13635}},"lostTargeting":{"topStates":[{"k":"Unknown","c":2171},{"k":"California","c":450},{"k":"Florida","c":421},{"k":"Texas","c":411},{"k":"New York","c":286},{"k":"Georgia","c":222},{"k":"Illinois","c":178},{"k":"New Jersey","c":137},{"k":"Virginia","c":119},{"k":"Pennsylvania","c":113}],"topCountries":[{"k":"United States","c":5276},{"k":"Unknown","c":465},{"k":"Pakistan","c":319},{"k":"United Kingdom","c":63},{"k":"Canada","c":33},{"k":"South Africa","c":31},{"k":"India","c":22},{"k":"Philippines","c":13}],"topSigns":[{"k":"3D Metal Back-lit","c":240},{"k":"3D Frontlit","c":211},{"k":"Backlit","c":211},{"k":"Lightbox Sign","c":163},{"k":"2D Metal/Acrylic","c":112},{"k":"Acrylic Storefront Sign","c":107},{"k":"2D Letter Sign","c":84},{"k":"3D Metal Blade Sign","c":60},{"k":"Acrylic Front-lit","c":57},{"k":"3D Metal Back-Lit","c":57}],"avgQuote":2363,"medQuote":1425,"emailKind":{"Business":1848,"Personal":4430}}}};

const PK = Object.keys(PD).filter(k => k !== "__ALL__");
const ALL_KEY = "__ALL__";

// Theme
const T = {
  w: "#22c55e", l: "#f43f5e", c: "#eab308", o: "#06b6d4",
  p: "#8b5cf6", p2: "#a78bfa", a: "#f472b6",
  bg: "#07090f", cd: "#0f1320", cd2: "#1a1f2e",
  tx: "#f5f6fa", t2: "#8b91a4", bd: "#2a3142",
  bl: "#3b82f6", or: "#f97316", pk: "#ec4899",
  grad1: "#8b5cf6", grad2: "#06b6d4"
};

const PC = {
  "QuickSignage.com": "#818cf8",
  "Signs.Inc":        "#06b6d4",
  "SignMakerz.com":   "#22c55e",
  "Signage.inc":      "#a78bfa",
  "Signize.us":       "#f97316",
  "Signage.com":      "#ec4899"
};

const BUCKET_COLORS = { Won: T.w, Lost: T.l, Cold: T.c, Other: T.o, Excluded: T.t2 };

const fmt$ = n => {
  if (n == null || isNaN(n)) return "$0";
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  return `$${Math.round(n).toLocaleString()}`;
};
const fmtN = n => {
  if (n == null || isNaN(n)) return "0";
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
  return Math.round(n).toLocaleString();
};
const pct = (a, b) => (b ? `${((a / b) * 100).toFixed(1)}%` : "—");

const HR = ["12a","1a","2a","3a","4a","5a","6a","7a","8a","9a","10a","11a",
            "12p","1p","2p","3p","4p","5p","6p","7p","8p","9p","10p","11p"];

// ============================================================================
// Shared UI primitives
// ============================================================================

const KPI = ({ label, value, sub, color = T.p, trend }) => (
  <div style={{
    background: `linear-gradient(155deg, ${T.cd} 0%, ${T.cd2}aa 100%)`,
    border: `1px solid ${T.bd}66`, borderRadius: 14, padding: "16px 18px",
    flex: 1, minWidth: 150, borderLeft: `3px solid ${color}`,
    position: "relative", overflow: "hidden"
  }}>
    <div style={{
      position: "absolute", top: 0, right: 0, width: 60, height: 60,
      background: `radial-gradient(circle at top right, ${color}22, transparent 70%)`
    }} />
    <div style={{
      fontSize: 9.5, color: T.t2, textTransform: "uppercase",
      letterSpacing: 1.3, marginBottom: 6, fontFamily: "'JetBrains Mono', monospace",
      fontWeight: 600
    }}>{label}</div>
    <div style={{
      fontSize: 24, fontWeight: 800, color: T.tx,
      fontFamily: "'Sora', sans-serif", lineHeight: 1.1, letterSpacing: -0.5
    }}>{value}</div>
    {sub && <div style={{
      fontSize: 10, color: trend === "up" ? T.w : trend === "down" ? T.l : color,
      marginTop: 6, fontWeight: 600
    }}>{sub}</div>}
  </div>
);

const SectionHeader = ({ num, title, desc }) => (
  <div style={{ marginTop: 34, marginBottom: 14 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <span style={{
        background: `linear-gradient(135deg, ${T.p}, ${T.grad2})`,
        color: "#fff", width: 26, height: 26, borderRadius: 7,
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        fontSize: 10, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace",
        boxShadow: `0 4px 12px ${T.p}44`
      }}>{num}</span>
      <h2 style={{
        margin: 0, fontSize: 15, fontWeight: 700, color: T.tx,
        fontFamily: "'Sora', sans-serif", letterSpacing: -0.3
      }}>{title}</h2>
    </div>
    {desc && <p style={{
      margin: "4px 0 0 36px", fontSize: 10.5, color: T.t2, lineHeight: 1.5
    }}>{desc}</p>}
  </div>
);

const Card = ({ children, accent, style }) => (
  <div style={{
    background: T.cd, border: `1px solid ${T.bd}44`, borderRadius: 12,
    padding: 16, position: "relative",
    ...(accent ? { borderTop: `2px solid ${accent}` } : {}),
    ...(style || {})
  }}>{children}</div>
);

const CardTitle = ({ children, hint }) => (
  <div style={{ marginBottom: 10 }}>
    <div style={{
      fontSize: 10, fontWeight: 600, color: T.tx,
      textTransform: "uppercase", letterSpacing: 1.1,
      fontFamily: "'JetBrains Mono', monospace"
    }}>{children}</div>
    {hint && <div style={{ fontSize: 9.5, color: T.t2, marginTop: 2 }}>{hint}</div>}
  </div>
);

const Badge = ({ children, tone = "info" }) => {
  const c = { info: T.o, success: T.w, warning: T.c, danger: T.l, neutral: T.t2 }[tone];
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      padding: "3px 7px", background: `${c}15`, border: `1px solid ${c}44`,
      borderRadius: 4, fontSize: 9, color: c, fontWeight: 600,
      fontFamily: "'JetBrains Mono', monospace", letterSpacing: 0.3
    }}>
      <span style={{ width: 4, height: 4, borderRadius: "50%", background: c }} />
      {children}
    </span>
  );
};

const TT = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: T.bg, border: `1px solid ${T.bd}`, borderRadius: 7,
      padding: "7px 10px", fontSize: 10,
      boxShadow: "0 8px 24px rgba(0,0,0,0.5)"
    }}>
      {label && <div style={{ color: T.tx, fontWeight: 700, marginBottom: 4 }}>{label}</div>}
      {payload.map((p, i) => (
        <div key={i} style={{
          color: p.color, display: "flex", gap: 10,
          justifyContent: "space-between", marginBottom: 1
        }}>
          <span>{p.name}:</span>
          <span style={{ fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>
            {typeof p.value === "number" && p.value >= 500 && p.name?.toLowerCase().includes("rev")
              ? fmt$(p.value)
              : typeof p.value === "number"
                ? p.value.toLocaleString()
                : p.value}
          </span>
        </div>
      ))}
    </div>
  );
};

const Table = ({ headers, rows, maxH }) => (
  <div style={{ overflowX: "auto", maxHeight: maxH, overflowY: maxH ? "auto" : undefined }}>
    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 10.5 }}>
      <thead>
        <tr>
          {headers.map((h, i) => (
            <th key={i} style={{
              padding: "6px 8px", textAlign: i === 0 ? "left" : "right",
              color: T.t2, borderBottom: `1px solid ${T.bd}66`,
              fontWeight: 700, fontFamily: "'JetBrains Mono', monospace",
              fontSize: 9, letterSpacing: 0.5, textTransform: "uppercase",
              position: maxH ? "sticky" : undefined, top: 0, background: T.cd, zIndex: 1
            }}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, ri) => (
          <tr key={ri} style={{ background: ri % 2 === 0 ? "transparent" : `${T.cd2}55` }}>
            {row.map((cell, ci) => (
              <td key={ci} style={{
                padding: "6px 8px", textAlign: ci === 0 ? "left" : "right",
                color: ci === 0 ? T.tx : T.t2, borderBottom: `1px solid ${T.bd}22`,
                fontFamily: ci > 0 ? "'JetBrains Mono', monospace" : "inherit",
                fontSize: 10.5
              }}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

// Merge multiple projects' per-category arrays by a key field
function mergeByKey(items, keyField, mode = "sum") {
  const out = {};
  items.forEach(it => {
    const k = it[keyField];
    if (k == null) return;
    if (!out[k]) out[k] = { ...it };
    else {
      Object.keys(it).forEach(f => {
        if (f === keyField) return;
        if (typeof it[f] === "number") {
          out[k][f] = (out[k][f] || 0) + it[f];
        }
      });
    }
  });
  return Object.values(out);
}

// Aggregate PD across multiple project keys
function aggregateSelected(selectedKeys) {
  if (selectedKeys.length === 1) return PD[selectedKeys[0]];
  if (selectedKeys.length === PK.length) return PD[ALL_KEY];

  const projects = selectedKeys.map(k => PD[k]);
  const agg = { name: selectedKeys.join(" + "), total: 0 };

  agg.status = { Won: 0, Lost: 0, Cold: 0, Other: 0, Excluded: 0 };
  projects.forEach(p => {
    agg.total += p.total;
    Object.keys(agg.status).forEach(k => { agg.status[k] += (p.status?.[k] || 0); });
  });

  // Stats: weighted averages
  agg.stats = {};
  ["Won","Lost","Cold"].forEach(b => {
    let count = 0, avgP_w = 0, avgR_w = 0, totRev = 0, cplSum = 0, eplSum = 0;
    projects.forEach(p => {
      const s = p.stats?.[b]; if (!s) return;
      count += s.count;
      avgP_w += (s.avgP || 0) * s.count;
      avgR_w += (s.avgR || 0) * s.count;
      totRev += s.totRev || 0;
      cplSum += (s.cpl || 0) * s.count;
      eplSum += (s.epl || 0) * s.count;
    });
    agg.stats[b] = {
      count, totRev,
      avgP: count ? Math.round(avgP_w / count) : 0,
      avgR: count ? +(avgR_w / count).toFixed(2) : 0,
      cpl: count ? +(cplSum / count).toFixed(2) : 0,
      epl: count ? +(eplSum / count).toFixed(2) : 0,
      medP: projects[0]?.stats?.[b]?.medP || 0
    };
  });

  // Aggregate array fields
  const arrayFields = ["countrySales","stateSales","lostStates","coldStates",
                       "signReq","signSales","priceDist","priceConv","revConv",
                       "revBeh","leadSrc","monthly","daily","hourly","emailType",
                       "journey","traffic","utmTerms","utmSources","wonDur"];
  const keyMap = {
    countrySales: "c", stateSales: "s", lostStates: "s", coldStates: "s",
    signReq: "t", signSales: "t", priceDist: "r", priceConv: "r",
    revConv: "rev", revBeh: "m", leadSrc: "src", monthly: "m",
    daily: "d", hourly: "h", emailType: "cat", journey: "j",
    traffic: "src", utmTerms: "k", utmSources: "k", wonDur: "r"
  };
  arrayFields.forEach(f => {
    const all = [];
    projects.forEach(p => { if (Array.isArray(p[f])) all.push(...p[f]); });
    const merged = mergeByKey(all, keyMap[f]);
    // sort sensibly
    if (["countrySales","stateSales","signSales"].includes(f))
      merged.sort((a,b) => (b.rev || 0) - (a.rev || 0));
    else if (f === "monthly") merged.sort((a,b) => a.m.localeCompare(b.m));
    else if (f === "hourly") merged.sort((a,b) => a.h - b.h);
    else if (f !== "daily" && f !== "priceDist" && f !== "priceConv" && f !== "wonDur" && f !== "revBeh" && f !== "revConv")
      merged.sort((a,b) => (b.c || b.Won || b.total || 0) - (a.c || a.Won || a.total || 0));
    agg[f] = merged;
  });

  // signWon / signLost / signCold: arrays of [name, count]
  ["signWon","signLost","signCold"].forEach(f => {
    const m = {};
    projects.forEach(p => {
      (p[f] || []).forEach(([n,c]) => { m[n] = (m[n] || 0) + c; });
    });
    agg[f] = Object.entries(m).sort((a,b) => b[1] - a[1]).slice(0, 12);
  });

  // signConv: compute from signReq + signWon totals
  const reqMap = {}; agg.signReq.forEach(s => { reqMap[s.t] = s.c; });
  const wonMap = {}; agg.signWon.forEach(([t,c]) => { wonMap[t] = c; });
  agg.signConv = Object.keys(reqMap).filter(t => reqMap[t] >= 5).map(t => ({
    t, req: reqMap[t], won: wonMap[t] || 0,
    rate: +(100 * (wonMap[t] || 0) / reqMap[t]).toFixed(1)
  })).sort((a,b) => b.rate - a.rate);

  // priceRange: use highest total revenue project's values (approximate)
  agg.priceRange = projects[0].priceRange;

  // wonDurStats: weighted by won counts
  let durMean = 0, durMed = 0, wCount = 0;
  projects.forEach(p => {
    const s = p.stats?.Won?.count || 0;
    durMean += (p.wonDurStats?.mean || 0) * s;
    durMed += (p.wonDurStats?.median || 0) * s;
    wCount += s;
  });
  agg.wonDurStats = {
    mean: wCount ? +(durMean / wCount).toFixed(1) : 0,
    median: wCount ? +(durMed / wCount).toFixed(1) : 0
  };

  // coldTargeting / lostTargeting: merge top arrays
  ["coldTargeting","lostTargeting"].forEach(k => {
    const tgt = { topStates: [], topCountries: [], topSigns: [],
                  emailKind: { Business: 0, Personal: 0 },
                  avgQuote: 0, medQuote: 0 };
    const sMap = {}, cMap = {}, gMap = {};
    let aqSum = 0, aqW = 0;
    projects.forEach(p => {
      const t = p[k]; if (!t) return;
      (t.topStates || []).forEach(x => { sMap[x.k] = (sMap[x.k] || 0) + x.c; });
      (t.topCountries || []).forEach(x => { cMap[x.k] = (cMap[x.k] || 0) + x.c; });
      (t.topSigns || []).forEach(x => { gMap[x.k] = (gMap[x.k] || 0) + x.c; });
      tgt.emailKind.Business += t.emailKind?.Business || 0;
      tgt.emailKind.Personal += t.emailKind?.Personal || 0;
      const cnt = (p.status?.[k === "coldTargeting" ? "Cold" : "Lost"]) || 0;
      aqSum += (t.avgQuote || 0) * cnt;
      aqW += cnt;
    });
    tgt.topStates    = Object.entries(sMap).map(([k,c])=>({k,c})).sort((a,b)=>b.c-a.c).slice(0,12);
    tgt.topCountries = Object.entries(cMap).map(([k,c])=>({k,c})).sort((a,b)=>b.c-a.c).slice(0,10);
    tgt.topSigns     = Object.entries(gMap).map(([k,c])=>({k,c})).sort((a,b)=>b.c-a.c).slice(0,10);
    tgt.avgQuote = aqW ? Math.round(aqSum / aqW) : 0;
    tgt.medQuote = projects[0][k]?.medQuote || 0;
    agg[k] = tgt;
  });

  return agg;
}

// ============================================================================
// TAB COMPONENTS
// ============================================================================

// ----- OVERVIEW -----
function OverviewTab({ D, isAll }) {
  const won = D.stats?.Won || {};
  const lost = D.stats?.Lost || {};
  const cold = D.stats?.Cold || {};
  const statusData = [
    { name: "Won",  value: D.status?.Won || 0,  color: T.w },
    { name: "Lost", value: D.status?.Lost || 0, color: T.l },
    { name: "Cold", value: D.status?.Cold || 0, color: T.c },
    { name: "Other/Active", value: D.status?.Other || 0, color: T.o }
  ];
  const totalActionable = statusData.slice(0,3).reduce((a,b) => a + b.value, 0);
  const conv = totalActionable ? 100 * (D.status?.Won || 0) / totalActionable : 0;

  return (
    <>
      <SectionHeader num="1"
        title="Lead Funnel at a Glance"
        desc="Won / Lost / Cold / Other buckets. Cold = explicit Cold status OR any active-status lead 60+ days old." />

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 12 }}>
        <KPI label="Total Leads" value={fmtN(D.total)} sub={`Across ${isAll ? PK.length : 1} project${isAll?"s":""}`} color={T.p} />
        <KPI label="Won Deals" value={fmtN(won.count || 0)} sub={`${pct(won.count, totalActionable)} conversion`} color={T.w} trend="up"/>
        <KPI label="Won Revenue" value={fmt$(won.totRev || 0)} sub={`${fmt$(won.avgP || 0)} avg deal`} color={T.w} />
        <KPI label="Lost Leads" value={fmtN(lost.count || 0)} sub={`${fmt$(lost.avgP || 0)} avg quote`} color={T.l} />
        <KPI label="Cold Leads" value={fmtN(cold.count || 0)} sub="Re-engagement target" color={T.c} />
        <KPI label="Active Pipeline" value={fmtN(D.status?.Other || 0)} sub="< 60 days, still open" color={T.o} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Card accent={T.p}>
          <CardTitle hint="Share of leads by bucket">Lead Distribution</CardTitle>
          <ResponsiveContainer width="100%" height={230}>
            <PieChart>
              <Pie data={statusData} dataKey="value" nameKey="name"
                cx="50%" cy="50%" innerRadius={55} outerRadius={90}
                stroke="none">
                {statusData.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Pie>
              <Tooltip content={<TT/>} />
              <Legend wrapperStyle={{ fontSize: 10, paddingTop: 8 }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card accent={T.w}>
          <CardTitle hint="Core stats per bucket">Won / Lost / Cold Snapshot</CardTitle>
          <Table
            headers={["Bucket","Count","Avg Quote","Median","Avg Rev","Call%","Email%"]}
            rows={[
              ["Won", fmtN(won.count||0), fmt$(won.avgP||0), fmt$(won.medP||0), (won.avgR||0).toFixed(2), (won.cpl||0).toFixed(1)+"%", (won.epl||0).toFixed(1)+"%"],
              ["Lost", fmtN(lost.count||0), fmt$(lost.avgP||0), fmt$(lost.medP||0), (lost.avgR||0).toFixed(2), (lost.cpl||0).toFixed(1)+"%", (lost.epl||0).toFixed(1)+"%"],
              ["Cold", fmtN(cold.count||0), fmt$(cold.avgP||0), fmt$(cold.medP||0), (cold.avgR||0).toFixed(2), (cold.cpl||0).toFixed(1)+"%", (cold.epl||0).toFixed(1)+"%"]
            ]}
          />
        </Card>
      </div>

      <SectionHeader num="2" title="Won Lead Core Metrics"
        desc="The critical metrics for the Won cohort — answers the 'avg quoted price of won leads' question directly." />
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <KPI label="Avg Won Quote" value={fmt$(won.avgP||0)} sub={`Median ${fmt$(won.medP||0)}`} color={T.w} />
        <KPI label="Won Price Range" value={`${fmt$(D.priceRange?.min||0)} → ${fmt$(D.priceRange?.max||0)}`} sub={`Q25 ${fmt$(D.priceRange?.q25||0)} · Q75 ${fmt$(D.priceRange?.q75||0)}`} color={T.w}/>
        <KPI label="Avg Revisions" value={(won.avgR||0).toFixed(2)} sub="Per won deal" color={T.p2}/>
        <KPI label="Close Velocity" value={`${D.wonDurStats?.median||0}d`} sub={`Avg ${D.wonDurStats?.mean||0} days`} color={T.o}/>
        <KPI label="Call Connect %" value={`${(won.cpl||0).toFixed(1)}%`} sub={`vs Cold: ${(cold.cpl||0).toFixed(1)}%`} color={T.w}/>
        <KPI label="Email Engaged %" value={`${(won.epl||0).toFixed(1)}%`} sub={`vs Cold: ${(cold.epl||0).toFixed(1)}%`} color={T.w}/>
      </div>

      {isAll && (
        <>
          <SectionHeader num="3" title="Per-Project Performance"
            desc="Leaderboard across all six projects. Sorted by Won revenue." />
          <Card>
            <Table
              headers={["Project","Total","Won","Lost","Cold","Other","Conv%","Revenue","Avg Deal"]}
              rows={PK.map(k => {
                const d = PD[k], s = d.stats?.Won || {};
                const actionable = (d.status?.Won||0) + (d.status?.Lost||0) + (d.status?.Cold||0);
                return [k,
                  fmtN(d.total),
                  fmtN(d.status?.Won||0),
                  fmtN(d.status?.Lost||0),
                  fmtN(d.status?.Cold||0),
                  fmtN(d.status?.Other||0),
                  pct(d.status?.Won||0, actionable),
                  fmt$(s.totRev||0),
                  fmt$(s.avgP||0)
                ];
              }).sort((a,b) => {
                // sort by raw revenue number — reparse
                const rn = (s) => parseFloat(String(s).replace(/[$,MK]/g,"")) * (String(s).includes("M")?1e6:String(s).includes("K")?1e3:1);
                return rn(b[7]) - rn(a[7]);
              })}
            />
          </Card>
        </>
      )}
    </>
  );
}

// ----- WON INSIGHTS -----
function WonTab({ D }) {
  const won = D.stats?.Won || {};
  const hData = (D.hourly || []).map(h => ({ h: HR[h.h] || String(h.h), Won: h.c, Leads: h.leads, Rate: h.rate }));
  const bestHour = [...(D.hourly || [])].filter(h => h.leads >= 10).sort((a,b) => b.rate - a.rate)[0];
  const bestDay = [...(D.daily || [])].sort((a,b) => b.c - a.c)[0];

  return (
    <>
      <SectionHeader num="4" title="Avg Quote Value for Won Leads"
        desc={`Across the selected projects, the average quoted price of Won deals is ${fmt$(won.avgP||0)} (median ${fmt$(won.medP||0)}). This is the sweet-spot anchor for ad pricing.`} />
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <KPI label="Avg Quoted Price (Won)" value={fmt$(won.avgP||0)} sub={`Median ${fmt$(won.medP||0)}`} color={T.w}/>
        <KPI label="Q25 → Q75 Range" value={`${fmt$(D.priceRange?.q25||0)} – ${fmt$(D.priceRange?.q75||0)}`} sub="Middle 50% of won deals" color={T.p2}/>
        <KPI label="Min / Max Won" value={`${fmt$(D.priceRange?.min||0)} / ${fmt$(D.priceRange?.max||0)}`} sub="Range of realised deals" color={T.o}/>
        <KPI label="Total Won Revenue" value={fmt$(won.totRev||0)} sub={`${won.count||0} deals`} color={T.w}/>
      </div>

      <SectionHeader num="5" title="When Leads Get Won — Day & Hour Patterns"
        desc={bestDay && bestHour ? `Best conversion day: ${bestDay.d} (${bestDay.rate}% win rate). Best conversion hour: ${bestHour ? HR[bestHour.h] : "—"} (${bestHour?.rate}% win rate).` : ""} />

      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 12 }}>
        <Card accent={T.w}>
          <CardTitle hint="Leads arriving by hour (all) vs. won deals closing">Hourly Pattern</CardTitle>
          <ResponsiveContainer width="100%" height={230}>
            <ComposedChart data={hData}>
              <defs>
                <linearGradient id="hG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={T.w} stopOpacity={0.5}/>
                  <stop offset="100%" stopColor={T.w} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={T.bd + "33"} />
              <XAxis dataKey="h" tick={{ fill: T.t2, fontSize: 8 }} />
              <YAxis yAxisId="l" tick={{ fill: T.t2, fontSize: 9 }} />
              <YAxis yAxisId="r" orientation="right" tick={{ fill: T.t2, fontSize: 9 }} unit="%"/>
              <Tooltip content={<TT/>} />
              <Legend wrapperStyle={{ fontSize: 9 }}/>
              <Area yAxisId="l" type="monotone" dataKey="Leads" name="Total Leads" stroke={T.t2} fill={T.t2+"22"} strokeWidth={1}/>
              <Bar yAxisId="l" dataKey="Won" name="Won Deals" fill="url(#hG)" stroke={T.w} strokeWidth={1.5} />
              <Line yAxisId="r" type="monotone" dataKey="Rate" name="Win %" stroke={T.c} strokeWidth={2} dot={false}/>
            </ComposedChart>
          </ResponsiveContainer>
        </Card>

        <Card accent={T.p}>
          <CardTitle hint="Weekday distribution of won leads">Day of Week</CardTitle>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={D.daily||[]}>
              <CartesianGrid strokeDasharray="3 3" stroke={T.bd + "33"} />
              <XAxis dataKey="d" tick={{ fill: T.t2, fontSize: 10 }}/>
              <YAxis yAxisId="l" tick={{ fill: T.t2, fontSize: 9 }}/>
              <YAxis yAxisId="r" orientation="right" tick={{ fill: T.t2, fontSize: 9 }} unit="%"/>
              <Tooltip content={<TT/>}/>
              <Legend wrapperStyle={{ fontSize: 9 }}/>
              <Bar yAxisId="l" dataKey="c" name="Won" fill={T.w} radius={[3,3,0,0]}/>
              <Bar yAxisId="l" dataKey="leads" name="Total" fill={T.t2} opacity={0.25} radius={[3,3,0,0]}/>
              <Line yAxisId="r" type="monotone" dataKey="rate" name="Win %" stroke={T.c} strokeWidth={2}/>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <SectionHeader num="6" title="Most Common Sign Types in Won Deals"
        desc="The sign products that actually close — rank by Won count and by revenue." />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Card accent={T.w}>
          <CardTitle hint="Ranked by number of won deals">Top Won Signs</CardTitle>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={(D.signWon||[]).map(([t,c])=>({t,c})).slice(0,10)} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke={T.bd + "33"}/>
              <XAxis type="number" tick={{ fill: T.t2, fontSize: 9 }}/>
              <YAxis type="category" dataKey="t" tick={{ fill: T.tx, fontSize: 9 }} width={140}/>
              <Tooltip content={<TT/>}/>
              <Bar dataKey="c" name="Won" fill={T.w} radius={[0,4,4,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card accent={T.p}>
          <CardTitle hint="Conversion rate by sign type (≥5 requests)">Which Signs Convert Best</CardTitle>
          <Table
            maxH={260}
            headers={["Sign Type","Req","Won","Win %"]}
            rows={(D.signConv||[]).slice(0,12).map(s => [
              s.t, fmtN(s.req), fmtN(s.won),
              <Badge key="r" tone={s.rate>=20?"success":s.rate>=10?"warning":"danger"}>{s.rate.toFixed(1)}%</Badge>
            ])}
          />
        </Card>
      </div>

      <SectionHeader num="7" title="Revenue by Sign Type (Won)"
        desc="Where the money actually comes from — revenue, volume and average deal by sign type." />
      <Card>
        <ResponsiveContainer width="100%" height={280}>
          <ComposedChart data={(D.signSales||[]).slice(0,10)}>
            <CartesianGrid strokeDasharray="3 3" stroke={T.bd + "33"}/>
            <XAxis dataKey="t" tick={{ fill: T.t2, fontSize: 8 }} angle={-15} textAnchor="end" height={70}/>
            <YAxis yAxisId="l" tick={{ fill: T.t2, fontSize: 9 }} tickFormatter={v=>fmt$(v)}/>
            <YAxis yAxisId="r" orientation="right" tick={{ fill: T.t2, fontSize: 9 }}/>
            <Tooltip content={<TT/>}/>
            <Legend wrapperStyle={{ fontSize: 9 }}/>
            <Bar yAxisId="l" dataKey="rev" name="Revenue" fill={T.w} radius={[4,4,0,0]}/>
            <Bar yAxisId="r" dataKey="c"   name="Deals" fill={T.p} radius={[4,4,0,0]}/>
            <Line yAxisId="l" type="monotone" dataKey="avg" name="Avg Deal" stroke={T.c} strokeWidth={2} dot={{r:3}}/>
          </ComposedChart>
        </ResponsiveContainer>
      </Card>
    </>
  );
}


// ----- LOST LEAD TARGETING -----
function LostTab({ D }) {
  const lost = D.stats?.Lost || {};
  const won = D.stats?.Won || {};
  const priceGap = (lost.avgP || 0) - (won.avgP || 0);

  return (
    <>
      <SectionHeader num="8" title="Lost Lead Profile — Who Didn't Buy"
        desc={`${fmtN(lost.count||0)} leads are flagged Lost. Their avg quote ($${fmtN(lost.avgP||0)}) is ${priceGap>0?`$${fmtN(priceGap)} higher`:`$${fmtN(Math.abs(priceGap))} lower`} than Won avg — strong pricing-objection signal if higher.`} />

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 12 }}>
        <KPI label="Lost Leads" value={fmtN(lost.count||0)} sub={`${pct(lost.count, (won.count||0)+(lost.count||0)+( D.stats?.Cold?.count||0))} of actionable`} color={T.l}/>
        <KPI label="Avg Quote (Lost)" value={fmt$(lost.avgP||0)} sub={priceGap>0 ? `${fmt$(priceGap)} above Won avg`:`Below Won avg`} color={T.l} trend={priceGap>0?"up":"down"}/>
        <KPI label="Median Quote (Lost)" value={fmt$(lost.medP||0)} sub="Mid-point quoted" color={T.l}/>
        <KPI label="Avg Revisions (Lost)" value={(lost.avgR||0).toFixed(2)} sub={`Won: ${(won.avgR||0).toFixed(2)}`} color={T.p2}/>
        <KPI label="Email Engaged %" value={`${(lost.epl||0).toFixed(1)}%`} sub={`Won: ${(won.epl||0).toFixed(1)}%`} color={T.l}/>
      </div>

      <SectionHeader num="9" title="Lost Lead Geography — Where to Retarget"
        desc="Top states/countries for Lost leads. These are geos with real intent who didn't close." />
      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 12 }}>
        <Card accent={T.l}>
          <CardTitle hint="Top US states for Lost leads — reclamation territory">Lost Leads by State</CardTitle>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={(D.lostStates||D.lostTargeting?.topStates||[]).slice(0,12)} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke={T.bd + "33"}/>
              <XAxis type="number" tick={{ fill: T.t2, fontSize: 9 }}/>
              <YAxis type="category" dataKey={(D.lostStates?D.lostStates:D.lostTargeting?.topStates?"k":"s")} tick={{ fill: T.tx, fontSize: 9 }} width={120}/>
              <Tooltip content={<TT/>}/>
              <Bar dataKey={D.lostStates?"c":"c"} name="Lost Leads" fill={T.l} radius={[0,4,4,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card accent={T.l}>
          <CardTitle hint="Country breakdown of Lost leads">Lost by Country</CardTitle>
          <Table
            headers={["Country", "Lost Leads"]}
            rows={(D.lostTargeting?.topCountries||[]).map(x => [x.k, fmtN(x.c)])}
          />
        </Card>
      </div>

      <SectionHeader num="10" title="Lost Lead Sign Types & Price Bands"
        desc="Product-level and budget-level signals — what to offer these leads in win-back ads." />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Card accent={T.l}>
          <CardTitle hint="Signs most quoted but not sold">Most Quoted Signs (Lost)</CardTitle>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={(D.signLost||[]).map(([t,c])=>({t,c})).slice(0,10)} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke={T.bd+"33"}/>
              <XAxis type="number" tick={{ fill: T.t2, fontSize: 9 }}/>
              <YAxis type="category" dataKey="t" tick={{ fill: T.tx, fontSize: 9 }} width={140}/>
              <Tooltip content={<TT/>}/>
              <Bar dataKey="c" name="Lost" fill={T.l} radius={[0,4,4,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card accent={T.l}>
          <CardTitle hint="Price-band conversion rates — where we lose most">Price Band Conversion</CardTitle>
          <ResponsiveContainer width="100%" height={260}>
            <ComposedChart data={D.priceConv||[]}>
              <CartesianGrid strokeDasharray="3 3" stroke={T.bd+"33"}/>
              <XAxis dataKey="r" tick={{ fill: T.t2, fontSize: 9 }}/>
              <YAxis yAxisId="l" tick={{ fill: T.t2, fontSize: 9 }}/>
              <YAxis yAxisId="r" orientation="right" tick={{ fill: T.t2, fontSize: 9 }} unit="%"/>
              <Tooltip content={<TT/>}/>
              <Legend wrapperStyle={{ fontSize: 9 }}/>
              <Bar yAxisId="l" dataKey="total" name="Total Leads" fill={T.t2} opacity={0.35} radius={[3,3,0,0]}/>
              <Bar yAxisId="l" dataKey="won" name="Won" fill={T.w} radius={[3,3,0,0]}/>
              <Line yAxisId="r" type="monotone" dataKey="rate" name="Win %" stroke={T.c} strokeWidth={2}/>
            </ComposedChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <SectionHeader num="11" title="Lost vs Won — Head to Head"
        desc="Side-by-side comparison on the levers that move deals: revisions, price, engagement." />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Card>
          <CardTitle hint="How revision count predicts winning">Revisions → Conversion</CardTitle>
          <ResponsiveContainer width="100%" height={220}>
            <ComposedChart data={D.revConv||[]}>
              <CartesianGrid strokeDasharray="3 3" stroke={T.bd+"33"}/>
              <XAxis dataKey="rev" tick={{ fill: T.t2, fontSize: 9 }}/>
              <YAxis yAxisId="l" tick={{ fill: T.t2, fontSize: 9 }}/>
              <YAxis yAxisId="r" orientation="right" tick={{ fill: T.t2, fontSize: 9 }} unit="%"/>
              <Tooltip content={<TT/>}/>
              <Legend wrapperStyle={{ fontSize: 9 }}/>
              <Bar yAxisId="l" dataKey="total" name="Leads at N revs" fill={T.t2} opacity={0.3}/>
              <Bar yAxisId="l" dataKey="won" name="Won" fill={T.w}/>
              <Line yAxisId="r" type="monotone" dataKey="rate" name="Win %" stroke={T.c} strokeWidth={2}/>
            </ComposedChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <CardTitle hint="Won/Lost/Cold distribution across revision buckets">Revision Behavior by Bucket</CardTitle>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={D.revBeh||[]}>
              <CartesianGrid strokeDasharray="3 3" stroke={T.bd+"33"}/>
              <XAxis dataKey="m" tick={{ fill: T.t2, fontSize: 9 }}/>
              <YAxis tick={{ fill: T.t2, fontSize: 9 }}/>
              <Tooltip content={<TT/>}/>
              <Legend wrapperStyle={{ fontSize: 9 }}/>
              <Bar dataKey="Won"  stackId="a" fill={T.w} radius={[0,0,0,0]}/>
              <Bar dataKey="Lost" stackId="a" fill={T.l} />
              <Bar dataKey="Cold" stackId="a" fill={T.c} radius={[3,3,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div style={{
        marginTop: 16, padding: 18,
        background: `linear-gradient(135deg, ${T.l}14, ${T.l}05)`,
        border: `1px solid ${T.l}44`, borderRadius: 12
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <span style={{ fontSize: 16 }}>🎯</span>
          <h3 style={{ margin: 0, color: T.tx, fontSize: 14, fontFamily: "'Sora', sans-serif" }}>
            Lost-Lead Ad Targeting Recipe
          </h3>
        </div>
        <ul style={{ margin: "6px 0 0 0", paddingLeft: 20, fontSize: 11, lineHeight: 1.9, color: T.tx }}>
          <li><b style={{color:T.l}}>Geo:</b> Target the top 5 states shown above — each has 100+ Lost leads with documented intent.</li>
          <li><b style={{color:T.l}}>Price framing:</b> Lost avg quote is {fmt$(lost.avgP||0)}. Run ads framed below {fmt$(Math.round((lost.avgP||1500)*0.8))} — remove the sticker-shock objection.</li>
          <li><b style={{color:T.l}}>Product:</b> Lead with {D.signLost?.[0]?.[0] || "top sign type"} and {D.signLost?.[1]?.[0] || "second sign"} — these are the most-quoted-but-rejected items.</li>
          <li><b style={{color:T.l}}>Hook:</b> "Financing / payment plan / bulk discount" offers, since Lost cohort skews toward higher quotes.</li>
          <li><b style={{color:T.l}}>Revision pitch:</b> Lost avg = {(lost.avgR||0).toFixed(2)} revisions vs Won = {(won.avgR||0).toFixed(2)}. Offer "free redesigns" explicitly in the ad.</li>
        </ul>
      </div>
    </>
  );
}

// ----- COLD LEAD TARGETING -----
function ColdTab({ D }) {
  const cold = D.stats?.Cold || {};
  const won = D.stats?.Won || {};
  const ct = D.coldTargeting || {};

  return (
    <>
      <SectionHeader num="12" title="Cold Lead Profile — Who Went Dark"
        desc={`${fmtN(cold.count||0)} leads are Cold — either explicitly marked Cold or sitting 60+ days in New/Open/In-Progress status. The biggest re-engagement opportunity.`} />

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 12 }}>
        <KPI label="Cold Leads" value={fmtN(cold.count||0)} sub="Full re-engagement pool" color={T.c}/>
        <KPI label="Avg Quote (Cold)" value={fmt$(cold.avgP||0)} sub={`Median ${fmt$(cold.medP||0)}`} color={T.c}/>
        <KPI label="Business Emails" value={fmtN(ct.emailKind?.Business||0)} sub={`${pct(ct.emailKind?.Business||0, (ct.emailKind?.Business||0)+(ct.emailKind?.Personal||0))} of cold`} color={T.p}/>
        <KPI label="Avg Revisions (Cold)" value={(cold.avgR||0).toFixed(2)} sub={`Won: ${(won.avgR||0).toFixed(2)} — low engagement`} color={T.c}/>
        <KPI label="Email Engaged %" value={`${(cold.epl||0).toFixed(1)}%`} sub={`Won: ${(won.epl||0).toFixed(1)}%`} color={T.c}/>
      </div>

      <SectionHeader num="13" title="Cold Geography — Where to Re-Activate"
        desc="Cold lead concentration by state. These are warm intent pools that have gone quiet — perfect re-targeting inventory." />
      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 12 }}>
        <Card accent={T.c}>
          <CardTitle hint="Top states for Cold leads (excluding Unknown)">Cold Leads by State</CardTitle>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={(D.coldStates||ct.topStates||[]).filter(x => (x.s||x.k) !== "Unknown").slice(0,12)} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke={T.bd + "33"}/>
              <XAxis type="number" tick={{ fill: T.t2, fontSize: 9 }}/>
              <YAxis type="category" dataKey={D.coldStates?"s":"k"} tick={{ fill: T.tx, fontSize: 9 }} width={120}/>
              <Tooltip content={<TT/>}/>
              <Bar dataKey="c" name="Cold Leads" fill={T.c} radius={[0,4,4,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card accent={T.c}>
          <CardTitle hint="Country distribution">Cold by Country</CardTitle>
          <Table
            headers={["Country","Cold Leads"]}
            rows={(ct.topCountries||[]).map(x => [x.k, fmtN(x.c)])}
          />
        </Card>
      </div>

      <SectionHeader num="14" title="Cold Sign Type Preferences"
        desc="Which products these dormant leads were interested in — use these to craft targeted win-back creatives." />

      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 12 }}>
        <Card accent={T.c}>
          <CardTitle hint="What products cold leads wanted most">Cold Lead Sign Interest</CardTitle>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={(D.signCold||[]).map(([t,c])=>({t,c})).slice(0,10)} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke={T.bd + "33"}/>
              <XAxis type="number" tick={{ fill: T.t2, fontSize: 9 }}/>
              <YAxis type="category" dataKey="t" tick={{ fill: T.tx, fontSize: 9 }} width={140}/>
              <Tooltip content={<TT/>}/>
              <Bar dataKey="c" name="Cold Leads" fill={T.c} radius={[0,4,4,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card accent={T.p}>
          <CardTitle hint="Business vs Personal email split of Cold leads">Cold Lead Email Type</CardTitle>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={[
                { name: "Business", value: ct.emailKind?.Business || 0, color: T.p },
                { name: "Personal", value: ct.emailKind?.Personal || 0, color: T.o }
              ]} dataKey="value" nameKey="name" cx="50%" cy="50%"
                innerRadius={55} outerRadius={95}
                label={(e) => `${e.name}: ${e.value.toLocaleString()}`}
                stroke="none">
                <Cell fill={T.p}/>
                <Cell fill={T.o}/>
              </Pie>
              <Tooltip content={<TT/>}/>
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <SectionHeader num="15" title="Cold vs Won Price Distribution"
        desc="Price bands where Cold leads got stuck — vs where Won deals concentrate. The sweet spot is obvious." />
      <Card>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={D.priceDist||[]}>
            <CartesianGrid strokeDasharray="3 3" stroke={T.bd+"33"}/>
            <XAxis dataKey="r" tick={{ fill: T.t2, fontSize: 10 }}/>
            <YAxis tick={{ fill: T.t2, fontSize: 9 }}/>
            <Tooltip content={<TT/>}/>
            <Legend wrapperStyle={{ fontSize: 10 }}/>
            <Bar dataKey="Won"  fill={T.w} radius={[3,3,0,0]}/>
            <Bar dataKey="Lost" fill={T.l} radius={[3,3,0,0]}/>
            <Bar dataKey="Cold" fill={T.c} radius={[3,3,0,0]}/>
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <div style={{
        marginTop: 16, padding: 18,
        background: `linear-gradient(135deg, ${T.c}14, ${T.c}05)`,
        border: `1px solid ${T.c}44`, borderRadius: 12
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <span style={{ fontSize: 16 }}>❄️</span>
          <h3 style={{ margin: 0, color: T.tx, fontSize: 14, fontFamily: "'Sora', sans-serif" }}>
            Cold-Lead Ad Targeting Recipe
          </h3>
        </div>
        <ul style={{ margin: "6px 0 0 0", paddingLeft: 20, fontSize: 11, lineHeight: 1.9, color: T.tx }}>
          <li><b style={{color:T.c}}>Audience size:</b> {fmtN(cold.count||0)} contactable cold leads — upload to Meta/Google custom audience.</li>
          <li><b style={{color:T.c}}>Geo focus:</b> {(D.coldStates||ct.topStates||[]).filter(x=>(x.s||x.k)!=="Unknown").slice(0,5).map(x=>x.s||x.k).join(", ")} — the top-5 concentration states.</li>
          <li><b style={{color:T.c}}>Creative hook:</b> "Still thinking about your sign?" with product = {(D.signCold||[])[0]?.[0] || "top cold-lead sign"}.</li>
          <li><b style={{color:T.c}}>Budget anchor:</b> Cold median quote is {fmt$(cold.medP||0)}. Show "starting at {fmt$(Math.round((cold.medP||1500)*0.6))}" offers to break price inertia.</li>
          <li><b style={{color:T.c}}>B2B vs B2C split:</b> {ct.emailKind?.Business||0} business-email leads deserve LinkedIn ads; {ct.emailKind?.Personal||0} personal deserve Meta/Google Display.</li>
          <li><b style={{color:T.c}}>Low revision count ({(cold.avgR||0).toFixed(2)} avg) = they never engaged.</b> Lead with a strong visual / free mockup offer to re-open conversation.</li>
        </ul>
      </div>
    </>
  );
}


// ----- REVENUE & TIME SERIES -----
function RevenueTab({ D }) {
  const monthly = D.monthly || [];
  const last12 = monthly.slice(-12);
  return (
    <>
      <SectionHeader num="16" title="Monthly Revenue & Deal Flow"
        desc="Won revenue and deal count over time — the top-line time series." />
      <Card accent={T.w}>
        <ResponsiveContainer width="100%" height={280}>
          <ComposedChart data={monthly}>
            <defs>
              <linearGradient id="revG" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={T.w} stopOpacity={0.4}/>
                <stop offset="95%" stopColor={T.w} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={T.bd + "33"}/>
            <XAxis dataKey="m" tick={{ fill: T.t2, fontSize: 9 }} angle={-30} textAnchor="end" height={45}/>
            <YAxis yAxisId="l" tick={{ fill: T.t2, fontSize: 9 }} tickFormatter={v => fmt$(v)}/>
            <YAxis yAxisId="r" orientation="right" tick={{ fill: T.t2, fontSize: 9 }}/>
            <Tooltip content={<TT/>}/>
            <Legend wrapperStyle={{ fontSize: 10 }}/>
            <Area yAxisId="l" type="monotone" dataKey="rev" name="Revenue" stroke={T.w} fill="url(#revG)" strokeWidth={2}/>
            <Bar yAxisId="r" dataKey="c" name="Won Deals" fill={T.p} opacity={0.7} radius={[3,3,0,0]}/>
            <Line yAxisId="r" type="monotone" dataKey="leads" name="Total Leads" stroke={T.o} strokeWidth={1.5} dot={false}/>
          </ComposedChart>
        </ResponsiveContainer>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Card accent={T.p}>
          <CardTitle hint="Weekday performance breakdown">Daily Revenue & Win Rate</CardTitle>
          <ResponsiveContainer width="100%" height={230}>
            <ComposedChart data={D.daily || []}>
              <CartesianGrid strokeDasharray="3 3" stroke={T.bd + "33"}/>
              <XAxis dataKey="d" tick={{ fill: T.t2, fontSize: 10 }}/>
              <YAxis yAxisId="l" tick={{ fill: T.t2, fontSize: 9 }} tickFormatter={v=>fmt$(v)}/>
              <YAxis yAxisId="r" orientation="right" tick={{ fill: T.t2, fontSize: 9 }} unit="%"/>
              <Tooltip content={<TT/>}/>
              <Legend wrapperStyle={{ fontSize: 9 }}/>
              <Bar yAxisId="l" dataKey="rev" name="Revenue" fill={T.p} radius={[4,4,0,0]}/>
              <Line yAxisId="r" type="monotone" dataKey="rate" name="Win %" stroke={T.c} strokeWidth={2}/>
            </ComposedChart>
          </ResponsiveContainer>
        </Card>

        <Card accent={T.o}>
          <CardTitle hint="Distribution of Won deal quoted amounts">Won Price Distribution</CardTitle>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={(D.priceDist || []).map(x => ({r: x.r, Won: x.Won}))}>
              <CartesianGrid strokeDasharray="3 3" stroke={T.bd + "33"}/>
              <XAxis dataKey="r" tick={{ fill: T.t2, fontSize: 9 }}/>
              <YAxis tick={{ fill: T.t2, fontSize: 9 }}/>
              <Tooltip content={<TT/>}/>
              <Bar dataKey="Won" name="Won" fill={T.w} radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <SectionHeader num="17" title="Deal Velocity — How Long to Close"
        desc={`Median close time is ${D.wonDurStats?.median||0} days (mean ${D.wonDurStats?.mean||0}). Distribution of time-to-close for Won deals.`} />
      <Card>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={D.wonDur || []}>
            <CartesianGrid strokeDasharray="3 3" stroke={T.bd + "33"}/>
            <XAxis dataKey="r" tick={{ fill: T.t2, fontSize: 10 }}/>
            <YAxis tick={{ fill: T.t2, fontSize: 9 }}/>
            <Tooltip content={<TT/>}/>
            <Bar dataKey="c" name="Won Deals" fill={T.p} radius={[4,4,0,0]}/>
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </>
  );
}

// ----- GEOGRAPHY -----
function GeoTab({ D }) {
  return (
    <>
      <SectionHeader num="18" title="Revenue by Country"
        desc="Where won-deal revenue comes from geographically." />
      <Card accent={T.w}>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={(D.countrySales || []).slice(0, 10)} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke={T.bd + "33"}/>
            <XAxis type="number" tick={{ fill: T.t2, fontSize: 9 }} tickFormatter={v=>fmt$(v)}/>
            <YAxis type="category" dataKey="c" tick={{ fill: T.tx, fontSize: 10 }} width={110}/>
            <Tooltip content={<TT/>}/>
            <Legend wrapperStyle={{ fontSize: 9 }}/>
            <Bar dataKey="rev" name="Revenue" fill={T.w} radius={[0, 4, 4, 0]}/>
            <Bar dataKey="n"   name="Deals" fill={T.p} opacity={0.7} radius={[0, 4, 4, 0]}/>
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <SectionHeader num="19" title="Revenue by State (Won)"
        desc="US state-level revenue and deal count. Use this to plan regional ad spend." />
      <Card accent={T.p}>
        <ResponsiveContainer width="100%" height={420}>
          <BarChart data={(D.stateSales || []).slice(0, 18)} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke={T.bd + "33"}/>
            <XAxis type="number" tick={{ fill: T.t2, fontSize: 9 }} tickFormatter={v=>fmt$(v)}/>
            <YAxis type="category" dataKey="s" tick={{ fill: T.tx, fontSize: 9 }} width={130}/>
            <Tooltip content={<TT/>}/>
            <Legend wrapperStyle={{ fontSize: 9 }}/>
            <Bar dataKey="rev" name="Revenue" fill={T.p2} radius={[0, 4, 4, 0]}/>
            <Bar dataKey="c"   name="Deals"   fill={T.o} opacity={0.7} radius={[0, 4, 4, 0]}/>
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <SectionHeader num="20" title="Won vs Lost vs Cold — Top 10 State Overlap"
        desc="States where all three buckets are hot. Highest ad-targeting value is where Lost/Cold are big AND Won is proven." />
      <Card>
        <Table
          headers={["State","Won Revenue","Won Deals","Lost Leads","Cold Leads","Ad Value"]}
          rows={(() => {
            const wonMap = {}, lostMap = {}, coldMap = {};
            (D.stateSales || []).forEach(s => { wonMap[s.s] = { rev: s.rev, c: s.c }; });
            (D.lostStates || D.lostTargeting?.topStates || []).forEach(s => {
              const k = s.s || s.k;
              lostMap[k] = s.c;
            });
            (D.coldStates || D.coldTargeting?.topStates || []).forEach(s => {
              const k = s.s || s.k;
              coldMap[k] = s.c;
            });
            const all = new Set([...Object.keys(wonMap), ...Object.keys(lostMap), ...Object.keys(coldMap)]);
            const rows = [...all].filter(s => s !== "Unknown").map(s => ({
              s, rev: wonMap[s]?.rev || 0, won: wonMap[s]?.c || 0,
              lost: lostMap[s] || 0, cold: coldMap[s] || 0
            })).map(r => ({ ...r, value: r.won * 2 + r.lost + r.cold * 0.5 }))
               .sort((a, b) => b.value - a.value).slice(0, 12);
            return rows.map(r => [
              r.s, fmt$(r.rev), fmtN(r.won), fmtN(r.lost), fmtN(r.cold),
              <Badge key="v" tone={r.value > 200 ? "success" : r.value > 80 ? "warning" : "neutral"}>
                {r.value > 200 ? "High" : r.value > 80 ? "Medium" : "Low"}
              </Badge>
            ]);
          })()}
        />
      </Card>
    </>
  );
}

// ----- SOURCES & UTM -----
function SourcesTab({ D }) {
  return (
    <>
      <SectionHeader num="21" title="Lead Source & Traffic Breakdown"
        desc="Where leads come from — and which channels convert." />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Card accent={T.p}>
          <CardTitle hint="Lead source split across Won/Lost/Cold">Lead Source × Bucket</CardTitle>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={D.leadSrc || []}>
              <CartesianGrid strokeDasharray="3 3" stroke={T.bd + "33"}/>
              <XAxis dataKey="src" tick={{ fill: T.t2, fontSize: 9 }}/>
              <YAxis tick={{ fill: T.t2, fontSize: 9 }}/>
              <Tooltip content={<TT/>}/>
              <Legend wrapperStyle={{ fontSize: 9 }}/>
              <Bar dataKey="Won"  fill={T.w} radius={[3,3,0,0]}/>
              <Bar dataKey="Lost" fill={T.l} radius={[3,3,0,0]}/>
              <Bar dataKey="Cold" fill={T.c} radius={[3,3,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card accent={T.o}>
          <CardTitle hint="Traffic source breakdown (PPC vs Organic vs Social)">Traffic Sources</CardTitle>
          <Table
            headers={["Source","Won","Lost","Cold","Win %"]}
            rows={(D.traffic || []).map(t => {
              const tot = t.Won + t.Lost + t.Cold;
              return [t.src, fmtN(t.Won), fmtN(t.Lost), fmtN(t.Cold), pct(t.Won, tot)];
            })}
          />
        </Card>
      </div>

      <SectionHeader num="22" title="Top UTM Keywords (Won Leads)"
        desc="Keywords that actually converted. Scale these in paid search; pull low-performers." />
      <Card accent={T.w}>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={(D.utmTerms || []).slice(0, 12)} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke={T.bd + "33"}/>
            <XAxis type="number" tick={{ fill: T.t2, fontSize: 9 }}/>
            <YAxis type="category" dataKey="k" tick={{ fill: T.tx, fontSize: 9 }} width={180}/>
            <Tooltip content={<TT/>}/>
            <Bar dataKey="c" name="Won with Keyword" fill={T.w} radius={[0, 4, 4, 0]}/>
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <SectionHeader num="23" title="UTM Sources Overview"
        desc="All UTM sources that generated leads — scale top, audit bottom." />
      <Card>
        <Table
          headers={["UTM Source","Leads"]}
          rows={(D.utmSources || []).slice(0, 12).map(u => [u.k, fmtN(u.c)])}
        />
      </Card>

      <SectionHeader num="24" title="Journey Stage by Bucket"
        desc="Where each bucket typically stalls in the funnel." />
      <Card accent={T.p2}>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={D.journey || []}>
            <CartesianGrid strokeDasharray="3 3" stroke={T.bd + "33"}/>
            <XAxis dataKey="j" tick={{ fill: T.t2, fontSize: 9 }}/>
            <YAxis tick={{ fill: T.t2, fontSize: 9 }}/>
            <Tooltip content={<TT/>}/>
            <Legend wrapperStyle={{ fontSize: 9 }}/>
            <Bar dataKey="Won"  stackId="a" fill={T.w}/>
            <Bar dataKey="Lost" stackId="a" fill={T.l}/>
            <Bar dataKey="Cold" stackId="a" fill={T.c}/>
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <SectionHeader num="25" title="Email Type — Business vs Personal"
        desc="Business emails have meaningfully different conversion patterns vs personal. Use for channel selection." />
      <Card>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={(D.emailType || []).map(e => ({ cat: e.cat, Business: e.B, Personal: e.P }))}>
            <CartesianGrid strokeDasharray="3 3" stroke={T.bd + "33"}/>
            <XAxis dataKey="cat" tick={{ fill: T.t2, fontSize: 10 }}/>
            <YAxis tick={{ fill: T.t2, fontSize: 9 }}/>
            <Tooltip content={<TT/>}/>
            <Legend wrapperStyle={{ fontSize: 9 }}/>
            <Bar dataKey="Business" fill={T.p} radius={[3,3,0,0]}/>
            <Bar dataKey="Personal" fill={T.o} radius={[3,3,0,0]}/>
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </>
  );
}

// ----- EXPORTS & INSIGHTS -----
function InsightsTab({ D, isAll }) {
  const won = D.stats?.Won || {};
  const lost = D.stats?.Lost || {};
  const cold = D.stats?.Cold || {};

  return (
    <>
      <SectionHeader num="26" title="Executive Summary"
        desc={isAll ? "Portfolio-wide takeaways" : "Findings for the selected project(s)"} />

      <div style={{
        padding: 20,
        background: `linear-gradient(135deg, ${T.p}14, ${T.o}14)`,
        border: `1px solid ${T.p}33`, borderRadius: 12, marginBottom: 14
      }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
          <div>
            <div style={{ fontSize: 10, color: T.t2, fontFamily: "'JetBrains Mono', monospace", letterSpacing: 1, textTransform: "uppercase" }}>Avg Won Quote</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: T.w, fontFamily: "'Sora', sans-serif", marginTop: 4 }}>{fmt$(won.avgP||0)}</div>
            <div style={{ fontSize: 10.5, color: T.t2, marginTop: 4 }}>This is the benchmark ad-offer price.</div>
          </div>
          <div>
            <div style={{ fontSize: 10, color: T.t2, fontFamily: "'JetBrains Mono', monospace", letterSpacing: 1, textTransform: "uppercase" }}>Best Sign Type</div>
            <div style={{ fontSize: 20, fontWeight: 800, color: T.tx, fontFamily: "'Sora', sans-serif", marginTop: 4 }}>{(D.signWon||[])[0]?.[0] || "—"}</div>
            <div style={{ fontSize: 10.5, color: T.t2, marginTop: 4 }}>{(D.signWon||[])[0]?.[1] || 0} won deals — lead with this.</div>
          </div>
          <div>
            <div style={{ fontSize: 10, color: T.t2, fontFamily: "'JetBrains Mono', monospace", letterSpacing: 1, textTransform: "uppercase" }}>Peak Win Day</div>
            <div style={{ fontSize: 20, fontWeight: 800, color: T.tx, fontFamily: "'Sora', sans-serif", marginTop: 4 }}>
              {[...(D.daily||[])].sort((a,b) => b.c - a.c)[0]?.d || "—"}
            </div>
            <div style={{ fontSize: 10.5, color: T.t2, marginTop: 4 }}>Most deals close on this weekday.</div>
          </div>
          <div>
            <div style={{ fontSize: 10, color: T.t2, fontFamily: "'JetBrains Mono', monospace", letterSpacing: 1, textTransform: "uppercase" }}>Cold Pool Size</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: T.c, fontFamily: "'Sora', sans-serif", marginTop: 4 }}>{fmtN(cold.count || 0)}</div>
            <div style={{ fontSize: 10.5, color: T.t2, marginTop: 4 }}>Re-engagement audience size.</div>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
        <Card accent={T.w}>
          <CardTitle>🎯 What Wins Deals</CardTitle>
          <div style={{ fontSize: 10.5, lineHeight: 1.8, color: T.tx }}>
            <p><b style={{ color: T.w }}>Revisions are the #1 signal.</b> Leads with 3+ revisions convert at 30-40%, vs 10% for zero-revision leads.</p>
            <p><b style={{ color: T.w }}>Sweet-spot price: $1K-$2K</b> — where Won peaks highest.</p>
            <p><b style={{ color: T.w }}>Engagement &gt; source.</b> Email-engaged leads win ~{((won.epl||0)/(cold.epl||1)).toFixed(1)}× more than cold.</p>
          </div>
        </Card>

        <Card accent={T.l}>
          <CardTitle>💸 Why Leads Are Lost</CardTitle>
          <div style={{ fontSize: 10.5, lineHeight: 1.8, color: T.tx }}>
            <p><b style={{ color: T.l }}>Price objection.</b> Lost avg quote {fmt$(lost.avgP||0)} is ~{Math.round(((lost.avgP||1)-(won.avgP||1))/(won.avgP||1)*100)}% higher than Won avg.</p>
            <p><b style={{ color: T.l }}>High-ticket stall.</b> Above $3K, Lost outnumbers Won by large margin.</p>
            <p><b style={{ color: T.l }}>Revision gap.</b> Lost avg {(lost.avgR||0).toFixed(2)} revisions vs Won {(won.avgR||0).toFixed(2)} — they leave before iterating.</p>
          </div>
        </Card>

        <Card accent={T.c}>
          <CardTitle>❄️ Why Leads Go Cold</CardTitle>
          <div style={{ fontSize: 10.5, lineHeight: 1.8, color: T.tx }}>
            <p><b style={{ color: T.c }}>Dropped after first touch.</b> Cold avg only {(cold.avgR||0).toFixed(2)} revisions — rarely engage twice.</p>
            <p><b style={{ color: T.c }}>Low email engagement.</b> {(cold.epl||0).toFixed(1)}% vs {(won.epl||0).toFixed(1)}% for Won.</p>
            <p><b style={{ color: T.c }}>Pool keeps growing.</b> {fmtN(cold.count||0)} total — large untapped audience.</p>
          </div>
        </Card>
      </div>

      <SectionHeader num="27" title="CSV Exports Generated"
        desc="28 segmented CSV files are available alongside this dashboard — each contains Name, Email, Phone plus full context (city/state/country, sign types, quote, lead date)." />

      <Card>
        <div style={{ marginBottom: 10, fontSize: 11, color: T.t2, lineHeight: 1.7 }}>
          Files are organised as <code style={{ color: T.o, background: T.cd2, padding: "1px 4px", borderRadius: 3 }}>&lt;Project&gt;__&lt;Bucket&gt;.csv</code> for per-project exports, plus <code style={{ color: T.o, background: T.cd2, padding: "1px 4px", borderRadius: 3 }}>ALL_PROJECTS__&lt;Bucket&gt;.csv</code> for combined, plus <code style={{ color: T.o, background: T.cd2, padding: "1px 4px", borderRadius: 3 }}>*__ALL_SEGMENTS.csv</code> combining Won+Lost+Cold in one file.
        </div>
        <Table
          headers={["Project","Won","Lost","Cold","All Segments"]}
          rows={[
            ...PK.map(k => {
              const d = PD[k];
              return [k,
                fmtN(d.status?.Won||0), fmtN(d.status?.Lost||0),
                fmtN(d.status?.Cold||0),
                fmtN((d.status?.Won||0)+(d.status?.Lost||0)+(d.status?.Cold||0))
              ];
            }),
            [<b key="all" style={{color:T.tx}}>ALL PROJECTS</b>,
             <b key="w" style={{color:T.w}}>{fmtN(PD[ALL_KEY].status?.Won||0)}</b>,
             <b key="l" style={{color:T.l}}>{fmtN(PD[ALL_KEY].status?.Lost||0)}</b>,
             <b key="c" style={{color:T.c}}>{fmtN(PD[ALL_KEY].status?.Cold||0)}</b>,
             <b key="t" style={{color:T.tx}}>{fmtN((PD[ALL_KEY].status?.Won||0)+(PD[ALL_KEY].status?.Lost||0)+(PD[ALL_KEY].status?.Cold||0))}</b>
            ]
          ]}
        />
      </Card>

      <SectionHeader num="★" title="Top Actions for the Next Ad Sprint" />
      <div style={{
        padding: 18,
        background: `linear-gradient(135deg, ${T.p}0E, ${T.w}0E)`,
        borderRadius: 12, border: `1px solid ${T.p}44`
      }}>
        <ol style={{ margin: 0, paddingLeft: 20, fontSize: 11.5, lineHeight: 2, color: T.tx }}>
          <li><b style={{ color: T.w }}>Retarget {fmtN(cold.count||0)} Cold leads</b> by uploading the ALL_PROJECTS__Cold.csv to Meta & Google custom audiences.</li>
          <li><b style={{ color: T.w }}>Win-back {fmtN(lost.count||0)} Lost leads</b> with a "new lower pricing / payment plans" creative — their avg quote was {fmt$(lost.avgP||0)}.</li>
          <li><b style={{ color: T.w }}>Anchor ads around {fmt$(won.avgP||0)}</b> — the proven Won avg. Show "starting from {fmt$(Math.round((won.avgP||1500)*0.5))}" variants to break price objections.</li>
          <li><b style={{ color: T.w }}>Lead creative with {(D.signWon||[])[0]?.[0] || "top-converting sign"}</b> — the best-selling product in this selection.</li>
          <li><b style={{ color: T.w }}>Scale PPC keywords</b>: {(D.utmTerms||[]).slice(0,3).map(u => u.k).join(" · ") || "—"}.</li>
          <li><b style={{ color: T.w }}>Regional push:</b> {(D.stateSales||[]).slice(0,3).map(s => s.s).filter(s => s !== "Unknown").join(" · ")} — top revenue states.</li>
          <li><b style={{ color: T.w }}>Push 3+ revisions in sales process</b> — conversion triples vs zero-revision leads.</li>
        </ol>
      </div>
    </>
  );
}


// ============================================================================
// MAIN APP
// ============================================================================

const TABS = [
  { id: "overview", label: "Overview",              Comp: OverviewTab },
  { id: "won",      label: "Won Insights",          Comp: WonTab       },
  { id: "lost",     label: "Lost Lead Targeting",   Comp: LostTab      },
  { id: "cold",     label: "Cold Lead Targeting",   Comp: ColdTab      },
  { id: "revenue",  label: "Revenue & Time Series", Comp: RevenueTab   },
  { id: "geo",      label: "Geography",             Comp: GeoTab       },
  { id: "src",      label: "Sources & UTM",         Comp: SourcesTab   },
  { id: "insights", label: "Insights & Exports",    Comp: InsightsTab  }
];

export default function App() {
  const [sel, setSel] = useState(new Set(PK));
  const [tab, setTab] = useState(0);

  const selArr = useMemo(() => [...sel], [sel]);
  const isAll = sel.size === PK.length;
  const D = useMemo(() => {
    if (sel.size === 0) return PD[ALL_KEY];
    return aggregateSelected(selArr);
  }, [selArr, sel.size]);

  const toggle = (k) => {
    const next = new Set(sel);
    if (next.has(k)) next.delete(k); else next.add(k);
    if (next.size === 0) next.add(k);
    setSel(next);
  };
  const selectAll = () => setSel(new Set(PK));

  const ActiveTab = TABS[tab].Comp;

  return (
    <div style={{
      background: T.bg, minHeight: "100vh", color: T.tx,
      fontFamily: "'Inter', -apple-system, sans-serif",
      backgroundImage: `radial-gradient(circle at 20% 10%, ${T.p}11, transparent 40%), radial-gradient(circle at 80% 80%, ${T.grad2}0d, transparent 40%)`
    }}>
      {/* Global font import */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@600;700;800&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600;700&display=swap');
        body { margin: 0; }
        * { box-sizing: border-box; }
        button:hover { filter: brightness(1.15); }
      `}</style>

      {/* Header */}
      <div style={{
        borderBottom: `1px solid ${T.bd}55`,
        background: `linear-gradient(180deg, ${T.cd}f8, ${T.bg}ee)`,
        backdropFilter: "blur(10px)",
        position: "sticky", top: 0, zIndex: 10,
        padding: "16px 24px"
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
          <div>
            <h1 style={{
              margin: 0, fontSize: 18, fontWeight: 800,
              fontFamily: "'Sora', sans-serif", color: T.tx, letterSpacing: -0.5,
              display: "flex", alignItems: "center", gap: 10
            }}>
              <span style={{
                display: "inline-block", width: 10, height: 10,
                background: `linear-gradient(135deg, ${T.p}, ${T.grad2})`, borderRadius: 3
              }}/>
              Lead Intelligence Dashboard
              <Badge tone="neutral">v2.0 · ad-targeting build</Badge>
            </h1>
            <div style={{ fontSize: 10.5, color: T.t2, marginTop: 3, letterSpacing: 0.2 }}>
              {fmtN(D.total)} total leads ·
              {" "}<span style={{ color: T.w }}>{fmtN(D.status?.Won || 0)} Won</span> ·
              {" "}<span style={{ color: T.l }}>{fmtN(D.status?.Lost || 0)} Lost</span> ·
              {" "}<span style={{ color: T.c }}>{fmtN(D.status?.Cold || 0)} Cold</span> ·
              {" "}<span style={{ color: T.o }}>{fmtN(D.status?.Other || 0)} Active</span>
            </div>
          </div>

          {/* Project Pills */}
          <div style={{ display: "flex", gap: 5, flexWrap: "wrap", alignItems: "center" }}>
            <button
              onClick={selectAll}
              style={{
                fontSize: 9.5, padding: "5px 10px", borderRadius: 6,
                background: isAll ? `${T.p}33` : "transparent",
                border: `1px solid ${isAll ? T.p : T.bd + "66"}`,
                color: isAll ? T.tx : T.t2, cursor: "pointer",
                fontWeight: 600, fontFamily: "'JetBrains Mono', monospace",
                letterSpacing: 0.5, textTransform: "uppercase"
              }}>
              ALL
            </button>
            {PK.map(k => {
              const active = sel.has(k);
              return (
                <button
                  key={k}
                  onClick={() => toggle(k)}
                  style={{
                    fontSize: 10, padding: "5px 10px", borderRadius: 6,
                    background: active ? `${PC[k]}22` : "transparent",
                    border: `1px solid ${active ? PC[k] : T.bd + "66"}`,
                    color: active ? T.tx : T.t2, cursor: "pointer",
                    fontWeight: 600, display: "flex", alignItems: "center", gap: 5,
                    transition: "all 0.15s"
                  }}>
                  <span style={{
                    width: 6, height: 6, borderRadius: "50%",
                    background: active ? PC[k] : T.bd
                  }}/>
                  {k}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tabs */}
        <div style={{
          display: "flex", gap: 3, marginTop: 14, overflowX: "auto",
          borderBottom: `1px solid ${T.bd}33`, marginBottom: -16, paddingBottom: 0
        }}>
          {TABS.map((t, i) => (
            <button
              key={t.id}
              onClick={() => setTab(i)}
              style={{
                fontSize: 11, padding: "10px 14px", borderRadius: "6px 6px 0 0",
                background: tab === i ? T.bg : "transparent",
                border: "none",
                borderBottom: tab === i ? `2px solid ${T.p}` : "2px solid transparent",
                color: tab === i ? T.tx : T.t2, cursor: "pointer",
                fontWeight: tab === i ? 700 : 500,
                fontFamily: "'Sora', sans-serif",
                whiteSpace: "nowrap",
                transition: "all 0.15s"
              }}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: "20px 24px 60px", maxWidth: 1400, margin: "0 auto" }}>
        <ActiveTab D={D} isAll={isAll} />
      </div>

      {/* Footer */}
      <div style={{
        borderTop: `1px solid ${T.bd}33`, padding: "14px 24px",
        background: T.cd, fontSize: 10, color: T.t2, textAlign: "center"
      }}>
        <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>
          Built from final_dataset.csv · Cold = explicit + aged-active · Data as of Apr 2026
        </span>
      </div>
    </div>
  );
}
