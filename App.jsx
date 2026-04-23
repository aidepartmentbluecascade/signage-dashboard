import { useState, useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend, AreaChart, Area,
  ComposedChart
} from "recharts";

// ============================================================================
// DATA
// Every row keeps its RAW Status (canonicalised for whitespace/case):
//   Won, Lost, Cold, New, In_Progress, Open, Connected, Attempt_to_Connect,
//   Invoice_Sent, Revisions_Negotiations, Opt_Out, Unqualified,
//   Not_Available, Duplicate, Other
// "Primary" buckets (used in charts): Won Lost Cold New In_Progress Open
//                                     Connected Attempt_to_Connect
// ============================================================================

const PD = {"QuickSignage.com":{"name":"QuickSignage.com","total":4385,"status":{"Won":399,"Lost":817,"Cold":134,"New":2137,"In_Progress":862,"Open":0,"Connected":0,"Attempt_to_Connect":0,"Invoice_Sent":0,"Revisions_Negotiations":0,"Opt_Out":0,"Unqualified":0,"Not_Available":2,"Duplicate":34,"Other":0},"stats":{"Won":{"count":399,"avgP":1644,"medP":1259,"minP":0,"maxP":13580,"avgR":2.64,"totRev":655862,"cpl":14.04,"epl":13.03},"Lost":{"count":817,"avgP":2878,"medP":1768,"minP":0,"maxP":46032,"avgR":0.57,"totRev":2351453,"cpl":22.4,"epl":20.81},"Cold":{"count":134,"avgP":2496,"medP":1615,"minP":0,"maxP":17340,"avgR":0.06,"totRev":334413,"cpl":11.19,"epl":5.97},"New":{"count":2137,"avgP":2416,"medP":1680,"minP":0,"maxP":28803,"avgR":0.52,"totRev":5162896,"cpl":16.75,"epl":16.0},"In_Progress":{"count":862,"avgP":2463,"medP":1616,"minP":0,"maxP":46120,"avgR":0.79,"totRev":2123096,"cpl":16.82,"epl":15.2},"Open":{"count":0,"avgP":0,"medP":0,"minP":0,"maxP":0,"avgR":0,"totRev":0,"cpl":0,"epl":0},"Connected":{"count":0,"avgP":0,"medP":0,"minP":0,"maxP":0,"avgR":0,"totRev":0,"cpl":0,"epl":0},"Attempt_to_Connect":{"count":0,"avgP":0,"medP":0,"minP":0,"maxP":0,"avgR":0,"totRev":0,"cpl":0,"epl":0}},"perBucket":{"Won":{"topStates":[{"s":"Unknown","c":351},{"s":"California","c":8},{"s":"Florida","c":6},{"s":"New Jersey","c":3},{"s":"Rhode Island","c":3},{"s":"New York","c":3},{"s":"Colorado","c":3},{"s":"Texas","c":3},{"s":"Washington","c":2},{"s":"Indiana","c":2},{"s":"Michigan","c":2},{"s":"Illinois","c":2}],"topCountries":[{"c":"United States","n":356},{"c":"Pakistan","n":22},{"c":"Unknown","n":10},{"c":"Canada","n":6},{"c":"France","n":2},{"c":"Italy","n":1},{"c":"Colombia","n":1},{"c":"Israel","n":1}],"topSigns":[["3D Sign",12],["3D METAL BACKLIT",7],["3D Acrylic frontlit sign",7],["2D Metal/Acrylic",6],["3D/2D  Blade sign",4],["Lightbox",2],["Lightbox Sign",1],["3D Metal backlit Signs",1]],"business":205,"personal":194},"Lost":{"topStates":[{"s":"Unknown","c":727},{"s":"Florida","c":12},{"s":"Texas","c":9},{"s":"California","c":8},{"s":"New York","c":7},{"s":"Ohio","c":5},{"s":"Virginia","c":4},{"s":"New Jersey","c":4},{"s":"Michigan","c":4},{"s":"Washington","c":3},{"s":"Utah","c":3},{"s":"Colorado","c":3}],"topCountries":[{"c":"United States","n":723},{"c":"Pakistan","n":60},{"c":"Unknown","n":21},{"c":"Canada","n":9},{"c":"France","n":2},{"c":"Austria","n":1},{"c":"Germany","n":1}],"topSigns":[["3D Acrylic frontlit sign",17],["3D Sign",13],["3D METAL BACKLIT",13],["2D Metal/Acrylic",9],["Lightbox Sign",6],["3D/2D  Blade sign",6],["Lightbox",2],["Cabinet Signs",2],["Push through cabinet",1],["3D Metal backlit Signs",1]],"business":257,"personal":560},"Cold":{"topStates":[{"s":"Unknown","c":132},{"s":"New Jersey","c":1},{"s":"Virginia","c":1}],"topCountries":[{"c":"United States","n":121},{"c":"Pakistan","n":9},{"c":"Canada","n":2},{"c":"Unknown","n":2}],"topSigns":[],"business":34,"personal":100},"New":{"topStates":[{"s":"Unknown","c":1860},{"s":"Florida","c":27},{"s":"California","c":25},{"s":"Texas","c":19},{"s":"Pennsylvania","c":18},{"s":"Georgia","c":14},{"s":"New York","c":13},{"s":"North Carolina","c":12},{"s":"Massachusetts","c":11},{"s":"New Jersey","c":10},{"s":"Washington","c":10},{"s":"Virginia","c":9}],"topCountries":[{"c":"United States","n":1794},{"c":"Pakistan","n":270},{"c":"Unknown","n":45},{"c":"Canada","n":7},{"c":"France","n":7},{"c":"Mexico","n":4},{"c":"United Kingdom","n":4},{"c":"Australia","n":2}],"topSigns":[["3D METAL BACKLIT",14],["3D Acrylic frontlit sign",10],["Lightbox Sign",8],["2D Metal/Acrylic",8],["3D/2D  Blade sign",7],["3D Sign",7],["3D frontlit Signs",4],["Lightbox",3],["2D Letter Sign",2],["Channel Letters",2]],"business":686,"personal":1446},"In_Progress":{"topStates":[{"s":"Unknown","c":722},{"s":"Florida","c":12},{"s":"New York","c":10},{"s":"Illinois","c":8},{"s":"California","c":7},{"s":"Pennsylvania","c":6},{"s":"Texas","c":6},{"s":"Colorado","c":6},{"s":"Kentucky","c":5},{"s":"Michigan","c":5},{"s":"Tennessee","c":5},{"s":"New Jersey","c":5}],"topCountries":[{"c":"United States","n":774},{"c":"Pakistan","n":58},{"c":"Unknown","n":24},{"c":"France","n":1},{"c":"Nigeria","n":1},{"c":"Colombia","n":1},{"c":"Australia","n":1},{"c":"Mexico","n":1}],"topSigns":[["3D METAL BACKLIT",67],["3D Sign",60],["3D Acrylic frontlit sign",56],["2D Metal/Acrylic",50],["Lightbox Sign",29],["3D/2D  Blade sign",23],["Lightbox",14],["3D Metal backlit Signs",11],["Channel Letters",10],["2D Letter Signs",8]],"business":272,"personal":590}},"countrySales":[{"c":"United States","rev":583573,"n":356},{"c":"Pakistan","rev":45243,"n":22},{"c":"Unknown","rev":17478,"n":10},{"c":"Canada","rev":3747,"n":6},{"c":"Colombia","rev":3290,"n":1},{"c":"France","rev":1420,"n":2},{"c":"Israel","rev":631,"n":1},{"c":"Italy","rev":480,"n":1}],"stateSales":[{"s":"Unknown","rev":582556,"c":351},{"s":"California","rev":11950,"c":8},{"s":"Hawaii","rev":10850,"c":2},{"s":"Florida","rev":9257,"c":6},{"s":"New Jersey","rev":4857,"c":3},{"s":"Rhode Island","rev":4843,"c":3},{"s":"New York","rev":4611,"c":3},{"s":"Washington","rev":3427,"c":2},{"s":"Michigan","rev":2525,"c":2},{"s":"Texas","rev":2520,"c":3},{"s":"Georgia","rev":2260,"c":1},{"s":"Nevada","rev":1998,"c":1},{"s":"Colorado","rev":1944,"c":3},{"s":"Maryland","rev":1870,"c":1},{"s":"Indiana","rev":1855,"c":2},{"s":"Illinois","rev":1824,"c":2},{"s":"Minnesota","rev":1655,"c":1},{"s":"Virginia","rev":1390,"c":1}],"signReq":[{"t":"3D METAL BACKLIT","c":111},{"t":"3D Sign","c":95},{"t":"3D Acrylic frontlit sign","c":93},{"t":"2D Metal/Acrylic","c":76},{"t":"Lightbox Sign","c":44},{"t":"3D/2D  Blade sign","c":41},{"t":"Lightbox","c":21},{"t":"3D Metal backlit Signs","c":14},{"t":"Channel Letters","c":12},{"t":"3D frontlit Signs","c":12},{"t":"Push through cabinet","c":10},{"t":"Cabinet Signs","c":10},{"t":"2D Letter Signs","c":8},{"t":"2D Letter Sign","c":7}],"signSales":[{"t":"3D Sign","rev":15053,"c":12,"avg":1254},{"t":"3D Acrylic frontlit sign","rev":14737,"c":7,"avg":2105},{"t":"3D METAL BACKLIT","rev":13200,"c":7,"avg":1886},{"t":"3D/2D  Blade sign","rev":5011,"c":4,"avg":1253},{"t":"2D Metal/Acrylic","rev":4437,"c":6,"avg":739},{"t":"Lightbox","rev":1734,"c":2,"avg":867},{"t":"Lightbox Sign","rev":1166,"c":1,"avg":1166},{"t":"3D Metal backlit Signs","rev":564,"c":1,"avg":564}],"signConv":[{"t":"3D Sign","req":95,"won":12,"rate":12.6},{"t":"3D/2D  Blade sign","req":41,"won":4,"rate":9.8},{"t":"Lightbox","req":21,"won":2,"rate":9.5},{"t":"2D Metal/Acrylic","req":76,"won":6,"rate":7.9},{"t":"3D Acrylic frontlit sign","req":93,"won":7,"rate":7.5},{"t":"3D Metal backlit Signs","req":14,"won":1,"rate":7.1},{"t":"3D METAL BACKLIT","req":111,"won":7,"rate":6.3},{"t":"Lightbox Sign","req":44,"won":1,"rate":2.3},{"t":"Channel Letters","req":12,"won":0,"rate":0.0},{"t":"3D frontlit Signs","req":12,"won":0,"rate":0.0},{"t":"Push through cabinet","req":10,"won":0,"rate":0.0},{"t":"Cabinet Signs","req":10,"won":0,"rate":0.0},{"t":"2D Letter Signs","req":8,"won":0,"rate":0.0},{"t":"2D Letter Sign","req":7,"won":0,"rate":0.0}],"priceDist":[{"r":"$0-500","Won":37,"Lost":73,"Cold":5,"New":312,"In_Progress":51,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"r":"$500-1K","Won":109,"Lost":134,"Cold":31,"New":302,"In_Progress":166,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"r":"$1K-2K","Won":163,"Lost":257,"Cold":43,"New":635,"In_Progress":311,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"r":"$2K-3K","Won":55,"Lost":137,"Cold":25,"New":392,"In_Progress":154,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"r":"$3K-5K","Won":20,"Lost":110,"Cold":11,"New":294,"In_Progress":100,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"r":"$5K-10K","Won":13,"Lost":68,"Cold":15,"New":135,"In_Progress":58,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"r":"$10K+","Won":2,"Lost":38,"Cold":4,"New":67,"In_Progress":22,"Open":0,"Connected":0,"Attempt_to_Connect":0}],"priceRange":{"min":0,"max":13580,"mean":1644,"median":1259,"q25":834,"q75":1903},"priceConv":[{"r":"$0-500","total":478,"won":37,"rate":7.7},{"r":"$500-1K","total":742,"won":109,"rate":14.7},{"r":"$1K-2K","total":1409,"won":163,"rate":11.6},{"r":"$2K-3K","total":763,"won":55,"rate":7.2},{"r":"$3K-5K","total":535,"won":20,"rate":3.7},{"r":"$5K-10K","total":289,"won":13,"rate":4.5},{"r":"$10K+","total":133,"won":2,"rate":1.5}],"revConv":[{"rev":"0","total":2920,"won":104,"rate":3.6},{"rev":"1","total":724,"won":72,"rate":9.9},{"rev":"2","total":298,"won":70,"rate":23.5},{"rev":"3","total":150,"won":52,"rate":34.7},{"rev":"4","total":82,"won":25,"rate":30.5},{"rev":"5","total":55,"won":16,"rate":29.1},{"rev":"6","total":35,"won":12,"rate":34.3},{"rev":"7","total":24,"won":16,"rate":66.7},{"rev":"8","total":36,"won":15,"rate":41.7},{"rev":"9","total":8,"won":6,"rate":75.0},{"rev":"10+","total":17,"won":11,"rate":64.7}],"revBeh":[{"m":"0 Rev","Won":104,"Lost":559,"Cold":127,"New":1585,"In_Progress":545,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"m":"1-2","Won":142,"Lost":209,"Cold":7,"New":423,"In_Progress":241,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"m":"3-4","Won":77,"Lost":33,"Cold":0,"New":78,"In_Progress":44,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"m":"5-9","Won":65,"Lost":15,"Cold":0,"New":49,"In_Progress":29,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"m":"10+","Won":11,"Lost":1,"Cold":0,"New":2,"In_Progress":3,"Open":0,"Connected":0,"Attempt_to_Connect":0}],"leadSrc":[{"src":"Google","Won":258,"Lost":612,"Cold":63,"New":1455,"In_Progress":643,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"src":"Not a Lead","Won":135,"Lost":193,"Cold":67,"New":657,"In_Progress":213,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"src":"Not Available","Won":6,"Lost":9,"Cold":3,"New":24,"In_Progress":5,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"src":"FaceBook","Won":0,"Lost":3,"Cold":1,"New":1,"In_Progress":1,"Open":0,"Connected":0,"Attempt_to_Connect":0}],"monthly":[{"m":"Aug'24","rev":0,"c":0,"leads":27},{"m":"Sep'24","rev":13370,"c":9,"leads":118},{"m":"Oct'24","rev":36510,"c":30,"leads":204},{"m":"Nov'24","rev":16981,"c":11,"leads":168},{"m":"Dec'24","rev":26307,"c":24,"leads":199},{"m":"Jan'25","rev":36856,"c":23,"leads":274},{"m":"Feb'25","rev":22193,"c":15,"leads":157},{"m":"Mar'25","rev":19614,"c":17,"leads":211},{"m":"Apr'25","rev":47445,"c":27,"leads":238},{"m":"May'25","rev":32578,"c":22,"leads":258},{"m":"Jun'25","rev":26794,"c":12,"leads":260},{"m":"Jul'25","rev":78855,"c":28,"leads":411},{"m":"Aug'25","rev":55460,"c":23,"leads":338},{"m":"Sep'25","rev":62901,"c":33,"leads":323},{"m":"Oct'25","rev":59002,"c":36,"leads":262},{"m":"Nov'25","rev":9693,"c":7,"leads":11},{"m":"Dec'25","rev":20674,"c":17,"leads":191},{"m":"Jan'26","rev":36552,"c":25,"leads":215},{"m":"Feb'26","rev":24953,"c":24,"leads":243},{"m":"Mar'26","rev":29124,"c":16,"leads":262},{"m":"Apr'26","rev":0,"c":0,"leads":15}],"daily":[{"d":"Mon","leads":568,"c":57,"rev":103667,"rate":10.0},{"d":"Tue","leads":803,"c":73,"rev":117481,"rate":9.1},{"d":"Wed","leads":790,"c":77,"rev":118584,"rate":9.7},{"d":"Thu","leads":751,"c":68,"rev":119653,"rate":9.1},{"d":"Fri","leads":731,"c":61,"rev":102375,"rate":8.3},{"d":"Sat","leads":433,"c":39,"rev":58369,"rate":9.0},{"d":"Sun","leads":309,"c":24,"rev":35732,"rate":7.8}],"hourly":[{"h":0,"leads":295,"c":32,"rate":10.8},{"h":1,"leads":335,"c":28,"rate":8.4},{"h":2,"leads":272,"c":27,"rate":9.9},{"h":3,"leads":288,"c":26,"rate":9.0},{"h":4,"leads":204,"c":18,"rate":8.8},{"h":5,"leads":163,"c":17,"rate":10.4},{"h":6,"leads":141,"c":13,"rate":9.2},{"h":7,"leads":151,"c":11,"rate":7.3},{"h":8,"leads":127,"c":15,"rate":11.8},{"h":9,"leads":112,"c":5,"rate":4.5},{"h":10,"leads":123,"c":10,"rate":8.1},{"h":11,"leads":115,"c":7,"rate":6.1},{"h":12,"leads":150,"c":8,"rate":5.3},{"h":13,"leads":69,"c":4,"rate":5.8},{"h":14,"leads":90,"c":3,"rate":3.3},{"h":15,"leads":129,"c":7,"rate":5.4},{"h":16,"leads":86,"c":5,"rate":5.8},{"h":17,"leads":112,"c":5,"rate":4.5},{"h":18,"leads":138,"c":19,"rate":13.8},{"h":19,"leads":188,"c":18,"rate":9.6},{"h":20,"leads":271,"c":30,"rate":11.1},{"h":21,"leads":240,"c":31,"rate":12.9},{"h":22,"leads":279,"c":30,"rate":10.8},{"h":23,"leads":307,"c":30,"rate":9.8}],"emailType":[{"cat":"Won","B":205,"P":194},{"cat":"Lost","B":257,"P":560},{"cat":"Cold","B":34,"P":100},{"cat":"New","B":686,"P":1446},{"cat":"In_Progress","B":272,"P":590},{"cat":"Open","B":0,"P":0},{"cat":"Connected","B":0,"P":0},{"cat":"Attempt_to_Connect","B":0,"P":0}],"journey":[{"j":"New","Won":151,"Lost":744,"Cold":129,"New":1894,"In_Progress":815,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"j":"Purchased","Won":215,"Lost":2,"Cold":0,"New":6,"In_Progress":1,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"j":"Not Available","Won":9,"Lost":37,"Cold":1,"New":139,"In_Progress":5,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"j":"Abandoned Cart","Won":12,"Lost":24,"Cold":4,"New":73,"In_Progress":31,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"j":"Added to cart","Won":12,"Lost":9,"Cold":0,"New":20,"In_Progress":9,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"j":"Begin Checkout","Won":0,"Lost":1,"Cold":0,"New":5,"In_Progress":1,"Open":0,"Connected":0,"Attempt_to_Connect":0}],"traffic":[{"src":"Google Organic","Won":164,"Lost":403,"Cold":61,"New":1125,"In_Progress":388,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"src":"Not a Lead","Won":135,"Lost":193,"Cold":67,"New":657,"In_Progress":213,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"src":"Google PPC","Won":94,"Lost":209,"Cold":2,"New":330,"In_Progress":255,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"src":"Not Available","Won":6,"Lost":9,"Cold":3,"New":24,"In_Progress":5,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"src":"FaceBook","Won":0,"Lost":3,"Cold":1,"New":1,"In_Progress":1,"Open":0,"Connected":0,"Attempt_to_Connect":0}],"utmTerms":[{"k":"company signs","c":17},{"k":"custom logo sign","c":9},{"k":"backlit sign","c":4},{"k":"outdoor building signage","c":4},{"k":"illuminated signs for businesses","c":3},{"k":"storefront signs","c":3},{"k":"corporate signage","c":3},{"k":"business logo sign","c":2},{"k":"logo signs for wall","c":2},{"k":"illuminated signage","c":1},{"k":"lightbox sign","c":1},{"k":"outdoor backlit signs","c":1},{"k":"custom logo sign for wall","c":1},{"k":"building lettering signage","c":1},{"k":"backlit signs for business","c":1}],"utmSources":[{"k":"adwords","c":204},{"k":"google","c":12},{"k":"ProposalEmail","c":8},{"k":"hs_automation","c":3},{"k":"chatgpt.com","c":2},{"k":"referral","c":1},{"k":"EmailORWA2nd","c":1}],"wonDur":[{"r":"<1d","c":14},{"r":"1-3d","c":63},{"r":"3-7d","c":83},{"r":"1-2wk","c":69},{"r":"2-4wk","c":70},{"r":"1-3mo","c":73},{"r":"3mo+","c":27}],"wonDurStats":{"mean":26.1,"median":10.0},"targeting":{"Lost":{"count":817,"avgQuote":2878,"medQuote":1768,"topStates":[{"k":"Florida","c":12},{"k":"Texas","c":9},{"k":"California","c":8},{"k":"New York","c":7},{"k":"Ohio","c":5},{"k":"Virginia","c":4},{"k":"New Jersey","c":4},{"k":"Michigan","c":4}],"topSigns":[{"k":"3D Acrylic frontlit sign","c":17},{"k":"3D Sign","c":13},{"k":"3D METAL BACKLIT","c":13},{"k":"2D Metal/Acrylic","c":9},{"k":"Lightbox Sign","c":6},{"k":"3D/2D  Blade sign","c":6},{"k":"Lightbox","c":2},{"k":"Cabinet Signs","c":2}],"business":257,"personal":560},"Cold":{"count":134,"avgQuote":2496,"medQuote":1615,"topStates":[{"k":"New Jersey","c":1},{"k":"Virginia","c":1}],"topSigns":[],"business":34,"personal":100},"New":{"count":2137,"avgQuote":2416,"medQuote":1680,"topStates":[{"k":"Florida","c":27},{"k":"California","c":25},{"k":"Texas","c":19},{"k":"Pennsylvania","c":18},{"k":"Georgia","c":14},{"k":"New York","c":13},{"k":"North Carolina","c":12},{"k":"Massachusetts","c":11}],"topSigns":[{"k":"3D METAL BACKLIT","c":14},{"k":"3D Acrylic frontlit sign","c":10},{"k":"Lightbox Sign","c":8},{"k":"2D Metal/Acrylic","c":8},{"k":"3D/2D  Blade sign","c":7},{"k":"3D Sign","c":7},{"k":"3D frontlit Signs","c":4},{"k":"Lightbox","c":3}],"business":686,"personal":1446},"In_Progress":{"count":862,"avgQuote":2463,"medQuote":1616,"topStates":[{"k":"Florida","c":12},{"k":"New York","c":10},{"k":"Illinois","c":8},{"k":"California","c":7},{"k":"Pennsylvania","c":6},{"k":"Texas","c":6},{"k":"Colorado","c":6},{"k":"Kentucky","c":5}],"topSigns":[{"k":"3D METAL BACKLIT","c":67},{"k":"3D Sign","c":60},{"k":"3D Acrylic frontlit sign","c":56},{"k":"2D Metal/Acrylic","c":50},{"k":"Lightbox Sign","c":29},{"k":"3D/2D  Blade sign","c":23},{"k":"Lightbox","c":14},{"k":"3D Metal backlit Signs","c":11}],"business":272,"personal":590}}},"SignMakerz.com":{"name":"SignMakerz.com","total":11982,"status":{"Won":1506,"Lost":2318,"Cold":0,"New":1284,"In_Progress":4866,"Open":1705,"Connected":97,"Attempt_to_Connect":98,"Invoice_Sent":10,"Revisions_Negotiations":7,"Opt_Out":0,"Unqualified":41,"Not_Available":43,"Duplicate":0,"Other":7},"stats":{"Won":{"count":1506,"avgP":1458,"medP":1007,"minP":0,"maxP":17870,"avgR":1.56,"totRev":2195269,"cpl":37.85,"epl":52.39},"Lost":{"count":2318,"avgP":2182,"medP":1233,"minP":0,"maxP":77210,"avgR":0.33,"totRev":5057254,"cpl":49.44,"epl":30.03},"Cold":{"count":0,"avgP":0,"medP":0,"minP":0,"maxP":0,"avgR":0,"totRev":0,"cpl":0,"epl":0},"New":{"count":1284,"avgP":1186,"medP":469,"minP":0,"maxP":17480,"avgR":0.44,"totRev":1522702,"cpl":16.82,"epl":19.47},"In_Progress":{"count":4866,"avgP":2239,"medP":1516,"minP":0,"maxP":133481,"avgR":0.43,"totRev":10896180,"cpl":30.31,"epl":20.59},"Open":{"count":1705,"avgP":1910,"medP":1299,"minP":0,"maxP":41643,"avgR":0.01,"totRev":3256202,"cpl":53.55,"epl":35.84},"Connected":{"count":97,"avgP":1785,"medP":1275,"minP":0,"maxP":9641,"avgR":0.01,"totRev":173120,"cpl":61.86,"epl":39.18},"Attempt_to_Connect":{"count":98,"avgP":1685,"medP":1140,"minP":0,"maxP":14500,"avgR":0.01,"totRev":165108,"cpl":24.49,"epl":12.24}},"perBucket":{"Won":{"topStates":[{"s":"California","c":177},{"s":"Florida","c":138},{"s":"Texas","c":134},{"s":"Unknown","c":119},{"s":"New York","c":108},{"s":"New Jersey","c":66},{"s":"Illinois","c":48},{"s":"Georgia","c":46},{"s":"Arizona","c":44},{"s":"Colorado","c":39},{"s":"Virginia","c":39},{"s":"North Carolina","c":37}],"topCountries":[{"c":"United States","n":1385},{"c":"Unknown","n":73},{"c":"Pakistan","n":19},{"c":"United Kingdom","n":18},{"c":"Canada","n":4},{"c":"Germany","n":3},{"c":"Nigeria","n":1},{"c":"Spain","n":1}],"topSigns":[["3D Metal Back-lit",168],["2D Letter Sign",107],["3D Frontlit",48],["Backlit",48],["Acrylic Front-lit",23],["Lightbox Sign",16],["Blade Sign",14],["Halo lit / 3D Metal Backlit Signs",4],["Face lit / 3D Frontlit Signs",3],["Flat cut signs / 2D Letter Sign",2]],"business":671,"personal":834},"Lost":{"topStates":[{"s":"California","c":236},{"s":"Unknown","c":233},{"s":"Florida","c":231},{"s":"Texas","c":223},{"s":"New York","c":150},{"s":"Georgia","c":112},{"s":"Illinois","c":90},{"s":"New Jersey","c":62},{"s":"Massachusetts","c":56},{"s":"Virginia","c":56},{"s":"North Carolina","c":53},{"s":"Pennsylvania","c":52}],"topCountries":[{"c":"United States","n":2083},{"c":"Unknown","n":112},{"c":"United Kingdom","n":57},{"c":"Pakistan","n":52},{"c":"Canada","n":8},{"c":"Australia","n":2},{"c":"Peru","n":2},{"c":"Philippines","n":1}],"topSigns":[["3D Metal Back-lit",145],["2D Letter Sign",84],["3D Frontlit",67],["Backlit",67],["Blade Sign",46],["Acrylic Front-lit",42],["Lightbox Sign",37],["Lightbox / Cabinet Signs",2],["Fabricated / 3D Non-Lit Signs / 3D Metal Letters",1],["Push Through / Push-Thru Letters",1]],"business":673,"personal":1645},"New":{"topStates":[{"s":"Unknown","c":581},{"s":"California","c":86},{"s":"Florida","c":65},{"s":"New York","c":65},{"s":"Texas","c":60},{"s":"Georgia","c":37},{"s":"Massachusetts","c":26},{"s":"Washington","c":24},{"s":"North Carolina","c":22},{"s":"Virginia","c":21},{"s":"Arizona","c":19},{"s":"Illinois","c":19}],"topCountries":[{"c":"United States","n":704},{"c":"Unknown","n":307},{"c":"Germany","n":80},{"c":"Pakistan","n":78},{"c":"Sweden","n":33},{"c":"Netherlands","n":20},{"c":"Austria","n":14},{"c":"France","n":13}],"topSigns":[["3D Metal Back-lit",36],["Acrylic Front-lit",36],["2D Letter Sign",29],["Blade Sign",28],["3D Frontlit",22],["Backlit",22],["Lightbox Sign",17],["Flat cut signs / 2D Letter Sign",5],["Halo lit / 3D Metal Backlit Signs",4],["Push Through / Push-Thru Letters",4]],"business":415,"personal":869},"In_Progress":{"topStates":[{"s":"California","c":513},{"s":"Florida","c":461},{"s":"Texas","c":431},{"s":"Unknown","c":368},{"s":"New York","c":276},{"s":"Georgia","c":226},{"s":"Illinois","c":196},{"s":"North Carolina","c":163},{"s":"New Jersey","c":149},{"s":"Pennsylvania","c":129},{"s":"Ohio","c":126},{"s":"Michigan","c":115}],"topCountries":[{"c":"United States","n":4490},{"c":"Unknown","n":160},{"c":"Pakistan","n":153},{"c":"United Kingdom","n":45},{"c":"Canada","n":4},{"c":"Australia","n":3},{"c":"Italy","n":2},{"c":"Mexico","n":2}],"topSigns":[["3D Metal Back-lit",515],["2D Letter Sign",326],["3D Frontlit",249],["Backlit",249],["Acrylic Front-lit",202],["Blade Sign",131],["Lightbox Sign",110],["Halo lit / 3D Metal Backlit Signs",30],["Push Through / Push-Thru Letters",21],["Flat cut signs / 2D Letter Sign",17]],"business":1286,"personal":3578},"Open":{"topStates":[{"s":"Unknown","c":324},{"s":"Florida","c":152},{"s":"California","c":144},{"s":"Texas","c":134},{"s":"Georgia","c":97},{"s":"New York","c":74},{"s":"Illinois","c":61},{"s":"North Carolina","c":48},{"s":"Virginia","c":47},{"s":"Pennsylvania","c":46},{"s":"Michigan","c":39},{"s":"New Jersey","c":38}],"topCountries":[{"c":"United States","n":1380},{"c":"United Kingdom","n":225},{"c":"Unknown","n":76},{"c":"Canada","n":10},{"c":"Pakistan","n":9},{"c":"Australia","n":3},{"c":"Spain","n":1},{"c":"Denmark","n":1}],"topSigns":[],"business":427,"personal":1278},"Connected":{"topStates":[{"s":"Unknown","c":19},{"s":"California","c":11},{"s":"Florida","c":7},{"s":"Georgia","c":5},{"s":"Texas","c":5},{"s":"North Carolina","c":4},{"s":"Michigan","c":4},{"s":"New Jersey","c":4},{"s":"New York","c":4},{"s":"Arizona","c":4},{"s":"Massachusetts","c":4},{"s":"Minnesota","c":3}],"topCountries":[{"c":"United States","n":78},{"c":"United Kingdom","n":9},{"c":"Pakistan","n":4},{"c":"Unknown","n":4},{"c":"Canada","n":2}],"topSigns":[],"business":42,"personal":55},"Attempt_to_Connect":{"topStates":[{"s":"Unknown","c":21},{"s":"Florida","c":11},{"s":"Texas","c":7},{"s":"New York","c":7},{"s":"California","c":5},{"s":"Georgia","c":5},{"s":"Washington","c":4},{"s":"Massachusetts","c":3},{"s":"Alabama","c":3},{"s":"Pennsylvania","c":3},{"s":"Oklahoma","c":3},{"s":"Virginia","c":3}],"topCountries":[{"c":"United States","n":77},{"c":"United Kingdom","n":7},{"c":"Pakistan","n":7},{"c":"Unknown","n":3},{"c":"Australia","n":2},{"c":"Canada","n":2}],"topSigns":[],"business":28,"personal":69}},"countrySales":[{"c":"United States","rev":2067445,"n":1385},{"c":"Unknown","rev":77456,"n":73},{"c":"Pakistan","rev":33215,"n":19},{"c":"United Kingdom","rev":11038,"n":18},{"c":"Germany","rev":2437,"n":3},{"c":"Mexico","rev":1137,"n":1},{"c":"Portugal","rev":1093,"n":1},{"c":"Spain","rev":587,"n":1},{"c":"Canada","rev":500,"n":4},{"c":"Nigeria","rev":361,"n":1}],"stateSales":[{"s":"California","rev":233078,"c":177},{"s":"Florida","rev":231087,"c":138},{"s":"Texas","rev":206319,"c":134},{"s":"New York","rev":129192,"c":108},{"s":"Unknown","rev":124567,"c":119},{"s":"New Jersey","rev":87823,"c":66},{"s":"Illinois","rev":75847,"c":48},{"s":"Arizona","rev":66676,"c":44},{"s":"Colorado","rev":62523,"c":39},{"s":"Pennsylvania","rev":59751,"c":35},{"s":"Georgia","rev":57879,"c":46},{"s":"Virginia","rev":57079,"c":39},{"s":"Michigan","rev":55251,"c":33},{"s":"North Carolina","rev":54010,"c":37},{"s":"Ohio","rev":53407,"c":31},{"s":"Massachusetts","rev":52985,"c":34},{"s":"Washington","rev":46090,"c":34},{"s":"Missouri","rev":44505,"c":32}],"signReq":[{"t":"3D Metal Back-lit","c":868},{"t":"2D Letter Sign","c":546},{"t":"3D Frontlit","c":386},{"t":"Backlit","c":386},{"t":"Acrylic Front-lit","c":303},{"t":"Blade Sign","c":219},{"t":"Lightbox Sign","c":180},{"t":"Halo lit / 3D Metal Backlit Signs","c":38},{"t":"Push Through / Push-Thru Letters","c":27},{"t":"Flat cut signs / 2D Letter Sign","c":25},{"t":"Face lit / 3D Frontlit Signs","c":21},{"t":"Fabricated / 3D Non-Lit Signs / 3D Metal Letters","c":20},{"t":"Lightbox / Cabinet Signs","c":5}],"signSales":[{"t":"3D Metal Back-lit","rev":214337,"c":168,"avg":1276},{"t":"3D Frontlit","rev":84796,"c":48,"avg":1767},{"t":"Backlit","rev":84796,"c":48,"avg":1767},{"t":"2D Letter Sign","rev":82763,"c":107,"avg":773},{"t":"Acrylic Front-lit","rev":42763,"c":23,"avg":1859},{"t":"Lightbox Sign","rev":35538,"c":16,"avg":2221},{"t":"Blade Sign","rev":17765,"c":14,"avg":1269},{"t":"Halo lit / 3D Metal Backlit Signs","rev":6383,"c":4,"avg":1596},{"t":"Face lit / 3D Frontlit Signs","rev":4501,"c":3,"avg":1500},{"t":"Lightbox / Cabinet Signs","rev":1882,"c":1,"avg":1882},{"t":"Fabricated / 3D Non-Lit Signs / 3D Metal Letters","rev":765,"c":2,"avg":382},{"t":"Flat cut signs / 2D Letter Sign","rev":477,"c":2,"avg":238}],"signConv":[{"t":"Lightbox / Cabinet Signs","req":5,"won":1,"rate":20.0},{"t":"2D Letter Sign","req":546,"won":107,"rate":19.6},{"t":"3D Metal Back-lit","req":868,"won":168,"rate":19.4},{"t":"Face lit / 3D Frontlit Signs","req":21,"won":3,"rate":14.3},{"t":"3D Frontlit","req":386,"won":48,"rate":12.4},{"t":"Backlit","req":386,"won":48,"rate":12.4},{"t":"Halo lit / 3D Metal Backlit Signs","req":38,"won":4,"rate":10.5},{"t":"Fabricated / 3D Non-Lit Signs / 3D Metal Letters","req":20,"won":2,"rate":10.0},{"t":"Lightbox Sign","req":180,"won":16,"rate":8.9},{"t":"Flat cut signs / 2D Letter Sign","req":25,"won":2,"rate":8.0},{"t":"Acrylic Front-lit","req":303,"won":23,"rate":7.6},{"t":"Blade Sign","req":219,"won":14,"rate":6.4},{"t":"Push Through / Push-Thru Letters","req":27,"won":1,"rate":3.7}],"priceDist":[{"r":"$0-500","Won":339,"Lost":484,"Cold":0,"New":649,"In_Progress":392,"Open":217,"Connected":25,"Attempt_to_Connect":24},{"r":"$500-1K","Won":404,"Lost":428,"Cold":0,"New":142,"In_Progress":999,"Open":376,"Connected":14,"Attempt_to_Connect":18},{"r":"$1K-2K","Won":457,"Lost":673,"Cold":0,"New":256,"In_Progress":1789,"Open":636,"Connected":29,"Attempt_to_Connect":31},{"r":"$2K-3K","Won":154,"Lost":314,"Cold":0,"New":105,"In_Progress":827,"Open":244,"Connected":11,"Attempt_to_Connect":13},{"r":"$3K-5K","Won":94,"Lost":217,"Cold":0,"New":66,"In_Progress":487,"Open":140,"Connected":11,"Attempt_to_Connect":8},{"r":"$5K-10K","Won":44,"Lost":127,"Cold":0,"New":53,"In_Progress":278,"Open":67,"Connected":7,"Attempt_to_Connect":1},{"r":"$10K+","Won":14,"Lost":75,"Cold":0,"New":13,"In_Progress":94,"Open":25,"Connected":0,"Attempt_to_Connect":3}],"priceRange":{"min":0,"max":17870,"mean":1458,"median":1007,"q25":535,"q75":1738},"priceConv":[{"r":"$0-500","total":2081,"won":339,"rate":16.3},{"r":"$500-1K","total":2349,"won":404,"rate":17.2},{"r":"$1K-2K","total":3811,"won":457,"rate":12.0},{"r":"$2K-3K","total":1644,"won":154,"rate":9.4},{"r":"$3K-5K","total":1004,"won":94,"rate":9.4},{"r":"$5K-10K","total":569,"won":44,"rate":7.7},{"r":"$10K+","total":221,"won":14,"rate":6.3}],"revConv":[{"rev":"0","total":8926,"won":639,"rate":7.2},{"rev":"1","total":1448,"won":312,"rate":21.5},{"rev":"2","total":622,"won":221,"rate":35.5},{"rev":"3","total":271,"won":106,"rate":39.1},{"rev":"4","total":171,"won":92,"rate":53.8},{"rev":"5","total":88,"won":53,"rate":60.2},{"rev":"6","total":48,"won":29,"rate":60.4},{"rev":"7","total":35,"won":20,"rate":57.1},{"rev":"8","total":48,"won":20,"rate":41.7},{"rev":"9","total":8,"won":7,"rate":87.5},{"rev":"10+","total":14,"won":7,"rate":50.0}],"revBeh":[{"m":"0 Rev","Won":639,"Lost":1869,"Cold":0,"New":1008,"In_Progress":3717,"Open":1693,"Connected":96,"Attempt_to_Connect":97},{"m":"1-2","Won":533,"Lost":383,"Cold":0,"New":211,"In_Progress":932,"Open":11,"Connected":1,"Attempt_to_Connect":1},{"m":"3-4","Won":198,"Lost":50,"Cold":0,"New":42,"In_Progress":151,"Open":1,"Connected":0,"Attempt_to_Connect":0},{"m":"5-9","Won":129,"Lost":16,"Cold":0,"New":20,"In_Progress":62,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"m":"10+","Won":7,"Lost":0,"Cold":0,"New":3,"In_Progress":4,"Open":0,"Connected":0,"Attempt_to_Connect":0}],"leadSrc":[{"src":"Google","Won":743,"Lost":1354,"Cold":0,"New":323,"In_Progress":3032,"Open":748,"Connected":32,"Attempt_to_Connect":37},{"src":"Not a Lead","Won":647,"Lost":765,"Cold":0,"New":718,"In_Progress":1778,"Open":648,"Connected":37,"Attempt_to_Connect":33},{"src":"Not Available","Won":115,"Lost":189,"Cold":0,"New":242,"In_Progress":54,"Open":277,"Connected":25,"Attempt_to_Connect":22},{"src":"FaceBook","Won":1,"Lost":4,"Cold":0,"New":0,"In_Progress":2,"Open":19,"Connected":0,"Attempt_to_Connect":3},{"src":"Instagram","Won":0,"Lost":2,"Cold":0,"New":1,"In_Progress":0,"Open":10,"Connected":1,"Attempt_to_Connect":2},{"src":"Bing","Won":0,"Lost":4,"Cold":0,"New":0,"In_Progress":0,"Open":3,"Connected":2,"Attempt_to_Connect":1}],"monthly":[{"m":"Feb'24","rev":0,"c":4,"leads":122},{"m":"Mar'24","rev":7236,"c":88,"leads":595},{"m":"Apr'24","rev":43702,"c":63,"leads":680},{"m":"May'24","rev":42147,"c":29,"leads":467},{"m":"Jun'24","rev":65587,"c":33,"leads":628},{"m":"Jul'24","rev":121973,"c":62,"leads":601},{"m":"Aug'24","rev":60958,"c":43,"leads":512},{"m":"Sep'24","rev":89523,"c":43,"leads":337},{"m":"Oct'24","rev":137533,"c":70,"leads":546},{"m":"Nov'24","rev":80900,"c":51,"leads":375},{"m":"Dec'24","rev":128348,"c":53,"leads":327},{"m":"Jan'25","rev":140879,"c":75,"leads":578},{"m":"Feb'25","rev":119880,"c":81,"leads":501},{"m":"Mar'25","rev":117724,"c":64,"leads":419},{"m":"Apr'25","rev":128773,"c":84,"leads":558},{"m":"May'25","rev":93602,"c":66,"leads":561},{"m":"Jun'25","rev":60828,"c":43,"leads":369},{"m":"Jul'25","rev":98592,"c":62,"leads":446},{"m":"Aug'25","rev":109573,"c":54,"leads":375},{"m":"Sep'25","rev":81812,"c":58,"leads":418},{"m":"Oct'25","rev":88340,"c":66,"leads":352},{"m":"Nov'25","rev":74444,"c":66,"leads":396},{"m":"Dec'25","rev":105844,"c":73,"leads":410},{"m":"Jan'26","rev":85032,"c":70,"leads":514},{"m":"Feb'26","rev":76192,"c":72,"leads":549},{"m":"Mar'26","rev":35846,"c":33,"leads":324},{"m":"Apr'26","rev":0,"c":0,"leads":21}],"daily":[{"d":"Mon","leads":1603,"c":190,"rev":267294,"rate":11.9},{"d":"Tue","leads":2023,"c":261,"rev":363307,"rate":12.9},{"d":"Wed","leads":1981,"c":262,"rev":375358,"rate":13.2},{"d":"Thu","leads":1959,"c":238,"rev":368610,"rate":12.1},{"d":"Fri","leads":1784,"c":242,"rev":379074,"rate":13.6},{"d":"Sat","leads":1450,"c":170,"rev":271076,"rate":11.7},{"d":"Sun","leads":1182,"c":143,"rev":170549,"rate":12.1}],"hourly":[{"h":0,"leads":742,"c":86,"rate":11.6},{"h":1,"leads":791,"c":106,"rate":13.4},{"h":2,"leads":714,"c":92,"rate":12.9},{"h":3,"leads":593,"c":66,"rate":11.1},{"h":4,"leads":578,"c":77,"rate":13.3},{"h":5,"leads":401,"c":42,"rate":10.5},{"h":6,"leads":366,"c":53,"rate":14.5},{"h":7,"leads":398,"c":67,"rate":16.8},{"h":8,"leads":454,"c":54,"rate":11.9},{"h":9,"leads":415,"c":57,"rate":13.7},{"h":10,"leads":670,"c":85,"rate":12.7},{"h":11,"leads":311,"c":35,"rate":11.3},{"h":12,"leads":263,"c":19,"rate":7.2},{"h":13,"leads":132,"c":8,"rate":6.1},{"h":14,"leads":210,"c":18,"rate":8.6},{"h":15,"leads":471,"c":50,"rate":10.6},{"h":16,"leads":424,"c":42,"rate":9.9},{"h":17,"leads":224,"c":22,"rate":9.8},{"h":18,"leads":258,"c":29,"rate":11.2},{"h":19,"leads":434,"c":73,"rate":16.8},{"h":20,"leads":999,"c":126,"rate":12.6},{"h":21,"leads":690,"c":86,"rate":12.5},{"h":22,"leads":697,"c":98,"rate":14.1},{"h":23,"leads":747,"c":115,"rate":15.4}],"emailType":[{"cat":"Won","B":671,"P":834},{"cat":"Lost","B":673,"P":1645},{"cat":"Cold","B":0,"P":0},{"cat":"New","B":415,"P":869},{"cat":"In_Progress","B":1286,"P":3578},{"cat":"Open","B":427,"P":1278},{"cat":"Connected","B":42,"P":55},{"cat":"Attempt_to_Connect","B":28,"P":69}],"journey":[{"j":"New","Won":130,"Lost":1153,"Cold":0,"New":875,"In_Progress":2615,"Open":1,"Connected":0,"Attempt_to_Connect":0},{"j":"Not Available","Won":344,"Lost":764,"Cold":0,"New":263,"In_Progress":740,"Open":1660,"Connected":95,"Attempt_to_Connect":98},{"j":"Visited","Won":50,"Lost":309,"Cold":0,"New":72,"In_Progress":1139,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"j":"Purchased","Won":672,"Lost":2,"Cold":0,"New":24,"In_Progress":0,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"j":"Added To Cart","Won":150,"Lost":49,"Cold":0,"New":30,"In_Progress":203,"Open":15,"Connected":2,"Attempt_to_Connect":0},{"j":"Begin Checkout","Won":152,"Lost":37,"Cold":0,"New":19,"In_Progress":155,"Open":25,"Connected":0,"Attempt_to_Connect":0},{"j":"Abondoned Checkout","Won":8,"Lost":4,"Cold":0,"New":1,"In_Progress":14,"Open":4,"Connected":0,"Attempt_to_Connect":0}],"traffic":[{"src":"Not a Lead","Won":528,"Lost":679,"Cold":0,"New":686,"In_Progress":1452,"Open":648,"Connected":37,"Attempt_to_Connect":33},{"src":"Google PPC","Won":472,"Lost":706,"Cold":0,"New":202,"In_Progress":2056,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"src":"Google Organic","Won":391,"Lost":734,"Cold":0,"New":154,"In_Progress":1305,"Open":748,"Connected":32,"Attempt_to_Connect":37},{"src":"Not Available","Won":114,"Lost":189,"Cold":0,"New":241,"In_Progress":50,"Open":277,"Connected":25,"Attempt_to_Connect":22},{"src":"FaceBook","Won":1,"Lost":4,"Cold":0,"New":0,"In_Progress":2,"Open":19,"Connected":0,"Attempt_to_Connect":3},{"src":"Instagram","Won":0,"Lost":2,"Cold":0,"New":1,"In_Progress":0,"Open":10,"Connected":1,"Attempt_to_Connect":2},{"src":"Bing","Won":0,"Lost":4,"Cold":0,"New":0,"In_Progress":0,"Open":3,"Connected":2,"Attempt_to_Connect":1},{"src":"checkmate","Won":0,"Lost":0,"Cold":0,"New":0,"In_Progress":1,"Open":0,"Connected":0,"Attempt_to_Connect":0}],"utmTerms":[{"k":"backlit sign","c":90},{"k":"logo signs for business","c":55},{"k":"corporate signage","c":43},{"k":"3d signs","c":38},{"k":"sign design","c":38},{"k":"signmakerz","c":26},{"k":"acrylic sign","c":16},{"k":"custom backlit signage","c":15},{"k":"metal sign","c":13},{"k":"business sign","c":11},{"k":"indoor signs for business","c":9},{"k":"storefront signs","c":8},{"k":"illuminated sign","c":8},{"k":"acrylic business sign","c":8},{"k":"light up signs for business","c":8}],"utmSources":[{"k":"adwords","c":3446},{"k":"copyToPasteBoard","c":29},{"k":"hs_automation","c":14},{"k":"hs_sms","c":10},{"k":"referral","c":8},{"k":"hs_email","c":3},{"k":"chatgpt.com","c":2},{"k":"checkmate","c":2},{"k":"email","c":1},{"k":"EmailORW1st","c":1},{"k":"trustpilot","c":1},{"k":"shopify_email","c":1}],"wonDur":[{"r":"<1d","c":237},{"r":"1-3d","c":288},{"r":"3-7d","c":255},{"r":"1-2wk","c":199},{"r":"2-4wk","c":201},{"r":"1-3mo","c":193},{"r":"3mo+","c":133}],"wonDurStats":{"mean":29.0,"median":6.4},"targeting":{"Lost":{"count":2318,"avgQuote":2182,"medQuote":1233,"topStates":[{"k":"California","c":236},{"k":"Florida","c":231},{"k":"Texas","c":223},{"k":"New York","c":150},{"k":"Georgia","c":112},{"k":"Illinois","c":90},{"k":"New Jersey","c":62},{"k":"Massachusetts","c":56}],"topSigns":[{"k":"3D Metal Back-lit","c":145},{"k":"2D Letter Sign","c":84},{"k":"3D Frontlit","c":67},{"k":"Backlit","c":67},{"k":"Blade Sign","c":46},{"k":"Acrylic Front-lit","c":42},{"k":"Lightbox Sign","c":37},{"k":"Lightbox / Cabinet Signs","c":2}],"business":673,"personal":1645},"New":{"count":1284,"avgQuote":1186,"medQuote":469,"topStates":[{"k":"California","c":86},{"k":"Florida","c":65},{"k":"New York","c":65},{"k":"Texas","c":60},{"k":"Georgia","c":37},{"k":"Massachusetts","c":26},{"k":"Washington","c":24},{"k":"North Carolina","c":22}],"topSigns":[{"k":"3D Metal Back-lit","c":36},{"k":"Acrylic Front-lit","c":36},{"k":"2D Letter Sign","c":29},{"k":"Blade Sign","c":28},{"k":"3D Frontlit","c":22},{"k":"Backlit","c":22},{"k":"Lightbox Sign","c":17},{"k":"Flat cut signs / 2D Letter Sign","c":5}],"business":415,"personal":869},"In_Progress":{"count":4866,"avgQuote":2239,"medQuote":1516,"topStates":[{"k":"California","c":513},{"k":"Florida","c":461},{"k":"Texas","c":431},{"k":"New York","c":276},{"k":"Georgia","c":226},{"k":"Illinois","c":196},{"k":"North Carolina","c":163},{"k":"New Jersey","c":149}],"topSigns":[{"k":"3D Metal Back-lit","c":515},{"k":"2D Letter Sign","c":326},{"k":"3D Frontlit","c":249},{"k":"Backlit","c":249},{"k":"Acrylic Front-lit","c":202},{"k":"Blade Sign","c":131},{"k":"Lightbox Sign","c":110},{"k":"Halo lit / 3D Metal Backlit Signs","c":30}],"business":1286,"personal":3578},"Open":{"count":1705,"avgQuote":1910,"medQuote":1299,"topStates":[{"k":"Florida","c":152},{"k":"California","c":144},{"k":"Texas","c":134},{"k":"Georgia","c":97},{"k":"New York","c":74},{"k":"Illinois","c":61},{"k":"North Carolina","c":48},{"k":"Virginia","c":47}],"topSigns":[],"business":427,"personal":1278},"Connected":{"count":97,"avgQuote":1785,"medQuote":1275,"topStates":[{"k":"California","c":11},{"k":"Florida","c":7},{"k":"Georgia","c":5},{"k":"Texas","c":5},{"k":"North Carolina","c":4},{"k":"Michigan","c":4},{"k":"New Jersey","c":4},{"k":"New York","c":4}],"topSigns":[],"business":42,"personal":55},"Attempt_to_Connect":{"count":98,"avgQuote":1685,"medQuote":1140,"topStates":[{"k":"Florida","c":11},{"k":"Texas","c":7},{"k":"New York","c":7},{"k":"California","c":5},{"k":"Georgia","c":5},{"k":"Washington","c":4},{"k":"Massachusetts","c":3},{"k":"Alabama","c":3}],"topSigns":[],"business":28,"personal":69}}},"Signage.com":{"name":"Signage.com","total":753,"status":{"Won":10,"Lost":743,"Cold":0,"New":0,"In_Progress":0,"Open":0,"Connected":0,"Attempt_to_Connect":0,"Invoice_Sent":0,"Revisions_Negotiations":0,"Opt_Out":0,"Unqualified":0,"Not_Available":0,"Duplicate":0,"Other":0},"stats":{"Won":{"count":10,"avgP":2063,"medP":1196,"minP":0,"maxP":6942,"avgR":2.0,"totRev":20630,"cpl":20.0,"epl":10.0},"Lost":{"count":743,"avgP":1274,"medP":159,"minP":0,"maxP":26282,"avgR":0.16,"totRev":946606,"cpl":8.34,"epl":4.17},"Cold":{"count":0,"avgP":0,"medP":0,"minP":0,"maxP":0,"avgR":0,"totRev":0,"cpl":0,"epl":0},"New":{"count":0,"avgP":0,"medP":0,"minP":0,"maxP":0,"avgR":0,"totRev":0,"cpl":0,"epl":0},"In_Progress":{"count":0,"avgP":0,"medP":0,"minP":0,"maxP":0,"avgR":0,"totRev":0,"cpl":0,"epl":0},"Open":{"count":0,"avgP":0,"medP":0,"minP":0,"maxP":0,"avgR":0,"totRev":0,"cpl":0,"epl":0},"Connected":{"count":0,"avgP":0,"medP":0,"minP":0,"maxP":0,"avgR":0,"totRev":0,"cpl":0,"epl":0},"Attempt_to_Connect":{"count":0,"avgP":0,"medP":0,"minP":0,"maxP":0,"avgR":0,"totRev":0,"cpl":0,"epl":0}},"perBucket":{"Won":{"topStates":[{"s":"Unknown","c":10}],"topCountries":[{"c":"United States","n":8},{"c":"Unknown","n":2}],"topSigns":[["Flat Cut Letters",3],["Lightbox Sign",2],["3D Frontlit",1],["Backlit",1],["Acrylic Face-Lit",1],["3D Metal Back-Lit",1],["3D Blade Sign",1]],"business":3,"personal":7},"Lost":{"topStates":[{"s":"Unknown","c":743}],"topCountries":[{"c":"United States","n":430},{"c":"Unknown","n":193},{"c":"South Africa","n":31},{"c":"India","n":19},{"c":"Philippines","n":10},{"c":"Germany","n":8},{"c":"Canada","n":7},{"c":"Sweden","n":7}],"topSigns":[["3D Metal Back-Lit",57],["Acrylic Face-Lit",52],["Flat Cut Letters",41],["Lightbox Sign",35],["3D Front-Lit",34],["Back-Lit",34],["3D Frontlit",34],["Backlit",34],["3D Blade Sign",20],["Lightbox",17]],"business":213,"personal":530}},"countrySales":[{"c":"United States","rev":18890,"n":8},{"c":"Unknown","rev":1740,"n":2}],"stateSales":[{"s":"Unknown","rev":20630,"c":10}],"signReq":[{"t":"3D Metal Back-Lit","c":58},{"t":"Acrylic Face-Lit","c":53},{"t":"Flat Cut Letters","c":44},{"t":"Lightbox Sign","c":37},{"t":"3D Frontlit","c":35},{"t":"Backlit","c":35},{"t":"3D Front-Lit","c":34},{"t":"Back-Lit","c":34},{"t":"3D Blade Sign","c":21},{"t":"Lightbox","c":17},{"t":"Halo-Lit (Back-lit)","c":16},{"t":"Acrylic","c":13},{"t":"Halo-Lit","c":9},{"t":"Face &amp","c":8},{"t":"Painted Finish (Same as logo)","c":8}],"signSales":[{"t":"Lightbox Sign","rev":8393,"c":2,"avg":4196},{"t":"Flat Cut Letters","rev":6444,"c":3,"avg":2148},{"t":"Acrylic Face-Lit","rev":4880,"c":1,"avg":4880},{"t":"3D Metal Back-Lit","rev":4880,"c":1,"avg":4880},{"t":"3D Blade Sign","rev":4880,"c":1,"avg":4880},{"t":"3D Frontlit","rev":0,"c":1,"avg":0},{"t":"Backlit","rev":0,"c":1,"avg":0}],"signConv":[{"t":"Flat Cut Letters","req":44,"won":3,"rate":6.8},{"t":"Lightbox Sign","req":37,"won":2,"rate":5.4},{"t":"3D Blade Sign","req":21,"won":1,"rate":4.8},{"t":"3D Frontlit","req":35,"won":1,"rate":2.9},{"t":"Backlit","req":35,"won":1,"rate":2.9},{"t":"Acrylic Face-Lit","req":53,"won":1,"rate":1.9},{"t":"3D Metal Back-Lit","req":58,"won":1,"rate":1.7},{"t":"3D Front-Lit","req":34,"won":0,"rate":0.0},{"t":"Back-Lit","req":34,"won":0,"rate":0.0},{"t":"Lightbox","req":17,"won":0,"rate":0.0},{"t":"Halo-Lit (Back-lit)","req":16,"won":0,"rate":0.0},{"t":"Acrylic","req":13,"won":0,"rate":0.0},{"t":"Halo-Lit","req":9,"won":0,"rate":0.0},{"t":"Face &amp","req":8,"won":0,"rate":0.0},{"t":"Painted Finish (Same as logo)","req":8,"won":0,"rate":0.0}],"priceDist":[{"r":"$0-500","Won":2,"Lost":389,"Cold":0,"New":0,"In_Progress":0,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"r":"$500-1K","Won":3,"Lost":43,"Cold":0,"New":0,"In_Progress":0,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"r":"$1K-2K","Won":2,"Lost":138,"Cold":0,"New":0,"In_Progress":0,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"r":"$2K-3K","Won":0,"Lost":82,"Cold":0,"New":0,"In_Progress":0,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"r":"$3K-5K","Won":2,"Lost":63,"Cold":0,"New":0,"In_Progress":0,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"r":"$5K-10K","Won":1,"Lost":19,"Cold":0,"New":0,"In_Progress":0,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"r":"$10K+","Won":0,"Lost":9,"Cold":0,"New":0,"In_Progress":0,"Open":0,"Connected":0,"Attempt_to_Connect":0}],"priceRange":{"min":0,"max":6942,"mean":2063,"median":1196,"q25":660,"q75":2897},"priceConv":[{"r":"$0-500","total":391,"won":2,"rate":0.5},{"r":"$500-1K","total":46,"won":3,"rate":6.5},{"r":"$1K-2K","total":140,"won":2,"rate":1.4},{"r":"$2K-3K","total":82,"won":0,"rate":0.0},{"r":"$3K-5K","total":65,"won":2,"rate":3.1},{"r":"$5K-10K","total":20,"won":1,"rate":5.0},{"r":"$10K+","total":9,"won":0,"rate":0.0}],"revConv":[{"rev":"0","total":674,"won":4,"rate":0.6},{"rev":"1","total":51,"won":2,"rate":3.9},{"rev":"2","total":17,"won":2,"rate":11.8},{"rev":"3","total":4,"won":0,"rate":0.0}],"revBeh":[{"m":"0 Rev","Won":4,"Lost":670,"Cold":0,"New":0,"In_Progress":0,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"m":"1-2","Won":4,"Lost":64,"Cold":0,"New":0,"In_Progress":0,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"m":"3-4","Won":0,"Lost":6,"Cold":0,"New":0,"In_Progress":0,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"m":"5-9","Won":2,"Lost":3,"Cold":0,"New":0,"In_Progress":0,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"m":"10+","Won":0,"Lost":0,"Cold":0,"New":0,"In_Progress":0,"Open":0,"Connected":0,"Attempt_to_Connect":0}],"leadSrc":[{"src":"Google","Won":6,"Lost":412,"Cold":0,"New":0,"In_Progress":0,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"src":"Not a Lead","Won":3,"Lost":312,"Cold":0,"New":0,"In_Progress":0,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"src":"Not Available","Won":1,"Lost":18,"Cold":0,"New":0,"In_Progress":0,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"src":"FaceBook","Won":0,"Lost":1,"Cold":0,"New":0,"In_Progress":0,"Open":0,"Connected":0,"Attempt_to_Connect":0}],"monthly":[{"m":"Feb'25","rev":0,"c":0,"leads":9},{"m":"Mar'25","rev":0,"c":0,"leads":1},{"m":"Apr'25","rev":0,"c":0,"leads":68},{"m":"May'25","rev":1740,"c":2,"leads":57},{"m":"Jun'25","rev":0,"c":0,"leads":1},{"m":"Jul'25","rev":0,"c":0,"leads":18},{"m":"Aug'25","rev":770,"c":1,"leads":47},{"m":"Sep'25","rev":3283,"c":1,"leads":34},{"m":"Oct'25","rev":0,"c":0,"leads":4},{"m":"Nov'25","rev":0,"c":0,"leads":7},{"m":"Dec'25","rev":0,"c":0,"leads":15},{"m":"Feb'26","rev":0,"c":0,"leads":76},{"m":"Mar'26","rev":14836,"c":6,"leads":399},{"m":"Apr'26","rev":0,"c":0,"leads":17}],"daily":[{"d":"Mon","leads":96,"c":1,"rev":1451,"rate":1.0},{"d":"Tue","leads":172,"c":4,"rev":6620,"rate":2.3},{"d":"Wed","leads":131,"c":2,"rev":4223,"rate":1.5},{"d":"Thu","leads":118,"c":2,"rev":7712,"rate":1.7},{"d":"Fri","leads":154,"c":1,"rev":624,"rate":0.6},{"d":"Sat","leads":47,"c":0,"rev":0,"rate":0.0},{"d":"Sun","leads":35,"c":0,"rev":0,"rate":0.0}],"hourly":[{"h":0,"leads":32,"c":0,"rate":0.0},{"h":1,"leads":33,"c":0,"rate":0.0},{"h":2,"leads":35,"c":1,"rate":2.9},{"h":3,"leads":34,"c":1,"rate":2.9},{"h":4,"leads":35,"c":0,"rate":0.0},{"h":5,"leads":29,"c":1,"rate":3.4},{"h":6,"leads":40,"c":0,"rate":0.0},{"h":7,"leads":24,"c":0,"rate":0.0},{"h":8,"leads":23,"c":1,"rate":4.3},{"h":9,"leads":22,"c":0,"rate":0.0},{"h":10,"leads":32,"c":0,"rate":0.0},{"h":11,"leads":25,"c":0,"rate":0.0},{"h":12,"leads":14,"c":0,"rate":0.0},{"h":13,"leads":20,"c":0,"rate":0.0},{"h":14,"leads":15,"c":0,"rate":0.0},{"h":15,"leads":33,"c":0,"rate":0.0},{"h":16,"leads":67,"c":0,"rate":0.0},{"h":17,"leads":20,"c":1,"rate":5.0},{"h":18,"leads":21,"c":0,"rate":0.0},{"h":19,"leads":34,"c":1,"rate":2.9},{"h":20,"leads":37,"c":1,"rate":2.7},{"h":21,"leads":42,"c":0,"rate":0.0},{"h":22,"leads":49,"c":2,"rate":4.1},{"h":23,"leads":37,"c":1,"rate":2.7}],"emailType":[{"cat":"Won","B":3,"P":7},{"cat":"Lost","B":213,"P":530},{"cat":"Cold","B":0,"P":0},{"cat":"New","B":0,"P":0},{"cat":"In_Progress","B":0,"P":0},{"cat":"Open","B":0,"P":0},{"cat":"Connected","B":0,"P":0},{"cat":"Attempt_to_Connect","B":0,"P":0}],"journey":[{"j":"New","Won":1,"Lost":463,"Cold":0,"New":0,"In_Progress":0,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"j":"Visited","Won":2,"Lost":238,"Cold":0,"New":0,"In_Progress":0,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"j":"Begin Checkout","Won":0,"Lost":21,"Cold":0,"New":0,"In_Progress":0,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"j":"Added to cart","Won":1,"Lost":13,"Cold":0,"New":0,"In_Progress":0,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"j":"Abandoned Cart","Won":0,"Lost":8,"Cold":0,"New":0,"In_Progress":0,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"j":"Purchased","Won":6,"Lost":0,"Cold":0,"New":0,"In_Progress":0,"Open":0,"Connected":0,"Attempt_to_Connect":0}],"traffic":[{"src":"Google Organic","Won":6,"Lost":412,"Cold":0,"New":0,"In_Progress":0,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"src":"Not a Lead","Won":3,"Lost":312,"Cold":0,"New":0,"In_Progress":0,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"src":"Not Available","Won":1,"Lost":18,"Cold":0,"New":0,"In_Progress":0,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"src":"FaceBook","Won":0,"Lost":1,"Cold":0,"New":0,"In_Progress":0,"Open":0,"Connected":0,"Attempt_to_Connect":0}],"utmTerms":[],"utmSources":[],"wonDur":[{"r":"<1d","c":1},{"r":"1-3d","c":2},{"r":"3-7d","c":2},{"r":"1-2wk","c":2},{"r":"2-4wk","c":2},{"r":"1-3mo","c":0},{"r":"3mo+","c":1}],"wonDurStats":{"mean":35.9,"median":6.5},"targeting":{"Lost":{"count":743,"avgQuote":1274,"medQuote":159,"topStates":[],"topSigns":[{"k":"3D Metal Back-Lit","c":57},{"k":"Acrylic Face-Lit","c":52},{"k":"Flat Cut Letters","c":41},{"k":"Lightbox Sign","c":35},{"k":"3D Front-Lit","c":34},{"k":"Back-Lit","c":34},{"k":"3D Frontlit","c":34},{"k":"Backlit","c":34}],"business":213,"personal":530}}},"Signage.inc":{"name":"Signage.inc","total":972,"status":{"Won":118,"Lost":269,"Cold":207,"New":63,"In_Progress":314,"Open":0,"Connected":0,"Attempt_to_Connect":0,"Invoice_Sent":0,"Revisions_Negotiations":0,"Opt_Out":0,"Unqualified":0,"Not_Available":1,"Duplicate":0,"Other":0},"stats":{"Won":{"count":118,"avgP":1315,"medP":1090,"minP":148,"maxP":5968,"avgR":1.93,"totRev":155225,"cpl":38.98,"epl":11.86},"Lost":{"count":269,"avgP":2653,"medP":1500,"minP":0,"maxP":35920,"avgR":0.54,"totRev":713588,"cpl":46.84,"epl":26.39},"Cold":{"count":207,"avgP":2546,"medP":1725,"minP":0,"maxP":25600,"avgR":0.45,"totRev":526929,"cpl":36.23,"epl":23.19},"New":{"count":63,"avgP":1639,"medP":390,"minP":0,"maxP":19547,"avgR":0.68,"totRev":103237,"cpl":14.29,"epl":11.11},"In_Progress":{"count":314,"avgP":2672,"medP":1428,"minP":0,"maxP":103036,"avgR":0.58,"totRev":839057,"cpl":32.17,"epl":15.61},"Open":{"count":0,"avgP":0,"medP":0,"minP":0,"maxP":0,"avgR":0,"totRev":0,"cpl":0,"epl":0},"Connected":{"count":0,"avgP":0,"medP":0,"minP":0,"maxP":0,"avgR":0,"totRev":0,"cpl":0,"epl":0},"Attempt_to_Connect":{"count":0,"avgP":0,"medP":0,"minP":0,"maxP":0,"avgR":0,"totRev":0,"cpl":0,"epl":0}},"perBucket":{"Won":{"topStates":[{"s":"Unknown","c":47},{"s":"California","c":8},{"s":"New York","c":7},{"s":"Florida","c":5},{"s":"New Jersey","c":5},{"s":"Virginia","c":5},{"s":"Georgia","c":4},{"s":"Illinois","c":4},{"s":"Washington","c":4},{"s":"North Carolina","c":3},{"s":"Texas","c":3},{"s":"Pennsylvania","c":3}],"topCountries":[{"c":"United States","n":98},{"c":"Unknown","n":14},{"c":"Pakistan","n":2},{"c":"France","n":1},{"c":"India","n":1},{"c":"Japan","n":1},{"c":"Canada","n":1}],"topSigns":[["3D Metal Backlit",20],["Flat Cut Letters",18],["3D Frontlit",10],["Backlit",10],["Acrylic Front-lit",8],["3D Blade Sign",2],["Lightbox Sign",1]],"business":61,"personal":57},"Lost":{"topStates":[{"s":"Unknown","c":160},{"s":"California","c":15},{"s":"Florida","c":11},{"s":"Georgia","c":9},{"s":"Illinois","c":7},{"s":"New York","c":7},{"s":"New Jersey","c":5},{"s":"Texas","c":5},{"s":"Michigan","c":4},{"s":"Colorado","c":3},{"s":"Minnesota","c":3},{"s":"Louisiana","c":3}],"topCountries":[{"c":"United States","n":214},{"c":"Unknown","n":35},{"c":"Pakistan","n":11},{"c":"Canada","n":5},{"c":"Philippines","n":2},{"c":"Mexico","n":1},{"c":"India","n":1}],"topSigns":[["3D Metal Backlit",30],["Acrylic Front-lit",15],["3D Frontlit",12],["Backlit",12],["3D Blade Sign",8],["Flat Cut Letters",8],["Lightbox Sign",6],["Lightbox",2],["Fabricated / 3D Non-Lit Signs / 3D Metal Letters",2],["Halo lit / 3D Metal Backlit Signs",1]],"business":108,"personal":161},"Cold":{"topStates":[{"s":"Unknown","c":161},{"s":"Florida","c":5},{"s":"New York","c":4},{"s":"Texas","c":4},{"s":"Oregon","c":3},{"s":"Georgia","c":3},{"s":"Idaho","c":3},{"s":"California","c":3},{"s":"Pennsylvania","c":2},{"s":"Tennessee","c":2},{"s":"Wisconsin","c":2},{"s":"Michigan","c":2}],"topCountries":[{"c":"United States","n":181},{"c":"Unknown","n":21},{"c":"Pakistan","n":4},{"c":"Switzerland","n":1}],"topSigns":[],"business":61,"personal":146},"New":{"topStates":[{"s":"Unknown","c":43},{"s":"New York","c":3},{"s":"Georgia","c":3},{"s":"Texas","c":3},{"s":"Florida","c":2},{"s":"California","c":2},{"s":"Nebraska","c":2},{"s":"Ohio","c":1},{"s":"Indiana","c":1},{"s":"Pennsylvania","c":1},{"s":"Kentucky","c":1},{"s":"Iowa","c":1}],"topCountries":[{"c":"United States","n":40},{"c":"Pakistan","n":13},{"c":"Unknown","n":9},{"c":"Switzerland","n":1}],"topSigns":[["3D Metal Backlit",14],["Acrylic Front-lit",10],["3D Blade Sign",6],["Lightbox Sign",3],["Flat Cut Letters",3],["3D Frontlit",1],["Backlit",1],["Lightbox",1],["3D Signages",1]],"business":36,"personal":27},"In_Progress":{"topStates":[{"s":"Unknown","c":67},{"s":"Florida","c":27},{"s":"California","c":26},{"s":"New York","c":21},{"s":"Texas","c":20},{"s":"Ohio","c":12},{"s":"New Jersey","c":10},{"s":"Pennsylvania","c":9},{"s":"Georgia","c":9},{"s":"Maryland","c":9},{"s":"Illinois","c":8},{"s":"Arizona","c":8}],"topCountries":[{"c":"United States","n":254},{"c":"Unknown","n":35},{"c":"Pakistan","n":8},{"c":"Philippines","n":5},{"c":"Canada","n":4},{"c":"Brazil","n":2},{"c":"India","n":2},{"c":"Mexico","n":2}],"topSigns":[["3D Metal Backlit",76],["3D Frontlit",36],["Backlit",36],["Acrylic Front-lit",36],["Flat Cut Letters",28],["Lightbox Sign",19],["Lightbox",17],["3D Blade Sign",14],["Halo lit / 3D Metal Backlit Signs",10],["Face lit / 3D Frontlit Signs",8]],"business":135,"personal":179}},"countrySales":[{"c":"United States","rev":123373,"n":98},{"c":"Unknown","rev":26142,"n":14},{"c":"Pakistan","rev":2568,"n":2},{"c":"India","rev":1334,"n":1},{"c":"Canada","rev":1076,"n":1},{"c":"Japan","rev":564,"n":1},{"c":"France","rev":167,"n":1}],"stateSales":[{"s":"Unknown","rev":76732,"c":47},{"s":"California","rev":7774,"c":8},{"s":"Virginia","rev":6556,"c":5},{"s":"Georgia","rev":6051,"c":4},{"s":"New York","rev":5374,"c":7},{"s":"Washington","rev":4976,"c":4},{"s":"Oregon","rev":4916,"c":1},{"s":"New Jersey","rev":4770,"c":5},{"s":"Michigan","rev":4000,"c":3},{"s":"Texas","rev":3956,"c":3},{"s":"Florida","rev":3951,"c":5},{"s":"Illinois","rev":3107,"c":4},{"s":"Pennsylvania","rev":3107,"c":3},{"s":"North Carolina","rev":2841,"c":3},{"s":"Ohio","rev":2170,"c":2},{"s":"Colorado","rev":2155,"c":2},{"s":"Maryland","rev":2091,"c":2},{"s":"Kansas","rev":2082,"c":1}],"signReq":[{"t":"3D Metal Backlit","c":140},{"t":"Acrylic Front-lit","c":69},{"t":"3D Frontlit","c":59},{"t":"Backlit","c":59},{"t":"Flat Cut Letters","c":57},{"t":"3D Blade Sign","c":30},{"t":"Lightbox Sign","c":29},{"t":"Lightbox","c":20},{"t":"Halo lit / 3D Metal Backlit Signs","c":11},{"t":"Face lit / 3D Frontlit Signs","c":8},{"t":"Fabricated / 3D Non-Lit Signs / 3D Metal Letters","c":6},{"t":"Flat cut signs / 2D Letter Sign","c":5},{"t":"Push Through / Push-Thru Letters","c":5},{"t":"Lightbox / Cabinet Signs","c":3},{"t":"3D Signages","c":1}],"signSales":[{"t":"3D Metal Backlit","rev":19593,"c":20,"avg":980},{"t":"Acrylic Front-lit","rev":13784,"c":8,"avg":1723},{"t":"3D Frontlit","rev":13605,"c":10,"avg":1361},{"t":"Backlit","rev":13605,"c":10,"avg":1361},{"t":"Flat Cut Letters","rev":13532,"c":18,"avg":752},{"t":"3D Blade Sign","rev":1572,"c":2,"avg":786},{"t":"Lightbox Sign","rev":894,"c":1,"avg":894}],"signConv":[{"t":"Flat Cut Letters","req":57,"won":18,"rate":31.6},{"t":"3D Frontlit","req":59,"won":10,"rate":16.9},{"t":"Backlit","req":59,"won":10,"rate":16.9},{"t":"3D Metal Backlit","req":140,"won":20,"rate":14.3},{"t":"Acrylic Front-lit","req":69,"won":8,"rate":11.6},{"t":"3D Blade Sign","req":30,"won":2,"rate":6.7},{"t":"Lightbox Sign","req":29,"won":1,"rate":3.4},{"t":"Lightbox","req":20,"won":0,"rate":0.0},{"t":"Halo lit / 3D Metal Backlit Signs","req":11,"won":0,"rate":0.0},{"t":"Face lit / 3D Frontlit Signs","req":8,"won":0,"rate":0.0},{"t":"Fabricated / 3D Non-Lit Signs / 3D Metal Letters","req":6,"won":0,"rate":0.0},{"t":"Flat cut signs / 2D Letter Sign","req":5,"won":0,"rate":0.0},{"t":"Push Through / Push-Thru Letters","req":5,"won":0,"rate":0.0}],"priceDist":[{"r":"$0-500","Won":14,"Lost":26,"Cold":12,"New":32,"In_Progress":27,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"r":"$500-1K","Won":35,"Lost":58,"Cold":34,"New":4,"In_Progress":77,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"r":"$1K-2K","Won":51,"Lost":82,"Cold":74,"New":11,"In_Progress":106,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"r":"$2K-3K","Won":9,"Lost":41,"Cold":40,"New":8,"In_Progress":40,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"r":"$3K-5K","Won":8,"Lost":30,"Cold":27,"New":4,"In_Progress":28,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"r":"$5K-10K","Won":1,"Lost":20,"Cold":15,"New":2,"In_Progress":23,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"r":"$10K+","Won":0,"Lost":12,"Cold":5,"New":2,"In_Progress":13,"Open":0,"Connected":0,"Attempt_to_Connect":0}],"priceRange":{"min":148,"max":5968,"mean":1315,"median":1090,"q25":785,"q75":1500},"priceConv":[{"r":"$0-500","total":111,"won":14,"rate":12.6},{"r":"$500-1K","total":208,"won":35,"rate":16.8},{"r":"$1K-2K","total":324,"won":51,"rate":15.7},{"r":"$2K-3K","total":138,"won":9,"rate":6.5},{"r":"$3K-5K","total":97,"won":8,"rate":8.2},{"r":"$5K-10K","total":61,"won":1,"rate":1.6},{"r":"$10K+","total":32,"won":0,"rate":0.0}],"revConv":[{"rev":"0","total":648,"won":38,"rate":5.9},{"rev":"1","total":168,"won":28,"rate":16.7},{"rev":"2","total":66,"won":16,"rate":24.2},{"rev":"3","total":35,"won":11,"rate":31.4},{"rev":"4","total":25,"won":11,"rate":44.0},{"rev":"5","total":8,"won":2,"rate":25.0},{"rev":"6","total":8,"won":6,"rate":75.0},{"rev":"7","total":6,"won":3,"rate":50.0},{"rev":"8","total":7,"won":3,"rate":42.9}],"revBeh":[{"m":"0 Rev","Won":38,"Lost":197,"Cold":152,"New":48,"In_Progress":213,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"m":"1-2","Won":44,"Lost":55,"Cold":45,"New":9,"In_Progress":81,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"m":"3-4","Won":22,"Lost":12,"Cold":8,"New":3,"In_Progress":15,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"m":"5-9","Won":14,"Lost":5,"Cold":2,"New":3,"In_Progress":5,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"m":"10+","Won":0,"Lost":0,"Cold":0,"New":0,"In_Progress":0,"Open":0,"Connected":0,"Attempt_to_Connect":0}],"leadSrc":[{"src":"Google","Won":57,"Lost":144,"Cold":120,"New":19,"In_Progress":195,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"src":"Not a Lead","Won":55,"Lost":112,"Cold":75,"New":37,"In_Progress":115,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"src":"Not Available","Won":6,"Lost":12,"Cold":12,"New":7,"In_Progress":4,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"src":"Live Chat","Won":0,"Lost":1,"Cold":0,"New":0,"In_Progress":0,"Open":0,"Connected":0,"Attempt_to_Connect":0}],"monthly":[{"m":"May'25","rev":11388,"c":5,"leads":41},{"m":"Jun'25","rev":11627,"c":5,"leads":72},{"m":"Jul'25","rev":10351,"c":8,"leads":83},{"m":"Aug'25","rev":18835,"c":12,"leads":134},{"m":"Sep'25","rev":21865,"c":15,"leads":151},{"m":"Oct'25","rev":32483,"c":27,"leads":130},{"m":"Nov'25","rev":11179,"c":8,"leads":76},{"m":"Dec'25","rev":6642,"c":8,"leads":54},{"m":"Jan'26","rev":10990,"c":10,"leads":67},{"m":"Feb'26","rev":15301,"c":15,"leads":100},{"m":"Mar'26","rev":4565,"c":5,"leads":62},{"m":"Apr'26","rev":0,"c":0,"leads":2}],"daily":[{"d":"Mon","leads":116,"c":11,"rev":17628,"rate":9.5},{"d":"Tue","leads":175,"c":21,"rev":19410,"rate":12.0},{"d":"Wed","leads":199,"c":22,"rev":28886,"rate":11.1},{"d":"Thu","leads":209,"c":27,"rev":33785,"rate":12.9},{"d":"Fri","leads":130,"c":17,"rev":27368,"rate":13.1},{"d":"Sat","leads":90,"c":13,"rev":14106,"rate":14.4},{"d":"Sun","leads":53,"c":7,"rev":14042,"rate":13.2}],"hourly":[{"h":0,"leads":61,"c":9,"rate":14.8},{"h":1,"leads":67,"c":11,"rate":16.4},{"h":2,"leads":53,"c":10,"rate":18.9},{"h":3,"leads":41,"c":5,"rate":12.2},{"h":4,"leads":48,"c":4,"rate":8.3},{"h":5,"leads":45,"c":6,"rate":13.3},{"h":6,"leads":44,"c":8,"rate":18.2},{"h":7,"leads":39,"c":4,"rate":10.3},{"h":8,"leads":32,"c":2,"rate":6.2},{"h":9,"leads":25,"c":1,"rate":4.0},{"h":10,"leads":32,"c":3,"rate":9.4},{"h":11,"leads":25,"c":1,"rate":4.0},{"h":12,"leads":20,"c":0,"rate":0.0},{"h":13,"leads":26,"c":3,"rate":11.5},{"h":14,"leads":11,"c":0,"rate":0.0},{"h":15,"leads":31,"c":3,"rate":9.7},{"h":16,"leads":29,"c":2,"rate":6.9},{"h":17,"leads":19,"c":3,"rate":15.8},{"h":18,"leads":29,"c":3,"rate":10.3},{"h":19,"leads":41,"c":5,"rate":12.2},{"h":20,"leads":47,"c":8,"rate":17.0},{"h":21,"leads":67,"c":5,"rate":7.5},{"h":22,"leads":68,"c":10,"rate":14.7},{"h":23,"leads":72,"c":12,"rate":16.7}],"emailType":[{"cat":"Won","B":61,"P":57},{"cat":"Lost","B":108,"P":161},{"cat":"Cold","B":61,"P":146},{"cat":"New","B":36,"P":27},{"cat":"In_Progress","B":135,"P":179},{"cat":"Open","B":0,"P":0},{"cat":"Connected","B":0,"P":0},{"cat":"Attempt_to_Connect","B":0,"P":0}],"journey":[{"j":"New","Won":2,"Lost":192,"Cold":157,"New":47,"In_Progress":141,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"j":"Visited","Won":2,"Lost":52,"Cold":26,"New":8,"In_Progress":133,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"j":"Begin Checkout","Won":32,"Lost":13,"Cold":17,"New":5,"In_Progress":24,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"j":"Purchased","Won":64,"Lost":0,"Cold":0,"New":0,"In_Progress":0,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"j":"Added To Cart","Won":18,"Lost":12,"Cold":7,"New":3,"In_Progress":16,"Open":0,"Connected":0,"Attempt_to_Connect":0}],"traffic":[{"src":"Google PPC","Won":86,"Lost":191,"Cold":148,"New":32,"In_Progress":257,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"src":"Not a Lead","Won":27,"Lost":64,"Cold":43,"New":26,"In_Progress":45,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"src":"Not Available","Won":5,"Lost":13,"Cold":12,"New":5,"In_Progress":3,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"src":"Google Organic","Won":0,"Lost":1,"Cold":4,"New":0,"In_Progress":9,"Open":0,"Connected":0,"Attempt_to_Connect":0}],"utmTerms":[{"k":"backlit signs for business","c":4},{"k":"interior signs for business","c":4},{"k":"business outdoor signs near me","c":3},{"k":"storefront sign maker","c":3},{"k":"exterior signs for business","c":3},{"k":"outdoor backlit signs","c":2},{"k":"back lit sign","c":2},{"k":"interior office signs","c":2},{"k":"backlit sign","c":2},{"k":"outdoor illuminated sign","c":2},{"k":"acrylic business sign","c":2},{"k":"indoor office signs","c":2},{"k":"metal signs for business","c":2},{"k":"retail shop signs","c":2},{"k":"3d signage","c":2}],"utmSources":[{"k":"adwords","c":201},{"k":"Followup","c":19},{"k":"EmailM2nd","c":14},{"k":"google","c":9},{"k":"referral","c":2},{"k":"outdoorbox","c":2},{"k":"quote","c":2},{"k":"hs_automation","c":1}],"wonDur":[{"r":"<1d","c":6},{"r":"1-3d","c":26},{"r":"3-7d","c":32},{"r":"1-2wk","c":19},{"r":"2-4wk","c":19},{"r":"1-3mo","c":15},{"r":"3mo+","c":1}],"wonDurStats":{"mean":14.1,"median":6.0},"targeting":{"Lost":{"count":269,"avgQuote":2653,"medQuote":1500,"topStates":[{"k":"California","c":15},{"k":"Florida","c":11},{"k":"Georgia","c":9},{"k":"Illinois","c":7},{"k":"New York","c":7},{"k":"New Jersey","c":5},{"k":"Texas","c":5},{"k":"Michigan","c":4}],"topSigns":[{"k":"3D Metal Backlit","c":30},{"k":"Acrylic Front-lit","c":15},{"k":"3D Frontlit","c":12},{"k":"Backlit","c":12},{"k":"3D Blade Sign","c":8},{"k":"Flat Cut Letters","c":8},{"k":"Lightbox Sign","c":6},{"k":"Lightbox","c":2}],"business":108,"personal":161},"Cold":{"count":207,"avgQuote":2546,"medQuote":1725,"topStates":[{"k":"Florida","c":5},{"k":"New York","c":4},{"k":"Texas","c":4},{"k":"Oregon","c":3},{"k":"Georgia","c":3},{"k":"Idaho","c":3},{"k":"California","c":3},{"k":"Pennsylvania","c":2}],"topSigns":[],"business":61,"personal":146},"New":{"count":63,"avgQuote":1639,"medQuote":390,"topStates":[{"k":"New York","c":3},{"k":"Georgia","c":3},{"k":"Texas","c":3},{"k":"Florida","c":2},{"k":"California","c":2},{"k":"Nebraska","c":2},{"k":"Ohio","c":1},{"k":"Indiana","c":1}],"topSigns":[{"k":"3D Metal Backlit","c":14},{"k":"Acrylic Front-lit","c":10},{"k":"3D Blade Sign","c":6},{"k":"Lightbox Sign","c":3},{"k":"Flat Cut Letters","c":3},{"k":"3D Frontlit","c":1},{"k":"Backlit","c":1},{"k":"Lightbox","c":1}],"business":36,"personal":27},"In_Progress":{"count":314,"avgQuote":2672,"medQuote":1428,"topStates":[{"k":"Florida","c":27},{"k":"California","c":26},{"k":"New York","c":21},{"k":"Texas","c":20},{"k":"Ohio","c":12},{"k":"New Jersey","c":10},{"k":"Pennsylvania","c":9},{"k":"Georgia","c":9}],"topSigns":[{"k":"3D Metal Backlit","c":76},{"k":"3D Frontlit","c":36},{"k":"Backlit","c":36},{"k":"Acrylic Front-lit","c":36},{"k":"Flat Cut Letters","c":28},{"k":"Lightbox Sign","c":19},{"k":"Lightbox","c":17},{"k":"3D Blade Sign","c":14}],"business":135,"personal":179}}},"Signize.us":{"name":"Signize.us","total":4041,"status":{"Won":369,"Lost":949,"Cold":1070,"New":430,"In_Progress":1045,"Open":5,"Connected":8,"Attempt_to_Connect":0,"Invoice_Sent":0,"Revisions_Negotiations":0,"Opt_Out":152,"Unqualified":1,"Not_Available":4,"Duplicate":5,"Other":3},"stats":{"Won":{"count":369,"avgP":1706,"medP":1235,"minP":0,"maxP":13229,"avgR":2.34,"totRev":629348,"cpl":12.47,"epl":16.8},"Lost":{"count":949,"avgP":2808,"medP":1780,"minP":0,"maxP":30348,"avgR":0.61,"totRev":2664605,"cpl":23.6,"epl":17.49},"Cold":{"count":1070,"avgP":2411,"medP":1592,"minP":0,"maxP":45780,"avgR":0.38,"totRev":2580038,"cpl":18.22,"epl":13.83},"New":{"count":430,"avgP":679,"medP":0,"minP":0,"maxP":24252,"avgR":0.07,"totRev":291928,"cpl":11.4,"epl":3.02},"In_Progress":{"count":1045,"avgP":2398,"medP":1672,"minP":0,"maxP":87407,"avgR":0.61,"totRev":2505669,"cpl":17.7,"epl":11.1},"Open":{"count":5,"avgP":1049,"medP":976,"minP":460,"maxP":1642,"avgR":0.6,"totRev":5244,"cpl":0.0,"epl":20.0},"Connected":{"count":8,"avgP":1318,"medP":465,"minP":0,"maxP":4720,"avgR":2.5,"totRev":10548,"cpl":25.0,"epl":25.0},"Attempt_to_Connect":{"count":0,"avgP":0,"medP":0,"minP":0,"maxP":0,"avgR":0,"totRev":0,"cpl":0,"epl":0}},"perBucket":{"Won":{"topStates":[{"s":"Florida","c":38},{"s":"California","c":35},{"s":"Unknown","c":35},{"s":"Texas","c":33},{"s":"New York","c":21},{"s":"Massachusetts","c":14},{"s":"New Jersey","c":14},{"s":"Illinois","c":14},{"s":"Georgia","c":12},{"s":"Indiana","c":10},{"s":"Virginia","c":10},{"s":"Pennsylvania","c":9}],"topCountries":[{"c":"United States","n":334},{"c":"Pakistan","n":18},{"c":"Unknown","n":17}],"topSigns":[["2D Metal/Acrylic",26],["3D Metal back-lit",24],["3D Frontlit",12],["Backlit",12],["Acrylic Storefront Sign",10],["3D Metal Blade Sign",7],["Lightbox Sign",3],["Lightbox",1]],"business":149,"personal":220},"Lost":{"topStates":[{"s":"Unknown","c":198},{"s":"California","c":82},{"s":"Texas","c":68},{"s":"Florida","c":64},{"s":"New York","c":49},{"s":"Georgia","c":42},{"s":"Illinois","c":34},{"s":"New Jersey","c":32},{"s":"North Carolina","c":27},{"s":"Virginia","c":26},{"s":"Ohio","c":22},{"s":"Arizona","c":20}],"topCountries":[{"c":"United States","n":751},{"c":"Pakistan","n":118},{"c":"Unknown","n":77},{"c":"India","n":1},{"c":"Argentina","n":1},{"c":"Canada","n":1}],"topSigns":[["2D Metal/Acrylic",44],["3D Metal back-lit",44],["3D Frontlit",44],["Backlit",44],["Acrylic Storefront Sign",30],["3D Metal Blade Sign",20],["Lightbox Sign",16],["Lightbox",10]],"business":283,"personal":666},"Cold":{"topStates":[{"s":"Unknown","c":151},{"s":"Florida","c":88},{"s":"California","c":88},{"s":"New York","c":66},{"s":"Texas","c":66},{"s":"Illinois","c":49},{"s":"Ohio","c":40},{"s":"Georgia","c":34},{"s":"Michigan","c":34},{"s":"Arizona","c":26},{"s":"New Jersey","c":25},{"s":"North Carolina","c":25}],"topCountries":[{"c":"United States","n":917},{"c":"Pakistan","n":104},{"c":"Unknown","n":46},{"c":"Philippines","n":1},{"c":"United Kingdom","n":1},{"c":"Canada","n":1}],"topSigns":[["3D Metal back-lit",11],["Acrylic Storefront Sign",8],["2D Metal/Acrylic",6],["Lightbox Sign",6],["3D Frontlit",3],["Backlit",3],["3D Metal Blade Sign",3],["Lightbox",1]],"business":257,"personal":813},"New":{"topStates":[{"s":"Unknown","c":311},{"s":"California","c":13},{"s":"Florida","c":12},{"s":"Texas","c":12},{"s":"New York","c":6},{"s":"Georgia","c":6},{"s":"Massachusetts","c":5},{"s":"Ohio","c":5},{"s":"Virginia","c":5},{"s":"New Mexico","c":4},{"s":"Missouri","c":4},{"s":"Illinois","c":4}],"topCountries":[{"c":"Pakistan","n":245},{"c":"United States","n":119},{"c":"Unknown","n":66}],"topSigns":[["Acrylic Storefront Sign",14],["3D Metal back-lit",11],["3D Frontlit",10],["Backlit",10],["2D Metal/Acrylic",8],["3D Metal Blade Sign",7],["Lightbox Sign",7],["Lightbox",3],["Halo lit / 3D Metal Backlit Signs",3],["Fabricated / 3D Non-Lit Signs / 3D Metal Letters",3]],"business":83,"personal":343},"In_Progress":{"topStates":[{"s":"Unknown","c":232},{"s":"Texas","c":70},{"s":"California","c":62},{"s":"New York","c":60},{"s":"Georgia","c":56},{"s":"Florida","c":53},{"s":"Illinois","c":37},{"s":"Ohio","c":28},{"s":"Pennsylvania","c":27},{"s":"Arizona","c":25},{"s":"Maryland","c":24},{"s":"Michigan","c":22}],"topCountries":[{"c":"United States","n":813},{"c":"Pakistan","n":172},{"c":"Unknown","n":58},{"c":"Canada","n":1},{"c":"Spain","n":1}],"topSigns":[["3D Metal back-lit",118],["3D Frontlit",103],["Backlit",103],["Acrylic Storefront Sign",89],["2D Metal/Acrylic",78],["3D Metal Blade Sign",59],["Lightbox Sign",34],["Lightbox",26],["Halo lit / 3D Metal Backlit Signs",3],["Push Through / Push-Thru Letters",2]],"business":276,"personal":769},"Open":{"topStates":[{"s":"Unknown","c":3},{"s":"California","c":1},{"s":"Nevada","c":1}],"topCountries":[{"c":"United States","n":2},{"c":"Pakistan","n":2},{"c":"Unknown","n":1}],"topSigns":[],"business":1,"personal":4},"Connected":{"topStates":[{"s":"Unknown","c":2},{"s":"Florida","c":2},{"s":"Connecticut","c":1},{"s":"Georgia","c":1},{"s":"North Carolina","c":1},{"s":"Louisiana","c":1}],"topCountries":[{"c":"United States","n":6},{"c":"Pakistan","n":1},{"c":"Unknown","n":1}],"topSigns":[],"business":0,"personal":7}},"countrySales":[{"c":"United States","rev":573963,"n":334},{"c":"Unknown","rev":32274,"n":17},{"c":"Pakistan","rev":23111,"n":18}],"stateSales":[{"s":"Florida","rev":74822,"c":38},{"s":"California","rev":61791,"c":35},{"s":"Unknown","rev":55385,"c":35},{"s":"Texas","rev":54283,"c":33},{"s":"New York","rev":28989,"c":21},{"s":"Indiana","rev":23077,"c":10},{"s":"Georgia","rev":22340,"c":12},{"s":"Massachusetts","rev":19122,"c":14},{"s":"Louisiana","rev":19098,"c":5},{"s":"Illinois","rev":18513,"c":14},{"s":"New Jersey","rev":17855,"c":14},{"s":"Maryland","rev":17215,"c":7},{"s":"Michigan","rev":15273,"c":8},{"s":"North Carolina","rev":14812,"c":7},{"s":"Virginia","rev":14326,"c":10},{"s":"Utah","rev":11668,"c":7},{"s":"Pennsylvania","rev":11625,"c":9},{"s":"Arizona","rev":9812,"c":8}],"signReq":[{"t":"3D Metal back-lit","c":208},{"t":"3D Frontlit","c":172},{"t":"Backlit","c":172},{"t":"2D Metal/Acrylic","c":162},{"t":"Acrylic Storefront Sign","c":151},{"t":"3D Metal Blade Sign","c":96},{"t":"Lightbox Sign","c":66},{"t":"Lightbox","c":41},{"t":"Halo lit / 3D Metal Backlit Signs","c":6},{"t":"Fabricated / 3D Non-Lit Signs / 3D Metal Letters","c":3},{"t":"Face lit / 3D Frontlit Signs","c":2},{"t":"Push Through / Push-Thru Letters","c":2},{"t":"Lightbox / Cabinet Signs","c":2}],"signSales":[{"t":"3D Metal back-lit","rev":34745,"c":24,"avg":1448},{"t":"2D Metal/Acrylic","rev":31946,"c":26,"avg":1229},{"t":"3D Frontlit","rev":24935,"c":12,"avg":2078},{"t":"Backlit","rev":24935,"c":12,"avg":2078},{"t":"Acrylic Storefront Sign","rev":17696,"c":10,"avg":1770},{"t":"Lightbox Sign","rev":6602,"c":3,"avg":2201},{"t":"3D Metal Blade Sign","rev":6034,"c":7,"avg":862},{"t":"Lightbox","rev":2873,"c":1,"avg":2873}],"signConv":[{"t":"2D Metal/Acrylic","req":162,"won":26,"rate":16.0},{"t":"3D Metal back-lit","req":208,"won":24,"rate":11.5},{"t":"3D Metal Blade Sign","req":96,"won":7,"rate":7.3},{"t":"3D Frontlit","req":172,"won":12,"rate":7.0},{"t":"Backlit","req":172,"won":12,"rate":7.0},{"t":"Acrylic Storefront Sign","req":151,"won":10,"rate":6.6},{"t":"Lightbox Sign","req":66,"won":3,"rate":4.5},{"t":"Lightbox","req":41,"won":1,"rate":2.4},{"t":"Halo lit / 3D Metal Backlit Signs","req":6,"won":0,"rate":0.0}],"priceDist":[{"r":"$0-500","Won":51,"Lost":123,"Cold":115,"New":330,"In_Progress":162,"Open":1,"Connected":4,"Attempt_to_Connect":0},{"r":"$500-1K","Won":97,"Lost":130,"Cold":183,"New":15,"In_Progress":151,"Open":2,"Connected":2,"Attempt_to_Connect":0},{"r":"$1K-2K","Won":130,"Lost":264,"Cold":363,"New":47,"In_Progress":312,"Open":2,"Connected":0,"Attempt_to_Connect":0},{"r":"$2K-3K","Won":42,"Lost":165,"Cold":173,"New":14,"In_Progress":194,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"r":"$3K-5K","Won":28,"Lost":134,"Cold":127,"New":10,"In_Progress":128,"Open":0,"Connected":2,"Attempt_to_Connect":0},{"r":"$5K-10K","Won":19,"Lost":91,"Cold":78,"New":9,"In_Progress":73,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"r":"$10K+","Won":2,"Lost":42,"Cold":31,"New":5,"In_Progress":25,"Open":0,"Connected":0,"Attempt_to_Connect":0}],"priceRange":{"min":0,"max":13229,"mean":1706,"median":1235,"q25":705,"q75":1990},"priceConv":[{"r":"$0-500","total":782,"won":51,"rate":6.5},{"r":"$500-1K","total":578,"won":97,"rate":16.8},{"r":"$1K-2K","total":1118,"won":130,"rate":11.6},{"r":"$2K-3K","total":588,"won":42,"rate":7.1},{"r":"$3K-5K","total":427,"won":28,"rate":6.6},{"r":"$5K-10K","total":270,"won":19,"rate":7.0},{"r":"$10K+","total":105,"won":2,"rate":1.9}],"revConv":[{"rev":"0","total":2751,"won":116,"rate":4.2},{"rev":"1","total":575,"won":80,"rate":13.9},{"rev":"2","total":236,"won":46,"rate":19.5},{"rev":"3","total":112,"won":33,"rate":29.5},{"rev":"4","total":75,"won":35,"rate":46.7},{"rev":"5","total":36,"won":17,"rate":47.2},{"rev":"6","total":50,"won":22,"rate":44.0},{"rev":"7","total":11,"won":5,"rate":45.5},{"rev":"8","total":8,"won":5,"rate":62.5},{"rev":"10+","total":13,"won":9,"rate":69.2}],"revBeh":[{"m":"0 Rev","Won":116,"Lost":641,"Cold":823,"New":414,"In_Progress":753,"Open":4,"Connected":1,"Attempt_to_Connect":0},{"m":"1-2","Won":126,"Lost":246,"Cold":212,"New":11,"In_Progress":216,"Open":0,"Connected":5,"Attempt_to_Connect":0},{"m":"3-4","Won":68,"Lost":44,"Cold":25,"New":5,"In_Progress":44,"Open":1,"Connected":0,"Attempt_to_Connect":0},{"m":"5-9","Won":50,"Lost":17,"Cold":9,"New":0,"In_Progress":30,"Open":0,"Connected":2,"Attempt_to_Connect":0},{"m":"10+","Won":9,"Lost":1,"Cold":1,"New":0,"In_Progress":2,"Open":0,"Connected":0,"Attempt_to_Connect":0}],"leadSrc":[{"src":"Google","Won":241,"Lost":664,"Cold":780,"New":87,"In_Progress":745,"Open":2,"Connected":6,"Attempt_to_Connect":0},{"src":"Not a Lead","Won":118,"Lost":231,"Cold":267,"New":309,"In_Progress":275,"Open":2,"Connected":1,"Attempt_to_Connect":0},{"src":"Not Available","Won":10,"Lost":54,"Cold":23,"New":34,"In_Progress":25,"Open":1,"Connected":1,"Attempt_to_Connect":0}],"monthly":[{"m":"May'24","rev":0,"c":0,"leads":1},{"m":"Jul'24","rev":0,"c":0,"leads":1},{"m":"Sep'24","rev":10510,"c":5,"leads":23},{"m":"Oct'24","rev":13216,"c":8,"leads":124},{"m":"Nov'24","rev":64052,"c":36,"leads":250},{"m":"Dec'24","rev":32144,"c":22,"leads":147},{"m":"Jan'25","rev":48709,"c":22,"leads":260},{"m":"Feb'25","rev":35266,"c":17,"leads":163},{"m":"Mar'25","rev":39473,"c":29,"leads":355},{"m":"Apr'25","rev":34195,"c":32,"leads":367},{"m":"May'25","rev":28700,"c":18,"leads":246},{"m":"Jun'25","rev":29997,"c":14,"leads":219},{"m":"Jul'25","rev":33219,"c":16,"leads":221},{"m":"Aug'25","rev":40244,"c":17,"leads":227},{"m":"Sep'25","rev":43433,"c":20,"leads":279},{"m":"Oct'25","rev":57688,"c":33,"leads":280},{"m":"Nov'25","rev":29828,"c":23,"leads":255},{"m":"Dec'25","rev":30415,"c":20,"leads":219},{"m":"Jan'26","rev":36144,"c":20,"leads":206},{"m":"Feb'26","rev":17570,"c":14,"leads":142},{"m":"Mar'26","rev":4543,"c":3,"leads":54},{"m":"Apr'26","rev":0,"c":0,"leads":2}],"daily":[{"d":"Mon","leads":454,"c":45,"rev":68475,"rate":9.9},{"d":"Tue","leads":694,"c":51,"rev":88901,"rate":7.3},{"d":"Wed","leads":650,"c":63,"rev":102201,"rate":9.7},{"d":"Thu","leads":744,"c":63,"rev":106584,"rate":8.5},{"d":"Fri","leads":672,"c":66,"rev":127670,"rate":9.8},{"d":"Sat","leads":513,"c":52,"rev":80283,"rate":10.1},{"d":"Sun","leads":314,"c":29,"rev":55233,"rate":9.2}],"hourly":[{"h":0,"leads":253,"c":20,"rate":7.9},{"h":1,"leads":215,"c":25,"rate":11.6},{"h":2,"leads":217,"c":25,"rate":11.5},{"h":3,"leads":228,"c":29,"rate":12.7},{"h":4,"leads":215,"c":21,"rate":9.8},{"h":5,"leads":185,"c":11,"rate":5.9},{"h":6,"leads":195,"c":20,"rate":10.3},{"h":7,"leads":182,"c":20,"rate":11.0},{"h":8,"leads":186,"c":17,"rate":9.1},{"h":9,"leads":248,"c":14,"rate":5.6},{"h":10,"leads":127,"c":8,"rate":6.3},{"h":11,"leads":122,"c":2,"rate":1.6},{"h":12,"leads":68,"c":4,"rate":5.9},{"h":13,"leads":59,"c":3,"rate":5.1},{"h":14,"leads":69,"c":3,"rate":4.3},{"h":15,"leads":195,"c":5,"rate":2.6},{"h":16,"leads":126,"c":10,"rate":7.9},{"h":17,"leads":72,"c":10,"rate":13.9},{"h":18,"leads":81,"c":7,"rate":8.6},{"h":19,"leads":112,"c":12,"rate":10.7},{"h":20,"leads":251,"c":20,"rate":8.0},{"h":21,"leads":176,"c":15,"rate":8.5},{"h":22,"leads":232,"c":37,"rate":15.9},{"h":23,"leads":227,"c":31,"rate":13.7}],"emailType":[{"cat":"Won","B":149,"P":220},{"cat":"Lost","B":283,"P":666},{"cat":"Cold","B":257,"P":813},{"cat":"New","B":83,"P":343},{"cat":"In_Progress","B":276,"P":769},{"cat":"Open","B":1,"P":4},{"cat":"Connected","B":0,"P":7},{"cat":"Attempt_to_Connect","B":0,"P":0}],"journey":[{"j":"New","Won":47,"Lost":603,"Cold":750,"New":376,"In_Progress":496,"Open":3,"Connected":5,"Attempt_to_Connect":0},{"j":"Visited","Won":26,"Lost":219,"Cold":188,"New":22,"In_Progress":420,"Open":0,"Connected":1,"Attempt_to_Connect":0},{"j":"Begin Checkout","Won":41,"Lost":61,"Cold":65,"New":7,"In_Progress":44,"Open":0,"Connected":1,"Attempt_to_Connect":0},{"j":"Purchased","Won":208,"Lost":3,"Cold":0,"New":2,"In_Progress":1,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"j":"Added To Cart","Won":39,"Lost":49,"Cold":53,"New":10,"In_Progress":58,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"j":"Not Available","Won":4,"Lost":12,"Cold":12,"New":12,"In_Progress":24,"Open":2,"Connected":0,"Attempt_to_Connect":0},{"j":"Abondoned Checkout","Won":4,"Lost":2,"Cold":2,"New":1,"In_Progress":2,"Open":0,"Connected":1,"Attempt_to_Connect":0}],"traffic":[{"src":"Google PPC","Won":153,"Lost":497,"Cold":420,"New":66,"In_Progress":590,"Open":0,"Connected":2,"Attempt_to_Connect":0},{"src":"Not a Lead","Won":98,"Lost":187,"Cold":226,"New":293,"In_Progress":248,"Open":2,"Connected":1,"Attempt_to_Connect":0},{"src":"Google Organic","Won":108,"Lost":211,"Cold":401,"New":37,"In_Progress":183,"Open":2,"Connected":4,"Attempt_to_Connect":0},{"src":"Not Available","Won":10,"Lost":54,"Cold":23,"New":34,"In_Progress":24,"Open":1,"Connected":1,"Attempt_to_Connect":0}],"utmTerms":[{"k":"custom logo sign","c":16},{"k":"corporate signage","c":10},{"k":"commercial signage company near me","c":8},{"k":"outdoor building signage","c":8},{"k":"3d signs","c":7},{"k":"custom business sign","c":7},{"k":"storefront sign","c":6},{"k":"storefront signs","c":5},{"k":"custom logo sign for wall","c":3},{"k":"business sign maker near me","c":2},{"k":"custom logo signs for business","c":2},{"k":"building lettering signage","c":2},{"k":"interior office signs","c":2},{"k":"front lit signs","c":2},{"k":"3d logo signs","c":1}],"utmSources":[{"k":"adwords","c":520},{"k":"hs_sms","c":120},{"k":"google-light","c":21},{"k":"EmailORW-1st","c":18},{"k":"copyToPasteBoard","c":14},{"k":"google-channel","c":9},{"k":"google-acrylic","c":4},{"k":"hs_automation","c":4},{"k":"hs_email","c":3},{"k":"trustpilot","c":2},{"k":"chatgpt.com","c":2}],"wonDur":[{"r":"<1d","c":15},{"r":"1-3d","c":35},{"r":"3-7d","c":81},{"r":"1-2wk","c":92},{"r":"2-4wk","c":58},{"r":"1-3mo","c":64},{"r":"3mo+","c":24}],"wonDurStats":{"mean":25.5,"median":9.0},"targeting":{"Lost":{"count":949,"avgQuote":2808,"medQuote":1780,"topStates":[{"k":"California","c":82},{"k":"Texas","c":68},{"k":"Florida","c":64},{"k":"New York","c":49},{"k":"Georgia","c":42},{"k":"Illinois","c":34},{"k":"New Jersey","c":32},{"k":"North Carolina","c":27}],"topSigns":[{"k":"2D Metal/Acrylic","c":44},{"k":"3D Metal back-lit","c":44},{"k":"3D Frontlit","c":44},{"k":"Backlit","c":44},{"k":"Acrylic Storefront Sign","c":30},{"k":"3D Metal Blade Sign","c":20},{"k":"Lightbox Sign","c":16},{"k":"Lightbox","c":10}],"business":283,"personal":666},"Cold":{"count":1070,"avgQuote":2411,"medQuote":1592,"topStates":[{"k":"Florida","c":88},{"k":"California","c":88},{"k":"New York","c":66},{"k":"Texas","c":66},{"k":"Illinois","c":49},{"k":"Ohio","c":40},{"k":"Georgia","c":34},{"k":"Michigan","c":34}],"topSigns":[{"k":"3D Metal back-lit","c":11},{"k":"Acrylic Storefront Sign","c":8},{"k":"2D Metal/Acrylic","c":6},{"k":"Lightbox Sign","c":6},{"k":"3D Frontlit","c":3},{"k":"Backlit","c":3},{"k":"3D Metal Blade Sign","c":3},{"k":"Lightbox","c":1}],"business":257,"personal":813},"New":{"count":430,"avgQuote":679,"medQuote":0,"topStates":[{"k":"California","c":13},{"k":"Florida","c":12},{"k":"Texas","c":12},{"k":"New York","c":6},{"k":"Georgia","c":6},{"k":"Massachusetts","c":5},{"k":"Ohio","c":5},{"k":"Virginia","c":5}],"topSigns":[{"k":"Acrylic Storefront Sign","c":14},{"k":"3D Metal back-lit","c":11},{"k":"3D Frontlit","c":10},{"k":"Backlit","c":10},{"k":"2D Metal/Acrylic","c":8},{"k":"3D Metal Blade Sign","c":7},{"k":"Lightbox Sign","c":7},{"k":"Lightbox","c":3}],"business":83,"personal":343},"In_Progress":{"count":1045,"avgQuote":2398,"medQuote":1672,"topStates":[{"k":"Texas","c":70},{"k":"California","c":62},{"k":"New York","c":60},{"k":"Georgia","c":56},{"k":"Florida","c":53},{"k":"Illinois","c":37},{"k":"Ohio","c":28},{"k":"Pennsylvania","c":27}],"topSigns":[{"k":"3D Metal back-lit","c":118},{"k":"3D Frontlit","c":103},{"k":"Backlit","c":103},{"k":"Acrylic Storefront Sign","c":89},{"k":"2D Metal/Acrylic","c":78},{"k":"3D Metal Blade Sign","c":59},{"k":"Lightbox Sign","c":34},{"k":"Lightbox","c":26}],"business":276,"personal":769},"Open":{"count":5,"avgQuote":1049,"medQuote":976,"topStates":[{"k":"California","c":1},{"k":"Nevada","c":1}],"topSigns":[],"business":1,"personal":4},"Connected":{"count":8,"avgQuote":1318,"medQuote":465,"topStates":[{"k":"Florida","c":2},{"k":"Connecticut","c":1},{"k":"Georgia","c":1},{"k":"North Carolina","c":1},{"k":"Louisiana","c":1}],"topSigns":[],"business":0,"personal":7}}},"Signs.Inc":{"name":"Signs.Inc","total":7637,"status":{"Won":827,"Lost":1185,"Cold":1166,"New":614,"In_Progress":3836,"Open":0,"Connected":0,"Attempt_to_Connect":0,"Invoice_Sent":0,"Revisions_Negotiations":0,"Opt_Out":0,"Unqualified":1,"Not_Available":8,"Duplicate":0,"Other":0},"stats":{"Won":{"count":827,"avgP":1792,"medP":1250,"minP":0,"maxP":14790,"avgR":1.93,"totRev":1481905,"cpl":16.32,"epl":12.45},"Lost":{"count":1185,"avgP":2625,"medP":1616,"minP":0,"maxP":56439,"avgR":0.49,"totRev":3110352,"cpl":20.59,"epl":17.3},"Cold":{"count":1166,"avgP":2598,"medP":1657,"minP":0,"maxP":370000,"avgR":0.32,"totRev":3029736,"cpl":16.64,"epl":10.89},"New":{"count":614,"avgP":2414,"medP":1324,"minP":0,"maxP":39843,"avgR":0.57,"totRev":1482346,"cpl":5.37,"epl":12.21},"In_Progress":{"count":3836,"avgP":2386,"medP":1663,"minP":0,"maxP":45212,"avgR":0.5,"totRev":9154570,"cpl":20.02,"epl":13.53},"Open":{"count":0,"avgP":0,"medP":0,"minP":0,"maxP":0,"avgR":0,"totRev":0,"cpl":0,"epl":0},"Connected":{"count":0,"avgP":0,"medP":0,"minP":0,"maxP":0,"avgR":0,"totRev":0,"cpl":0,"epl":0},"Attempt_to_Connect":{"count":0,"avgP":0,"medP":0,"minP":0,"maxP":0,"avgR":0,"totRev":0,"cpl":0,"epl":0}},"perBucket":{"Won":{"topStates":[{"s":"California","c":89},{"s":"Florida","c":67},{"s":"Texas","c":61},{"s":"Unknown","c":51},{"s":"New York","c":49},{"s":"Illinois","c":35},{"s":"Virginia","c":30},{"s":"Pennsylvania","c":28},{"s":"Arizona","c":27},{"s":"New Jersey","c":27},{"s":"North Carolina","c":24},{"s":"Georgia","c":24}],"topCountries":[{"c":"United States","n":776},{"c":"Pakistan","n":31},{"c":"Unknown","n":18},{"c":"United Kingdom","n":1},{"c":"Canada","n":1}],"topSigns":[["3D Metal Back-lit",81],["2D Metal/Acrylic",76],["Acrylic Storefront Sign",37],["3D Frontlit",28],["Backlit",28],["3D Metal Blade Sign",17],["Lightbox Sign",15],["Flat cut signs / 2D Letter Sign",4],["Halo lit / 3D Metal Backlit Signs",2]],"business":346,"personal":481},"Lost":{"topStates":[{"s":"Unknown","c":110},{"s":"California","c":109},{"s":"Texas","c":106},{"s":"Florida","c":103},{"s":"New York","c":73},{"s":"Georgia","c":58},{"s":"Illinois","c":46},{"s":"Pennsylvania","c":38},{"s":"New Jersey","c":34},{"s":"Ohio","c":33},{"s":"Michigan","c":32},{"s":"North Carolina","c":30}],"topCountries":[{"c":"United States","n":1075},{"c":"Pakistan","n":78},{"c":"Unknown","n":27},{"c":"Canada","n":3},{"c":"Germany","n":1},{"c":"India","n":1}],"topSigns":[["3D Metal Back-lit",95],["Acrylic Storefront Sign",77],["Lightbox Sign",63],["2D Metal/Acrylic",59],["3D Frontlit",54],["Backlit",54],["3D Metal Blade Sign",40],["Halo lit / 3D Metal Backlit Signs",3],["Flat cut signs / 2D Letter Sign",3],["Lightbox / Cabinet Signs",3]],"business":314,"personal":868},"Cold":{"topStates":[{"s":"Unknown","c":120},{"s":"Texas","c":117},{"s":"California","c":98},{"s":"Florida","c":80},{"s":"New York","c":63},{"s":"Illinois","c":48},{"s":"North Carolina","c":45},{"s":"Georgia","c":40},{"s":"Pennsylvania","c":37},{"s":"Ohio","c":35},{"s":"Michigan","c":27},{"s":"Missouri","c":24}],"topCountries":[{"c":"United States","n":1047},{"c":"Pakistan","n":71},{"c":"Unknown","n":42},{"c":"Germany","n":1},{"c":"Canada","n":1},{"c":"United Kingdom","n":1},{"c":"Australia","n":1},{"c":"Peru","n":1}],"topSigns":[["3D Metal Back-lit",32],["2D Metal/Acrylic",26],["Acrylic Storefront Sign",22],["3D Frontlit",18],["Backlit",18],["Lightbox Sign",12],["3D Metal Blade Sign",10],["Lightbox / Cabinet Signs",2],["Face lit / 3D Frontlit Signs",2],["Halo lit / 3D Metal Backlit Signs",1]],"business":256,"personal":910},"New":{"topStates":[{"s":"Unknown","c":200},{"s":"California","c":41},{"s":"Texas","c":41},{"s":"Florida","c":38},{"s":"New York","c":25},{"s":"Illinois","c":21},{"s":"Michigan","c":21},{"s":"Georgia","c":19},{"s":"Maryland","c":14},{"s":"Tennessee","c":13},{"s":"Massachusetts","c":12},{"s":"North Carolina","c":12}],"topCountries":[{"c":"United States","n":414},{"c":"Pakistan","n":131},{"c":"Unknown","n":63},{"c":"Germany","n":2},{"c":"United Kingdom","n":2},{"c":"Sweden","n":1},{"c":"Canada","n":1}],"topSigns":[["3D Metal Back-lit",32],["2D Metal/Acrylic",25],["3D Frontlit",24],["Backlit",24],["Acrylic Storefront Sign",23],["Lightbox Sign",10],["3D Metal Blade Sign",9],["Halo lit / 3D Metal Backlit Signs",7],["Flat cut signs / 2D Letter Sign",5],["Push Through / Push-Thru Letters",4]],"business":176,"personal":434},"In_Progress":{"topStates":[{"s":"Unknown","c":338},{"s":"California","c":325},{"s":"Florida","c":313},{"s":"Texas","c":311},{"s":"New York","c":230},{"s":"Illinois","c":139},{"s":"Georgia","c":137},{"s":"North Carolina","c":125},{"s":"Pennsylvania","c":113},{"s":"Virginia","c":110},{"s":"New Jersey","c":104},{"s":"Ohio","c":104}],"topCountries":[{"c":"United States","n":3499},{"c":"Pakistan","n":224},{"c":"Unknown","n":93},{"c":"Canada","n":7},{"c":"Mexico","n":4},{"c":"United Kingdom","n":3},{"c":"Germany","n":2},{"c":"Hungary","n":1}],"topSigns":[["3D Metal Back-lit",478],["Acrylic Storefront Sign",302],["3D Frontlit",279],["Backlit",279],["2D Metal/Acrylic",272],["Lightbox Sign",239],["3D Metal Blade Sign",148],["Halo lit / 3D Metal Backlit Signs",27],["Push Through / Push-Thru Letters",23],["Flat cut signs / 2D Letter Sign",19]],"business":940,"personal":2896}},"countrySales":[{"c":"United States","rev":1383768,"n":776},{"c":"Pakistan","rev":61085,"n":31},{"c":"Unknown","rev":31261,"n":18},{"c":"United Kingdom","rev":5460,"n":1},{"c":"Canada","rev":332,"n":1}],"stateSales":[{"s":"California","rev":137295,"c":89},{"s":"Texas","rev":121346,"c":61},{"s":"Unknown","rev":98137,"c":51},{"s":"Florida","rev":95742,"c":67},{"s":"New York","rev":81808,"c":49},{"s":"Illinois","rev":78840,"c":35},{"s":"North Carolina","rev":61356,"c":24},{"s":"Washington","rev":53708,"c":20},{"s":"Pennsylvania","rev":50973,"c":28},{"s":"Virginia","rev":50653,"c":30},{"s":"Arizona","rev":48767,"c":27},{"s":"Georgia","rev":43562,"c":24},{"s":"Louisiana","rev":42503,"c":17},{"s":"New Jersey","rev":39155,"c":27},{"s":"Tennessee","rev":36478,"c":17},{"s":"Kentucky","rev":32791,"c":9},{"s":"Alabama","rev":30528,"c":17},{"s":"Maryland","rev":29361,"c":19}],"signReq":[{"t":"3D Metal Back-lit","c":718},{"t":"Acrylic Storefront Sign","c":461},{"t":"2D Metal/Acrylic","c":458},{"t":"3D Frontlit","c":403},{"t":"Backlit","c":403},{"t":"Lightbox Sign","c":339},{"t":"3D Metal Blade Sign","c":224},{"t":"Halo lit / 3D Metal Backlit Signs","c":40},{"t":"Flat cut signs / 2D Letter Sign","c":32},{"t":"Push Through / Push-Thru Letters","c":29},{"t":"Face lit / 3D Frontlit Signs","c":25},{"t":"Lightbox / Cabinet Signs","c":25},{"t":"Fabricated / 3D Non-Lit Signs / 3D Metal Letters","c":16}],"signSales":[{"t":"3D Metal Back-lit","rev":133622,"c":81,"avg":1650},{"t":"Acrylic Storefront Sign","rev":94091,"c":37,"avg":2543},{"t":"2D Metal/Acrylic","rev":76289,"c":76,"avg":1004},{"t":"3D Frontlit","rev":64911,"c":28,"avg":2318},{"t":"Backlit","rev":64911,"c":28,"avg":2318},{"t":"Lightbox Sign","rev":46915,"c":15,"avg":3128},{"t":"3D Metal Blade Sign","rev":24398,"c":17,"avg":1435},{"t":"Flat cut signs / 2D Letter Sign","rev":6525,"c":4,"avg":1631},{"t":"Halo lit / 3D Metal Backlit Signs","rev":2926,"c":2,"avg":1463}],"signConv":[{"t":"2D Metal/Acrylic","req":458,"won":76,"rate":16.6},{"t":"Flat cut signs / 2D Letter Sign","req":32,"won":4,"rate":12.5},{"t":"3D Metal Back-lit","req":718,"won":81,"rate":11.3},{"t":"Acrylic Storefront Sign","req":461,"won":37,"rate":8.0},{"t":"3D Metal Blade Sign","req":224,"won":17,"rate":7.6},{"t":"3D Frontlit","req":403,"won":28,"rate":6.9},{"t":"Backlit","req":403,"won":28,"rate":6.9},{"t":"Halo lit / 3D Metal Backlit Signs","req":40,"won":2,"rate":5.0},{"t":"Lightbox Sign","req":339,"won":15,"rate":4.4},{"t":"Push Through / Push-Thru Letters","req":29,"won":0,"rate":0.0},{"t":"Face lit / 3D Frontlit Signs","req":25,"won":0,"rate":0.0},{"t":"Lightbox / Cabinet Signs","req":25,"won":0,"rate":0.0},{"t":"Fabricated / 3D Non-Lit Signs / 3D Metal Letters","req":16,"won":0,"rate":0.0}],"priceDist":[{"r":"$0-500","Won":96,"Lost":85,"Cold":59,"New":179,"In_Progress":183,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"r":"$500-1K","Won":215,"Lost":204,"Cold":208,"New":64,"In_Progress":691,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"r":"$1K-2K","Won":298,"Lost":411,"Cold":455,"New":167,"In_Progress":1467,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"r":"$2K-3K","Won":118,"Lost":210,"Cold":232,"New":74,"In_Progress":740,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"r":"$3K-5K","Won":54,"Lost":146,"Cold":131,"New":56,"In_Progress":428,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"r":"$5K-10K","Won":38,"Lost":85,"Cold":53,"New":46,"In_Progress":244,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"r":"$10K+","Won":8,"Lost":44,"Cold":28,"New":28,"In_Progress":83,"Open":0,"Connected":0,"Attempt_to_Connect":0}],"priceRange":{"min":0,"max":14790,"mean":1792,"median":1250,"q25":758,"q75":2057},"priceConv":[{"r":"$0-500","total":602,"won":96,"rate":15.9},{"r":"$500-1K","total":1382,"won":215,"rate":15.6},{"r":"$1K-2K","total":2798,"won":298,"rate":10.7},{"r":"$2K-3K","total":1374,"won":118,"rate":8.6},{"r":"$3K-5K","total":815,"won":54,"rate":6.6},{"r":"$5K-10K","total":466,"won":38,"rate":8.2},{"r":"$10K+","total":191,"won":8,"rate":4.2}],"revConv":[{"rev":"0","total":5406,"won":275,"rate":5.1},{"rev":"1","total":1165,"won":187,"rate":16.1},{"rev":"2","total":466,"won":130,"rate":27.9},{"rev":"3","total":240,"won":85,"rate":35.4},{"rev":"4","total":139,"won":48,"rate":34.5},{"rev":"5","total":77,"won":37,"rate":48.1},{"rev":"6","total":42,"won":18,"rate":42.9},{"rev":"7","total":27,"won":12,"rate":44.4},{"rev":"8","total":49,"won":26,"rate":53.1},{"rev":"9","total":5,"won":1,"rate":20.0},{"rev":"10+","total":12,"won":8,"rate":66.7}],"revBeh":[{"m":"0 Rev","Won":275,"Lost":876,"Cold":958,"New":456,"In_Progress":2841,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"m":"1-2","Won":317,"Lost":248,"Cold":166,"New":114,"In_Progress":786,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"m":"3-4","Won":133,"Lost":39,"Cold":34,"New":29,"In_Progress":144,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"m":"5-9","Won":94,"Lost":22,"Cold":8,"New":13,"In_Progress":63,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"m":"10+","Won":8,"Lost":0,"Cold":0,"New":2,"In_Progress":2,"Open":0,"Connected":0,"Attempt_to_Connect":0}],"leadSrc":[{"src":"Google","Won":587,"Lost":939,"Cold":916,"New":222,"In_Progress":3093,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"src":"Not a Lead","Won":224,"Lost":222,"Cold":209,"New":333,"In_Progress":678,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"src":"Not Available","Won":16,"Lost":24,"Cold":41,"New":59,"In_Progress":65,"Open":0,"Connected":0,"Attempt_to_Connect":0}],"monthly":[{"m":"Aug'24","rev":1775,"c":2,"leads":31},{"m":"Sep'24","rev":33263,"c":9,"leads":97},{"m":"Oct'24","rev":46818,"c":21,"leads":171},{"m":"Nov'24","rev":61252,"c":27,"leads":306},{"m":"Dec'24","rev":93179,"c":51,"leads":399},{"m":"Jan'25","rev":60947,"c":35,"leads":358},{"m":"Feb'25","rev":120209,"c":68,"leads":500},{"m":"Mar'25","rev":156211,"c":80,"leads":588},{"m":"Apr'25","rev":104558,"c":53,"leads":400},{"m":"May'25","rev":85797,"c":39,"leads":444},{"m":"Jun'25","rev":79170,"c":44,"leads":451},{"m":"Jul'25","rev":41163,"c":27,"leads":338},{"m":"Aug'25","rev":74145,"c":44,"leads":464},{"m":"Sep'25","rev":80658,"c":40,"leads":406},{"m":"Oct'25","rev":50065,"c":37,"leads":404},{"m":"Nov'25","rev":94850,"c":63,"leads":421},{"m":"Dec'25","rev":99224,"c":54,"leads":458},{"m":"Jan'26","rev":88261,"c":61,"leads":508},{"m":"Feb'26","rev":61156,"c":46,"leads":509},{"m":"Mar'26","rev":49202,"c":26,"leads":350},{"m":"Apr'26","rev":0,"c":0,"leads":32}],"daily":[{"d":"Mon","leads":964,"c":97,"rev":157445,"rate":10.1},{"d":"Tue","leads":1261,"c":128,"rev":225857,"rate":10.2},{"d":"Wed","leads":1301,"c":146,"rev":219127,"rate":11.2},{"d":"Thu","leads":1235,"c":151,"rev":261966,"rate":12.2},{"d":"Fri","leads":1184,"c":133,"rev":252840,"rate":11.2},{"d":"Sat","leads":902,"c":98,"rev":204676,"rate":10.9},{"d":"Sun","leads":790,"c":74,"rev":159994,"rate":9.4}],"hourly":[{"h":0,"leads":466,"c":60,"rate":12.9},{"h":1,"leads":482,"c":43,"rate":8.9},{"h":2,"leads":500,"c":56,"rate":11.2},{"h":3,"leads":388,"c":42,"rate":10.8},{"h":4,"leads":425,"c":44,"rate":10.4},{"h":5,"leads":383,"c":39,"rate":10.2},{"h":6,"leads":440,"c":41,"rate":9.3},{"h":7,"leads":439,"c":54,"rate":12.3},{"h":8,"leads":332,"c":38,"rate":11.4},{"h":9,"leads":258,"c":25,"rate":9.7},{"h":10,"leads":228,"c":26,"rate":11.4},{"h":11,"leads":238,"c":15,"rate":6.3},{"h":12,"leads":190,"c":14,"rate":7.4},{"h":13,"leads":118,"c":4,"rate":3.4},{"h":14,"leads":135,"c":8,"rate":5.9},{"h":15,"leads":162,"c":10,"rate":6.2},{"h":16,"leads":170,"c":14,"rate":8.2},{"h":17,"leads":180,"c":21,"rate":11.7},{"h":18,"leads":206,"c":28,"rate":13.6},{"h":19,"leads":319,"c":45,"rate":14.1},{"h":20,"leads":336,"c":57,"rate":17.0},{"h":21,"leads":407,"c":51,"rate":12.5},{"h":22,"leads":413,"c":40,"rate":9.7},{"h":23,"leads":422,"c":52,"rate":12.3}],"emailType":[{"cat":"Won","B":346,"P":481},{"cat":"Lost","B":314,"P":868},{"cat":"Cold","B":256,"P":910},{"cat":"New","B":176,"P":434},{"cat":"In_Progress","B":940,"P":2896},{"cat":"Open","B":0,"P":0},{"cat":"Connected","B":0,"P":0},{"cat":"Attempt_to_Connect","B":0,"P":0}],"journey":[{"j":"Visited","Won":89,"Lost":724,"Cold":655,"New":242,"In_Progress":2467,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"j":"New","Won":33,"Lost":314,"Cold":435,"New":271,"In_Progress":946,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"j":"Purchased","Won":511,"Lost":0,"Cold":4,"New":16,"In_Progress":5,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"j":"Begin Checkout","Won":129,"Lost":67,"Cold":42,"New":25,"In_Progress":188,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"j":"Added To Cart","Won":53,"Lost":37,"Cold":26,"New":26,"In_Progress":145,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"j":"Not Available","Won":12,"Lost":43,"Cold":4,"New":34,"In_Progress":85,"Open":0,"Connected":0,"Attempt_to_Connect":0}],"traffic":[{"src":"Google PPC","Won":372,"Lost":606,"Cold":580,"New":161,"In_Progress":2251,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"src":"Google Organic","Won":250,"Lost":378,"Cold":357,"New":92,"In_Progress":997,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"src":"Not a Lead","Won":189,"Lost":178,"Cold":189,"New":302,"In_Progress":526,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"src":"Not Available","Won":16,"Lost":23,"Cold":40,"New":59,"In_Progress":62,"Open":0,"Connected":0,"Attempt_to_Connect":0}],"utmTerms":[{"k":"business logo sign","c":54},{"k":"backlit sign","c":24},{"k":"custom business signs outdoor","c":19},{"k":"interior signs for business","c":16},{"k":"commercial lighted signs","c":11},{"k":"exterior signs for business","c":7},{"k":"building lettering signage","c":7},{"k":"retail shop signs","c":6},{"k":"metal signs for business","c":6},{"k":"acrylic business sign","c":5},{"k":"custom lightbox sign","c":4},{"k":"custom backlit logo sign","c":4},{"k":"lighted metal signs","c":3},{"k":"front lit sign","c":3},{"k":"halo signage","c":3}],"utmSources":[{"k":"adwords","c":1876},{"k":"hs_sms","c":36},{"k":"hs_automation","c":17},{"k":"MKT-B","c":14},{"k":"chatgpt.com","c":11},{"k":"copyToPasteBoard","c":3},{"k":"trustpilot","c":2},{"k":"email","c":1},{"k":"yotpo","c":1},{"k":"copilot.com","c":1},{"k":"MKT-A","c":1},{"k":"google","c":1}],"wonDur":[{"r":"<1d","c":53},{"r":"1-3d","c":245},{"r":"3-7d","c":169},{"r":"1-2wk","c":103},{"r":"2-4wk","c":112},{"r":"1-3mo","c":102},{"r":"3mo+","c":43}],"wonDurStats":{"mean":19.9,"median":5.0},"targeting":{"Lost":{"count":1185,"avgQuote":2625,"medQuote":1616,"topStates":[{"k":"California","c":109},{"k":"Texas","c":106},{"k":"Florida","c":103},{"k":"New York","c":73},{"k":"Georgia","c":58},{"k":"Illinois","c":46},{"k":"Pennsylvania","c":38},{"k":"New Jersey","c":34}],"topSigns":[{"k":"3D Metal Back-lit","c":95},{"k":"Acrylic Storefront Sign","c":77},{"k":"Lightbox Sign","c":63},{"k":"2D Metal/Acrylic","c":59},{"k":"3D Frontlit","c":54},{"k":"Backlit","c":54},{"k":"3D Metal Blade Sign","c":40},{"k":"Halo lit / 3D Metal Backlit Signs","c":3}],"business":314,"personal":868},"Cold":{"count":1166,"avgQuote":2598,"medQuote":1657,"topStates":[{"k":"Texas","c":117},{"k":"California","c":98},{"k":"Florida","c":80},{"k":"New York","c":63},{"k":"Illinois","c":48},{"k":"North Carolina","c":45},{"k":"Georgia","c":40},{"k":"Pennsylvania","c":37}],"topSigns":[{"k":"3D Metal Back-lit","c":32},{"k":"2D Metal/Acrylic","c":26},{"k":"Acrylic Storefront Sign","c":22},{"k":"3D Frontlit","c":18},{"k":"Backlit","c":18},{"k":"Lightbox Sign","c":12},{"k":"3D Metal Blade Sign","c":10},{"k":"Lightbox / Cabinet Signs","c":2}],"business":256,"personal":910},"New":{"count":614,"avgQuote":2414,"medQuote":1324,"topStates":[{"k":"California","c":41},{"k":"Texas","c":41},{"k":"Florida","c":38},{"k":"New York","c":25},{"k":"Illinois","c":21},{"k":"Michigan","c":21},{"k":"Georgia","c":19},{"k":"Maryland","c":14}],"topSigns":[{"k":"3D Metal Back-lit","c":32},{"k":"2D Metal/Acrylic","c":25},{"k":"3D Frontlit","c":24},{"k":"Backlit","c":24},{"k":"Acrylic Storefront Sign","c":23},{"k":"Lightbox Sign","c":10},{"k":"3D Metal Blade Sign","c":9},{"k":"Halo lit / 3D Metal Backlit Signs","c":7}],"business":176,"personal":434},"In_Progress":{"count":3836,"avgQuote":2386,"medQuote":1663,"topStates":[{"k":"California","c":325},{"k":"Florida","c":313},{"k":"Texas","c":311},{"k":"New York","c":230},{"k":"Illinois","c":139},{"k":"Georgia","c":137},{"k":"North Carolina","c":125},{"k":"Pennsylvania","c":113}],"topSigns":[{"k":"3D Metal Back-lit","c":478},{"k":"Acrylic Storefront Sign","c":302},{"k":"3D Frontlit","c":279},{"k":"Backlit","c":279},{"k":"2D Metal/Acrylic","c":272},{"k":"Lightbox Sign","c":239},{"k":"3D Metal Blade Sign","c":148},{"k":"Halo lit / 3D Metal Backlit Signs","c":27}],"business":940,"personal":2896}}},"__ALL__":{"name":"All Projects","total":29770,"status":{"Won":3229,"Lost":6281,"Cold":2577,"New":4528,"In_Progress":10923,"Open":1710,"Connected":105,"Attempt_to_Connect":98,"Invoice_Sent":10,"Revisions_Negotiations":7,"Opt_Out":152,"Unqualified":43,"Not_Available":58,"Duplicate":39,"Other":10},"stats":{"Won":{"count":3229,"avgP":1591,"medP":1134,"minP":0,"maxP":17870,"avgR":1.89,"totRev":5138238,"cpl":26.48,"epl":31.62},"Lost":{"count":6281,"avgP":2363,"medP":1425,"minP":0,"maxP":77210,"avgR":0.42,"totRev":14843857,"cpl":31.6,"epl":21.32},"Cold":{"count":2577,"avgP":2511,"medP":1640,"minP":0,"maxP":370000,"avgR":0.34,"totRev":6471116,"cpl":18.59,"epl":12.84},"New":{"count":4528,"avgP":1891,"medP":1174,"minP":0,"maxP":39843,"avgR":0.46,"totRev":8563109,"cpl":14.69,"epl":15.17},"In_Progress":{"count":10923,"avgP":2336,"medP":1587,"minP":0,"maxP":133481,"avgR":0.51,"totRev":25518572,"cpl":24.48,"epl":16.63},"Open":{"count":1710,"avgP":1907,"medP":1299,"minP":0,"maxP":41643,"avgR":0.01,"totRev":3261446,"cpl":53.39,"epl":35.79},"Connected":{"count":105,"avgP":1749,"medP":1250,"minP":0,"maxP":9641,"avgR":0.2,"totRev":183668,"cpl":59.05,"epl":38.1},"Attempt_to_Connect":{"count":98,"avgP":1685,"medP":1140,"minP":0,"maxP":14500,"avgR":0.01,"totRev":165108,"cpl":24.49,"epl":12.24}},"perBucket":{"Won":{"topStates":[{"s":"Unknown","c":613},{"s":"California","c":317},{"s":"Florida","c":254},{"s":"Texas","c":234},{"s":"New York","c":188},{"s":"New Jersey","c":115},{"s":"Illinois","c":103},{"s":"Georgia","c":87},{"s":"Virginia","c":85},{"s":"Arizona","c":80},{"s":"Pennsylvania","c":75},{"s":"North Carolina","c":71}],"topCountries":[{"c":"United States","n":2957},{"c":"Unknown","n":134},{"c":"Pakistan","n":92},{"c":"United Kingdom","n":19},{"c":"Canada","n":12},{"c":"Germany","n":3},{"c":"France","n":3},{"c":"Nigeria","n":1}],"topSigns":[["3D Metal Back-lit",249],["2D Metal/Acrylic",108],["2D Letter Sign",107],["3D Frontlit",99],["Backlit",99],["Acrylic Storefront Sign",47],["Lightbox Sign",38],["Acrylic Front-lit",31],["3D Metal Blade Sign",24],["3D Metal back-lit",24]],"business":1435,"personal":1793},"Lost":{"topStates":[{"s":"Unknown","c":2171},{"s":"California","c":450},{"s":"Florida","c":421},{"s":"Texas","c":411},{"s":"New York","c":286},{"s":"Georgia","c":222},{"s":"Illinois","c":178},{"s":"New Jersey","c":137},{"s":"Virginia","c":119},{"s":"Pennsylvania","c":113},{"s":"North Carolina","c":113},{"s":"Ohio","c":110}],"topCountries":[{"c":"United States","n":5276},{"c":"Unknown","n":465},{"c":"Pakistan","n":319},{"c":"United Kingdom","n":63},{"c":"Canada","n":33},{"c":"South Africa","n":31},{"c":"India","n":22},{"c":"Philippines","n":13}],"topSigns":[["3D Metal Back-lit",240],["3D Frontlit",211],["Backlit",211],["Lightbox Sign",163],["2D Metal/Acrylic",112],["Acrylic Storefront Sign",107],["2D Letter Sign",84],["3D Metal Blade Sign",60],["Acrylic Front-lit",57],["3D Metal Back-Lit",57]],"business":1848,"personal":4430},"Cold":{"topStates":[{"s":"Unknown","c":564},{"s":"California","c":189},{"s":"Texas","c":187},{"s":"Florida","c":173},{"s":"New York","c":133},{"s":"Illinois","c":99},{"s":"Georgia","c":77},{"s":"Ohio","c":76},{"s":"North Carolina","c":71},{"s":"Pennsylvania","c":63},{"s":"Michigan","c":63},{"s":"Arizona","c":48}],"topCountries":[{"c":"United States","n":2266},{"c":"Pakistan","n":188},{"c":"Unknown","n":111},{"c":"Canada","n":4},{"c":"United Kingdom","n":2},{"c":"Germany","n":1},{"c":"Australia","n":1},{"c":"Peru","n":1}],"topSigns":[["3D Metal Back-lit",32],["2D Metal/Acrylic",32],["Acrylic Storefront Sign",30],["3D Frontlit",21],["Backlit",21],["Lightbox Sign",18],["3D Metal Blade Sign",13],["3D Metal back-lit",11],["Lightbox / Cabinet Signs",2],["Face lit / 3D Frontlit Signs",2]],"business":608,"personal":1969},"New":{"topStates":[{"s":"Unknown","c":2995},{"s":"California","c":167},{"s":"Florida","c":144},{"s":"Texas","c":135},{"s":"New York","c":112},{"s":"Georgia","c":79},{"s":"Massachusetts","c":54},{"s":"Illinois","c":52},{"s":"North Carolina","c":49},{"s":"Pennsylvania","c":45},{"s":"Michigan","c":44},{"s":"Washington","c":43}],"topCountries":[{"c":"United States","n":3071},{"c":"Pakistan","n":737},{"c":"Unknown","n":490},{"c":"Germany","n":83},{"c":"Sweden","n":35},{"c":"France","n":20},{"c":"Netherlands","n":20},{"c":"Austria","n":14}],"topSigns":[["3D Metal Back-lit",68],["3D Frontlit",57],["Backlit",57],["Acrylic Front-lit",46],["Lightbox Sign",45],["2D Metal/Acrylic",41],["Acrylic Storefront Sign",37],["2D Letter Sign",31],["Blade Sign",28],["3D Metal Blade Sign",16]],"business":1396,"personal":3119},"In_Progress":{"topStates":[{"s":"Unknown","c":1727},{"s":"California","c":933},{"s":"Florida","c":866},{"s":"Texas","c":838},{"s":"New York","c":597},{"s":"Georgia","c":432},{"s":"Illinois","c":388},{"s":"North Carolina","c":322},{"s":"Pennsylvania","c":284},{"s":"New Jersey","c":283},{"s":"Ohio","c":272},{"s":"Michigan","c":250}],"topCountries":[{"c":"United States","n":9830},{"c":"Pakistan","n":615},{"c":"Unknown","n":370},{"c":"United Kingdom","n":48},{"c":"Canada","n":17},{"c":"Mexico","n":9},{"c":"Australia","n":5},{"c":"Philippines","n":5}],"topSigns":[["3D Metal Back-lit",993],["3D Frontlit",667],["Backlit",667],["Lightbox Sign",431],["2D Metal/Acrylic",400],["Acrylic Storefront Sign",391],["2D Letter Sign",331],["Acrylic Front-lit",238],["3D Metal Blade Sign",207],["Blade Sign",131]],"business":2909,"personal":8012},"Open":{"topStates":[{"s":"Unknown","c":327},{"s":"Florida","c":152},{"s":"California","c":145},{"s":"Texas","c":134},{"s":"Georgia","c":97},{"s":"New York","c":74},{"s":"Illinois","c":61},{"s":"North Carolina","c":48},{"s":"Virginia","c":47},{"s":"Pennsylvania","c":46},{"s":"Michigan","c":39},{"s":"New Jersey","c":38}],"topCountries":[{"c":"United States","n":1382},{"c":"United Kingdom","n":225},{"c":"Unknown","n":77},{"c":"Pakistan","n":11},{"c":"Canada","n":10},{"c":"Australia","n":3},{"c":"Spain","n":1},{"c":"Denmark","n":1}],"topSigns":[],"business":428,"personal":1282},"Connected":{"topStates":[{"s":"Unknown","c":21},{"s":"California","c":11},{"s":"Florida","c":9},{"s":"Georgia","c":6},{"s":"North Carolina","c":5},{"s":"Texas","c":5},{"s":"Michigan","c":4},{"s":"New Jersey","c":4},{"s":"New York","c":4},{"s":"Arizona","c":4},{"s":"Massachusetts","c":4},{"s":"Minnesota","c":3}],"topCountries":[{"c":"United States","n":84},{"c":"United Kingdom","n":9},{"c":"Pakistan","n":5},{"c":"Unknown","n":5},{"c":"Canada","n":2}],"topSigns":[],"business":42,"personal":62},"Attempt_to_Connect":{"topStates":[{"s":"Unknown","c":21},{"s":"Florida","c":11},{"s":"Texas","c":7},{"s":"New York","c":7},{"s":"California","c":5},{"s":"Georgia","c":5},{"s":"Washington","c":4},{"s":"Massachusetts","c":3},{"s":"Alabama","c":3},{"s":"Pennsylvania","c":3},{"s":"Oklahoma","c":3},{"s":"Virginia","c":3}],"topCountries":[{"c":"United States","n":77},{"c":"United Kingdom","n":7},{"c":"Pakistan","n":7},{"c":"Unknown","n":3},{"c":"Australia","n":2},{"c":"Canada","n":2}],"topSigns":[],"business":28,"personal":69}},"countrySales":[{"c":"United States","rev":4751012,"n":2957},{"c":"Unknown","rev":186352,"n":134},{"c":"Pakistan","rev":165222,"n":92},{"c":"United Kingdom","rev":16498,"n":19},{"c":"Canada","rev":5654,"n":12},{"c":"Colombia","rev":3290,"n":1},{"c":"Germany","rev":2437,"n":3},{"c":"France","rev":1587,"n":3},{"c":"India","rev":1334,"n":1},{"c":"Mexico","rev":1137,"n":1},{"c":"Portugal","rev":1093,"n":1},{"c":"Israel","rev":631,"n":1}],"stateSales":[{"s":"Unknown","rev":958008,"c":613},{"s":"California","rev":451888,"c":317},{"s":"Florida","rev":414859,"c":254},{"s":"Texas","rev":388424,"c":234},{"s":"New York","rev":249973,"c":188},{"s":"Illinois","rev":178132,"c":103},{"s":"New Jersey","rev":154459,"c":115},{"s":"North Carolina","rev":133019,"c":71},{"s":"Georgia","rev":132091,"c":87},{"s":"Virginia","rev":130004,"c":85},{"s":"Arizona","rev":127223,"c":80},{"s":"Pennsylvania","rev":125457,"c":75},{"s":"Washington","rev":117821,"c":65},{"s":"Michigan","rev":104556,"c":60},{"s":"Colorado","rev":96417,"c":66},{"s":"Massachusetts","rev":95178,"c":63},{"s":"Louisiana","rev":88884,"c":36},{"s":"Ohio","rev":83463,"c":55}],"signReq":[{"t":"3D Metal Back-lit","c":1586},{"t":"3D Frontlit","c":1055},{"t":"Backlit","c":1055},{"t":"2D Metal/Acrylic","c":696},{"t":"Lightbox Sign","c":695},{"t":"Acrylic Storefront Sign","c":612},{"t":"2D Letter Sign","c":553},{"t":"Acrylic Front-lit","c":372},{"t":"3D Metal Blade Sign","c":320},{"t":"Blade Sign","c":219},{"t":"3D Metal back-lit","c":208},{"t":"3D Metal Backlit","c":140},{"t":"3D METAL BACKLIT","c":111},{"t":"Flat Cut Letters","c":101},{"t":"Lightbox","c":99}],"signSales":[{"t":"3D Metal Back-lit","rev":347959,"c":249,"avg":1397},{"t":"3D Frontlit","rev":188247,"c":99,"avg":1901},{"t":"Backlit","rev":188247,"c":99,"avg":1901},{"t":"2D Metal/Acrylic","rev":112671,"c":108,"avg":1043},{"t":"Acrylic Storefront Sign","rev":111788,"c":47,"avg":2378},{"t":"Lightbox Sign","rev":99509,"c":38,"avg":2619},{"t":"2D Letter Sign","rev":82763,"c":107,"avg":773},{"t":"Acrylic Front-lit","rev":56547,"c":31,"avg":1824},{"t":"3D Metal back-lit","rev":34745,"c":24,"avg":1448},{"t":"3D Metal Blade Sign","rev":30432,"c":24,"avg":1268},{"t":"Flat Cut Letters","rev":19975,"c":21,"avg":951},{"t":"3D Metal Backlit","rev":19593,"c":20,"avg":980}],"signConv":[{"t":"Flat Cut Letters","req":101,"won":21,"rate":20.8},{"t":"2D Letter Sign","req":553,"won":107,"rate":19.3},{"t":"3D Metal Back-lit","req":1586,"won":249,"rate":15.7},{"t":"2D Metal/Acrylic","req":696,"won":108,"rate":15.5},{"t":"3D Metal Backlit","req":140,"won":20,"rate":14.3},{"t":"3D Metal back-lit","req":208,"won":24,"rate":11.5},{"t":"3D Frontlit","req":1055,"won":99,"rate":9.4},{"t":"Backlit","req":1055,"won":99,"rate":9.4},{"t":"Acrylic Front-lit","req":372,"won":31,"rate":8.3},{"t":"Acrylic Storefront Sign","req":612,"won":47,"rate":7.7},{"t":"3D Metal Blade Sign","req":320,"won":24,"rate":7.5},{"t":"Blade Sign","req":219,"won":14,"rate":6.4},{"t":"3D METAL BACKLIT","req":111,"won":7,"rate":6.3},{"t":"Lightbox Sign","req":695,"won":38,"rate":5.5},{"t":"Lightbox","req":99,"won":3,"rate":3.0}],"priceDist":[{"r":"$0-500","Won":539,"Lost":1180,"Cold":191,"New":1502,"In_Progress":815,"Open":218,"Connected":29,"Attempt_to_Connect":24},{"r":"$500-1K","Won":863,"Lost":997,"Cold":456,"New":527,"In_Progress":2084,"Open":378,"Connected":16,"Attempt_to_Connect":18},{"r":"$1K-2K","Won":1101,"Lost":1825,"Cold":935,"New":1116,"In_Progress":3985,"Open":638,"Connected":29,"Attempt_to_Connect":31},{"r":"$2K-3K","Won":378,"Lost":949,"Cold":470,"New":593,"In_Progress":1955,"Open":244,"Connected":11,"Attempt_to_Connect":13},{"r":"$3K-5K","Won":206,"Lost":700,"Cold":296,"New":430,"In_Progress":1171,"Open":140,"Connected":13,"Attempt_to_Connect":8},{"r":"$5K-10K","Won":116,"Lost":410,"Cold":161,"New":245,"In_Progress":676,"Open":67,"Connected":7,"Attempt_to_Connect":1},{"r":"$10K+","Won":26,"Lost":220,"Cold":68,"New":115,"In_Progress":237,"Open":25,"Connected":0,"Attempt_to_Connect":3}],"priceRange":{"min":0,"max":17870,"mean":1591,"median":1134,"q25":655,"q75":1884},"priceConv":[{"r":"$0-500","total":4445,"won":539,"rate":12.1},{"r":"$500-1K","total":5305,"won":863,"rate":16.3},{"r":"$1K-2K","total":9600,"won":1101,"rate":11.5},{"r":"$2K-3K","total":4589,"won":378,"rate":8.2},{"r":"$3K-5K","total":2943,"won":206,"rate":7.0},{"r":"$5K-10K","total":1675,"won":116,"rate":6.9},{"r":"$10K+","total":691,"won":26,"rate":3.8}],"revConv":[{"rev":"0","total":21325,"won":1176,"rate":5.5},{"rev":"1","total":4131,"won":681,"rate":16.5},{"rev":"2","total":1705,"won":485,"rate":28.4},{"rev":"3","total":812,"won":287,"rate":35.3},{"rev":"4","total":494,"won":211,"rate":42.7},{"rev":"5","total":265,"won":126,"rate":47.5},{"rev":"6","total":185,"won":87,"rate":47.0},{"rev":"7","total":104,"won":56,"rate":53.8},{"rev":"8","total":148,"won":69,"rate":46.6},{"rev":"9","total":23,"won":16,"rate":69.6},{"rev":"10+","total":56,"won":35,"rate":62.5}],"revBeh":[{"m":"0 Rev","Won":1176,"Lost":4812,"Cold":2060,"New":3511,"In_Progress":8069,"Open":1697,"Connected":97,"Attempt_to_Connect":97},{"m":"1-2","Won":1166,"Lost":1205,"Cold":430,"New":768,"In_Progress":2256,"Open":11,"Connected":6,"Attempt_to_Connect":1},{"m":"3-4","Won":498,"Lost":184,"Cold":67,"New":157,"In_Progress":398,"Open":2,"Connected":0,"Attempt_to_Connect":0},{"m":"5-9","Won":354,"Lost":78,"Cold":19,"New":85,"In_Progress":189,"Open":0,"Connected":2,"Attempt_to_Connect":0},{"m":"10+","Won":35,"Lost":2,"Cold":1,"New":7,"In_Progress":11,"Open":0,"Connected":0,"Attempt_to_Connect":0}],"leadSrc":[{"src":"Google","Won":1892,"Lost":4125,"Cold":1879,"New":2106,"In_Progress":7708,"Open":750,"Connected":38,"Attempt_to_Connect":37},{"src":"Not a Lead","Won":1182,"Lost":1835,"Cold":618,"New":2054,"In_Progress":3059,"Open":650,"Connected":38,"Attempt_to_Connect":33},{"src":"Not Available","Won":154,"Lost":306,"Cold":79,"New":366,"In_Progress":153,"Open":278,"Connected":26,"Attempt_to_Connect":22},{"src":"FaceBook","Won":1,"Lost":8,"Cold":1,"New":1,"In_Progress":3,"Open":19,"Connected":0,"Attempt_to_Connect":3},{"src":"Instagram","Won":0,"Lost":2,"Cold":0,"New":1,"In_Progress":0,"Open":10,"Connected":1,"Attempt_to_Connect":2},{"src":"Bing","Won":0,"Lost":4,"Cold":0,"New":0,"In_Progress":0,"Open":3,"Connected":2,"Attempt_to_Connect":1},{"src":"Live Chat","Won":0,"Lost":1,"Cold":0,"New":0,"In_Progress":0,"Open":0,"Connected":0,"Attempt_to_Connect":0}],"monthly":[{"m":"Feb'24","rev":0,"c":4,"leads":122},{"m":"Mar'24","rev":7236,"c":88,"leads":595},{"m":"Apr'24","rev":43702,"c":63,"leads":680},{"m":"May'24","rev":42147,"c":29,"leads":468},{"m":"Jun'24","rev":65587,"c":33,"leads":628},{"m":"Jul'24","rev":121973,"c":62,"leads":602},{"m":"Aug'24","rev":62733,"c":45,"leads":570},{"m":"Sep'24","rev":146666,"c":66,"leads":575},{"m":"Oct'24","rev":234077,"c":129,"leads":1045},{"m":"Nov'24","rev":223185,"c":125,"leads":1099},{"m":"Dec'24","rev":279978,"c":150,"leads":1072},{"m":"Jan'25","rev":287390,"c":155,"leads":1470},{"m":"Feb'25","rev":297548,"c":181,"leads":1330},{"m":"Mar'25","rev":333022,"c":190,"leads":1574},{"m":"Apr'25","rev":314972,"c":196,"leads":1631},{"m":"May'25","rev":253806,"c":152,"leads":1607},{"m":"Jun'25","rev":208415,"c":118,"leads":1372},{"m":"Jul'25","rev":262181,"c":141,"leads":1517},{"m":"Aug'25","rev":299028,"c":151,"leads":1585},{"m":"Sep'25","rev":293952,"c":167,"leads":1611},{"m":"Oct'25","rev":287577,"c":199,"leads":1432},{"m":"Nov'25","rev":219993,"c":167,"leads":1166},{"m":"Dec'25","rev":262799,"c":172,"leads":1347},{"m":"Jan'26","rev":256980,"c":186,"leads":1510},{"m":"Feb'26","rev":195174,"c":171,"leads":1619},{"m":"Mar'26","rev":138116,"c":89,"leads":1451},{"m":"Apr'26","rev":0,"c":0,"leads":89}],"daily":[{"d":"Mon","leads":3801,"c":401,"rev":615960,"rate":10.5},{"d":"Tue","leads":5128,"c":538,"rev":821577,"rate":10.5},{"d":"Wed","leads":5052,"c":572,"rev":848380,"rate":11.3},{"d":"Thu","leads":5016,"c":549,"rev":898311,"rate":10.9},{"d":"Fri","leads":4655,"c":520,"rev":889950,"rate":11.2},{"d":"Sat","leads":3435,"c":372,"rev":628511,"rate":10.8},{"d":"Sun","leads":2683,"c":277,"rev":435549,"rate":10.3}],"hourly":[{"h":0,"leads":1849,"c":207,"rate":11.2},{"h":1,"leads":1923,"c":213,"rate":11.1},{"h":2,"leads":1791,"c":211,"rate":11.8},{"h":3,"leads":1572,"c":169,"rate":10.8},{"h":4,"leads":1505,"c":164,"rate":10.9},{"h":5,"leads":1206,"c":116,"rate":9.6},{"h":6,"leads":1226,"c":135,"rate":11.0},{"h":7,"leads":1233,"c":156,"rate":12.7},{"h":8,"leads":1154,"c":127,"rate":11.0},{"h":9,"leads":1080,"c":102,"rate":9.4},{"h":10,"leads":1212,"c":132,"rate":10.9},{"h":11,"leads":836,"c":60,"rate":7.2},{"h":12,"leads":705,"c":45,"rate":6.4},{"h":13,"leads":424,"c":22,"rate":5.2},{"h":14,"leads":530,"c":32,"rate":6.0},{"h":15,"leads":1021,"c":75,"rate":7.3},{"h":16,"leads":902,"c":73,"rate":8.1},{"h":17,"leads":627,"c":62,"rate":9.9},{"h":18,"leads":733,"c":86,"rate":11.7},{"h":19,"leads":1128,"c":154,"rate":13.7},{"h":20,"leads":1941,"c":242,"rate":12.5},{"h":21,"leads":1622,"c":188,"rate":11.6},{"h":22,"leads":1738,"c":217,"rate":12.5},{"h":23,"leads":1812,"c":241,"rate":13.3}],"emailType":[{"cat":"Won","B":1435,"P":1793},{"cat":"Lost","B":1848,"P":4430},{"cat":"Cold","B":608,"P":1969},{"cat":"New","B":1396,"P":3119},{"cat":"In_Progress","B":2909,"P":8012},{"cat":"Open","B":428,"P":1282},{"cat":"Connected","B":42,"P":62},{"cat":"Attempt_to_Connect","B":28,"P":69}],"journey":[{"j":"New","Won":364,"Lost":3469,"Cold":1471,"New":3463,"In_Progress":5013,"Open":4,"Connected":5,"Attempt_to_Connect":0},{"j":"Visited","Won":169,"Lost":1542,"Cold":869,"New":344,"In_Progress":4159,"Open":0,"Connected":1,"Attempt_to_Connect":0},{"j":"Not Available","Won":369,"Lost":856,"Cold":17,"New":448,"In_Progress":854,"Open":1662,"Connected":95,"Attempt_to_Connect":98},{"j":"Purchased","Won":1676,"Lost":7,"Cold":4,"New":48,"In_Progress":7,"Open":0,"Connected":0,"Attempt_to_Connect":0},{"j":"Begin Checkout","Won":354,"Lost":200,"Cold":124,"New":61,"In_Progress":412,"Open":25,"Connected":1,"Attempt_to_Connect":0},{"j":"Added To Cart","Won":260,"Lost":147,"Cold":86,"New":69,"In_Progress":422,"Open":15,"Connected":2,"Attempt_to_Connect":0},{"j":"Abandoned Cart","Won":12,"Lost":32,"Cold":4,"New":73,"In_Progress":31,"Open":0,"Connected":0,"Attempt_to_Connect":0}],"traffic":[{"src":"Google PPC","Won":1177,"Lost":2209,"Cold":1150,"New":791,"In_Progress":5409,"Open":0,"Connected":2,"Attempt_to_Connect":0},{"src":"Google Organic","Won":919,"Lost":2139,"Cold":823,"New":1408,"In_Progress":2882,"Open":750,"Connected":36,"Attempt_to_Connect":37},{"src":"Not a Lead","Won":980,"Lost":1613,"Cold":525,"New":1964,"In_Progress":2484,"Open":650,"Connected":38,"Attempt_to_Connect":33},{"src":"Not Available","Won":152,"Lost":306,"Cold":78,"New":363,"In_Progress":144,"Open":278,"Connected":26,"Attempt_to_Connect":22},{"src":"FaceBook","Won":1,"Lost":8,"Cold":1,"New":1,"In_Progress":3,"Open":19,"Connected":0,"Attempt_to_Connect":3},{"src":"Instagram","Won":0,"Lost":2,"Cold":0,"New":1,"In_Progress":0,"Open":10,"Connected":1,"Attempt_to_Connect":2},{"src":"Bing","Won":0,"Lost":4,"Cold":0,"New":0,"In_Progress":0,"Open":3,"Connected":2,"Attempt_to_Connect":1},{"src":"checkmate","Won":0,"Lost":0,"Cold":0,"New":0,"In_Progress":1,"Open":0,"Connected":0,"Attempt_to_Connect":0}],"utmTerms":[{"k":"backlit sign","c":121},{"k":"corporate signage","c":56},{"k":"business logo sign","c":56},{"k":"logo signs for business","c":55},{"k":"3d signs","c":46},{"k":"sign design","c":38},{"k":"custom logo sign","c":27},{"k":"signmakerz","c":26},{"k":"interior signs for business","c":20},{"k":"custom business signs outdoor","c":19},{"k":"custom backlit signage","c":17},{"k":"company signs","c":17},{"k":"storefront signs","c":16},{"k":"acrylic sign","c":16},{"k":"exterior signs for business","c":16}],"utmSources":[{"k":"adwords","c":6247},{"k":"hs_sms","c":166},{"k":"copyToPasteBoard","c":46},{"k":"hs_automation","c":39},{"k":"google","c":22},{"k":"google-light","c":21},{"k":"Followup","c":19},{"k":"EmailORW-1st","c":18},{"k":"chatgpt.com","c":17},{"k":"MKT-B","c":14},{"k":"EmailM2nd","c":14},{"k":"referral","c":11}],"wonDur":[{"r":"<1d","c":326},{"r":"1-3d","c":659},{"r":"3-7d","c":622},{"r":"1-2wk","c":484},{"r":"2-4wk","c":462},{"r":"1-3mo","c":447},{"r":"3mo+","c":229}],"wonDurStats":{"mean":25.4,"median":7.0},"targeting":{"Lost":{"count":6281,"avgQuote":2363,"medQuote":1425,"topStates":[{"k":"California","c":450},{"k":"Florida","c":421},{"k":"Texas","c":411},{"k":"New York","c":286},{"k":"Georgia","c":222},{"k":"Illinois","c":178},{"k":"New Jersey","c":137},{"k":"Virginia","c":119}],"topSigns":[{"k":"3D Metal Back-lit","c":240},{"k":"3D Frontlit","c":211},{"k":"Backlit","c":211},{"k":"Lightbox Sign","c":163},{"k":"2D Metal/Acrylic","c":112},{"k":"Acrylic Storefront Sign","c":107},{"k":"2D Letter Sign","c":84},{"k":"3D Metal Blade Sign","c":60}],"business":1848,"personal":4430},"Cold":{"count":2577,"avgQuote":2511,"medQuote":1640,"topStates":[{"k":"California","c":189},{"k":"Texas","c":187},{"k":"Florida","c":173},{"k":"New York","c":133},{"k":"Illinois","c":99},{"k":"Georgia","c":77},{"k":"Ohio","c":76},{"k":"North Carolina","c":71}],"topSigns":[{"k":"3D Metal Back-lit","c":32},{"k":"2D Metal/Acrylic","c":32},{"k":"Acrylic Storefront Sign","c":30},{"k":"3D Frontlit","c":21},{"k":"Backlit","c":21},{"k":"Lightbox Sign","c":18},{"k":"3D Metal Blade Sign","c":13},{"k":"3D Metal back-lit","c":11}],"business":608,"personal":1969},"New":{"count":4528,"avgQuote":1891,"medQuote":1174,"topStates":[{"k":"California","c":167},{"k":"Florida","c":144},{"k":"Texas","c":135},{"k":"New York","c":112},{"k":"Georgia","c":79},{"k":"Massachusetts","c":54},{"k":"Illinois","c":52},{"k":"North Carolina","c":49}],"topSigns":[{"k":"3D Metal Back-lit","c":68},{"k":"3D Frontlit","c":57},{"k":"Backlit","c":57},{"k":"Acrylic Front-lit","c":46},{"k":"Lightbox Sign","c":45},{"k":"2D Metal/Acrylic","c":41},{"k":"Acrylic Storefront Sign","c":37},{"k":"2D Letter Sign","c":31}],"business":1396,"personal":3119},"In_Progress":{"count":10923,"avgQuote":2336,"medQuote":1587,"topStates":[{"k":"California","c":933},{"k":"Florida","c":866},{"k":"Texas","c":838},{"k":"New York","c":597},{"k":"Georgia","c":432},{"k":"Illinois","c":388},{"k":"North Carolina","c":322},{"k":"Pennsylvania","c":284}],"topSigns":[{"k":"3D Metal Back-lit","c":993},{"k":"3D Frontlit","c":667},{"k":"Backlit","c":667},{"k":"Lightbox Sign","c":431},{"k":"2D Metal/Acrylic","c":400},{"k":"Acrylic Storefront Sign","c":391},{"k":"2D Letter Sign","c":331},{"k":"Acrylic Front-lit","c":238}],"business":2909,"personal":8012},"Open":{"count":1710,"avgQuote":1907,"medQuote":1299,"topStates":[{"k":"Florida","c":152},{"k":"California","c":145},{"k":"Texas","c":134},{"k":"Georgia","c":97},{"k":"New York","c":74},{"k":"Illinois","c":61},{"k":"North Carolina","c":48},{"k":"Virginia","c":47}],"topSigns":[],"business":428,"personal":1282},"Connected":{"count":105,"avgQuote":1749,"medQuote":1250,"topStates":[{"k":"California","c":11},{"k":"Florida","c":9},{"k":"Georgia","c":6},{"k":"North Carolina","c":5},{"k":"Texas","c":5},{"k":"Michigan","c":4},{"k":"New Jersey","c":4},{"k":"New York","c":4}],"topSigns":[],"business":42,"personal":62},"Attempt_to_Connect":{"count":98,"avgQuote":1685,"medQuote":1140,"topStates":[{"k":"Florida","c":11},{"k":"Texas","c":7},{"k":"New York","c":7},{"k":"California","c":5},{"k":"Georgia","c":5},{"k":"Washington","c":4},{"k":"Massachusetts","c":3},{"k":"Alabama","c":3}],"topSigns":[],"business":28,"personal":69}}}};

const PK = Object.keys(PD).filter(k => k !== "__ALL__");
const ALL_KEY = "__ALL__";

const PRIMARY = ["Won","Lost","Cold","New","In_Progress","Open","Connected","Attempt_to_Connect"];
const PRIMARY_LABEL = {
  Won: "Won", Lost: "Lost", Cold: "Cold", New: "New",
  In_Progress: "In Progress", Open: "Open", Connected: "Connected",
  Attempt_to_Connect: "Attempt to Connect"
};

const T = {
  w: "#22c55e", l: "#f43f5e", c: "#eab308", o: "#06b6d4",
  p: "#8b5cf6", p2: "#a78bfa", a: "#f472b6",
  bg: "#07090f", cd: "#0f1320", cd2: "#1a1f2e",
  tx: "#f5f6fa", t2: "#8b91a4", bd: "#2a3142",
  bl: "#3b82f6", or: "#f97316", pk: "#ec4899", grad2: "#06b6d4"
};

const BC = {
  Won: T.w, Lost: T.l, Cold: T.c, New: T.bl,
  In_Progress: T.p, Open: T.a, Connected: T.o, Attempt_to_Connect: T.or,
  Invoice_Sent: T.p2, Revisions_Negotiations: T.pk,
  Opt_Out: T.t2, Unqualified: T.t2, Not_Available: T.t2,
  Duplicate: T.t2, Other: T.t2
};

const PC = {
  "QuickSignage.com": "#818cf8", "Signs.Inc": "#06b6d4",
  "SignMakerz.com": "#22c55e", "Signage.inc": "#a78bfa",
  "Signize.us": "#f97316", "Signage.com": "#ec4899"
};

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
          <span>{PRIMARY_LABEL[p.name] || p.name}:</span>
          <span style={{ fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>
            {typeof p.value === "number" ? p.value.toLocaleString() : p.value}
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

// ============================================================================
// Aggregation across multiple projects
// ============================================================================

function mergeByKey(items, keyField) {
  const out = {};
  items.forEach(it => {
    const k = it[keyField];
    if (k == null) return;
    if (!out[k]) out[k] = { ...it };
    else Object.keys(it).forEach(f => {
      if (f === keyField) return;
      if (typeof it[f] === "number") out[k][f] = (out[k][f] || 0) + it[f];
    });
  });
  return Object.values(out);
}

function aggregateSelected(selectedKeys) {
  if (selectedKeys.length === 1) return PD[selectedKeys[0]];
  if (selectedKeys.length === PK.length) return PD[ALL_KEY];

  const projects = selectedKeys.map(k => PD[k]);
  const agg = { name: selectedKeys.join(" + "), total: 0 };

  agg.status = {};
  projects.forEach(p => {
    Object.keys(p.status || {}).forEach(k => {
      agg.status[k] = (agg.status[k] || 0) + (p.status[k] || 0);
    });
    agg.total += p.total;
  });

  agg.stats = {};
  PRIMARY.forEach(b => {
    let count = 0, avgP_w = 0, avgR_w = 0, totRev = 0, cplSum = 0, eplSum = 0, medPP = 0;
    projects.forEach(p => {
      const s = p.stats?.[b]; if (!s) return;
      count += s.count;
      avgP_w += (s.avgP || 0) * s.count;
      avgR_w += (s.avgR || 0) * s.count;
      totRev += s.totRev || 0;
      cplSum += (s.cpl || 0) * s.count;
      eplSum += (s.epl || 0) * s.count;
      medPP += (s.medP || 0) * s.count;
    });
    agg.stats[b] = {
      count, totRev,
      avgP: count ? Math.round(avgP_w / count) : 0,
      medP: count ? Math.round(medPP / count) : 0,
      avgR: count ? +(avgR_w / count).toFixed(2) : 0,
      cpl: count ? +(cplSum / count).toFixed(2) : 0,
      epl: count ? +(eplSum / count).toFixed(2) : 0
    };
  });

  agg.perBucket = {};
  PRIMARY.forEach(b => {
    const st = {}, sg = {}, cn = {};
    let bus = 0, per = 0;
    projects.forEach(p => {
      const pb = p.perBucket?.[b]; if (!pb) return;
      (pb.topStates || []).forEach(x => { st[x.s || x.k] = (st[x.s || x.k] || 0) + x.c; });
      (pb.topCountries || []).forEach(x => { cn[x.c || x.k] = (cn[x.c || x.k] || 0) + (x.n || x.c || 0); });
      (pb.topSigns || []).forEach(x => {
        const k = Array.isArray(x) ? x[0] : x.k || x.t;
        const v = Array.isArray(x) ? x[1] : x.c || x.v;
        sg[k] = (sg[k] || 0) + v;
      });
      bus += pb.business || 0;
      per += pb.personal || 0;
    });
    if (bus + per + Object.keys(st).length + Object.keys(sg).length > 0) {
      agg.perBucket[b] = {
        topStates: Object.entries(st).map(([k,c])=>({s:k,c})).sort((a,b)=>b.c-a.c).slice(0,12),
        topCountries: Object.entries(cn).map(([k,c])=>({c:k,n:c})).sort((a,b)=>b.n-a.n).slice(0,8),
        topSigns: Object.entries(sg).map(([k,c])=>({k,c})).sort((a,b)=>b.c-a.c).slice(0,10),
        business: bus, personal: per
      };
    }
  });

  agg.targeting = {};
  PRIMARY.filter(b => b !== "Won").forEach(b => {
    const st = {}, sg = {};
    let bus = 0, per = 0, cnt = 0, qSum = 0;
    projects.forEach(p => {
      const t = p.targeting?.[b]; if (!t) return;
      (t.topStates || []).forEach(x => { st[x.k] = (st[x.k] || 0) + x.c; });
      (t.topSigns || []).forEach(x => { sg[x.k] = (sg[x.k] || 0) + x.c; });
      bus += t.business || 0;
      per += t.personal || 0;
      cnt += t.count || 0;
      qSum += (t.avgQuote || 0) * (t.count || 0);
    });
    if (cnt > 0) {
      agg.targeting[b] = {
        count: cnt,
        avgQuote: cnt ? Math.round(qSum / cnt) : 0,
        medQuote: projects[0]?.targeting?.[b]?.medQuote || 0,
        topStates: Object.entries(st).map(([k,c])=>({k,c})).sort((a,b)=>b.c-a.c).slice(0,10),
        topSigns: Object.entries(sg).map(([k,c])=>({k,c})).sort((a,b)=>b.c-a.c).slice(0,8),
        business: bus, personal: per
      };
    }
  });

  const arrs = {
    countrySales: "c", stateSales: "s", signReq: "t", signSales: "t",
    priceDist: "r", priceConv: "r", revConv: "rev", revBeh: "m",
    leadSrc: "src", monthly: "m", daily: "d", hourly: "h",
    emailType: "cat", journey: "j", traffic: "src",
    utmTerms: "k", utmSources: "k", wonDur: "r"
  };
  Object.entries(arrs).forEach(([f, key]) => {
    const all = [];
    projects.forEach(p => { if (Array.isArray(p[f])) all.push(...p[f]); });
    let m = mergeByKey(all, key);
    if (["countrySales","stateSales","signSales"].includes(f))
      m.sort((a,b)=>(b.rev||0)-(a.rev||0));
    else if (f === "hourly") m.sort((a,b)=>a.h-b.h);
    else if (!["daily","priceDist","priceConv","wonDur","revBeh","revConv","monthly"].includes(f))
      m.sort((a,b)=>(b.c||b.Won||b.total||0)-(a.c||a.Won||a.total||0));
    agg[f] = m;
  });

  const reqMap = {}; agg.signReq.forEach(s => { reqMap[s.t] = s.c; });
  const wonMap = {};
  projects.forEach(p => { (p.signSales || []).forEach(x => { wonMap[x.t] = (wonMap[x.t] || 0) + x.c; }); });
  agg.signConv = Object.keys(reqMap).filter(t => reqMap[t] >= 5).map(t => ({
    t, req: reqMap[t], won: wonMap[t] || 0,
    rate: +(100 * (wonMap[t] || 0) / reqMap[t]).toFixed(1)
  })).sort((a,b) => b.rate - a.rate);

  agg.priceRange = projects[0].priceRange;

  let dm = 0, dmed = 0, wC = 0;
  projects.forEach(p => {
    const s = p.stats?.Won?.count || 0;
    dm += (p.wonDurStats?.mean || 0) * s;
    dmed += (p.wonDurStats?.median || 0) * s;
    wC += s;
  });
  agg.wonDurStats = {
    mean: wC ? +(dm / wC).toFixed(1) : 0,
    median: wC ? +(dmed / wC).toFixed(1) : 0
  };

  return agg;
}

// ============================================================================
// TAB: OVERVIEW — full status breakdown, no more collapsed buckets
// ============================================================================
function OverviewTab({ D, isAll }) {
  const won = D.stats?.Won || {};
  const st = D.status || {};
  const totalActionable = PRIMARY.reduce((a, b) => a + (st[b] || 0), 0);

  // Pie for full status distribution
  const pieData = PRIMARY.filter(b => (st[b] || 0) > 0).map(b => ({
    name: PRIMARY_LABEL[b], value: st[b], color: BC[b]
  }));

  return (
    <>
      <SectionHeader num="1" title="Full Status Breakdown"
        desc="Every raw Status category from the CSV is shown here — not collapsed. Eight primary buckets power the analysis; minor statuses are summarised separately." />

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 12 }}>
        <KPI label="Total Leads" value={fmtN(D.total)} sub={`Across ${isAll ? PK.length : "selected"} project${isAll?"s":""}`} color={T.p}/>
        <KPI label="Won Revenue" value={fmt$(won.totRev||0)} sub={`${fmtN(won.count||0)} deals · ${fmt$(won.avgP||0)} avg`} color={T.w}/>
        <KPI label="Total Won" value={fmtN(st.Won||0)} sub={`${pct(st.Won||0, totalActionable)} of actionable`} color={T.w} trend="up"/>
        <KPI label="Total Lost" value={fmtN(st.Lost||0)} sub={`${fmt$((D.stats?.Lost?.avgP)||0)} avg quote`} color={T.l}/>
        <KPI label="Total Cold" value={fmtN(st.Cold||0)} sub="Explicit Cold status" color={T.c}/>
      </div>

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 12 }}>
        <KPI label="New Leads" value={fmtN(st.New||0)} sub="Fresh — first response targets" color={T.bl}/>
        <KPI label="In Progress" value={fmtN(st.In_Progress||0)} sub="Active nurture pipeline" color={T.p}/>
        <KPI label="Open" value={fmtN(st.Open||0)} sub="Awaiting action" color={T.a}/>
        <KPI label="Connected" value={fmtN(st.Connected||0)} sub="Reached via call/chat/email" color={T.o}/>
        <KPI label="Attempt to Connect" value={fmtN(st.Attempt_to_Connect||0)} sub="Tried — follow-up needed" color={T.or}/>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: 12 }}>
        <Card accent={T.p}>
          <CardTitle hint="Share of leads across every primary status">Status Distribution</CardTitle>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name"
                cx="50%" cy="50%" innerRadius={55} outerRadius={100} stroke="none">
                {pieData.map((e, i) => <Cell key={i} fill={e.color}/>)}
              </Pie>
              <Tooltip content={<TT/>}/>
              <Legend wrapperStyle={{ fontSize: 9.5, paddingTop: 6 }}/>
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card accent={T.w}>
          <CardTitle hint="Core metrics for every primary bucket">All Bucket Stats</CardTitle>
          <Table
            headers={["Bucket","Count","Avg Quote","Med Quote","Avg Rev","Call%","Email%"]}
            rows={PRIMARY.filter(b => (D.stats?.[b]?.count || 0) > 0).map(b => {
              const s = D.stats[b];
              return [
                <span key={b} style={{ color: BC[b], fontWeight: 600 }}>{PRIMARY_LABEL[b]}</span>,
                fmtN(s.count),
                fmt$(s.avgP||0),
                fmt$(s.medP||0),
                (s.avgR||0).toFixed(2),
                (s.cpl||0).toFixed(1)+"%",
                (s.epl||0).toFixed(1)+"%"
              ];
            })}
          />
        </Card>
      </div>

      {/* Minor buckets */}
      <SectionHeader num="2" title="Minor Status Categories"
        desc="Everything else from the CSV — Invoice Sent, Revisions/Negotiations, Opt-Out, Unqualified, etc. Kept separate for completeness." />
      <Card>
        <Table
          headers={["Status","Count","Notes"]}
          rows={[
            ["Invoice Sent", fmtN(st.Invoice_Sent||0), "Quote accepted, awaiting payment"],
            ["Revisions / Negotiations", fmtN(st.Revisions_Negotiations||0), "Active price / design negotiation"],
            ["Opt-Out", fmtN(st.Opt_Out||0), "Unsubscribed — EXCLUDE from ads"],
            ["Unqualified", fmtN(st.Unqualified||0), "Not a fit — exclude from ads"],
            ["Not Available", fmtN(st.Not_Available||0), "Contact data missing"],
            ["Duplicate", fmtN(st.Duplicate||0), "Duplicate record — exclude"],
            ["Other", fmtN(st.Other||0), "Bad timing, low budget, rush order, etc."]
          ].filter(r => parseInt(String(r[1]).replace(/,/g,"")) > 0)}
        />
      </Card>

      <SectionHeader num="3" title="Won Core Metrics"
        desc="Avg quoted price of Won deals — the benchmark for ad pricing." />
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <KPI label="Avg Won Quote" value={fmt$(won.avgP||0)} sub={`Median ${fmt$(won.medP||0)}`} color={T.w}/>
        <KPI label="Won Range" value={`${fmt$(D.priceRange?.min||0)} → ${fmt$(D.priceRange?.max||0)}`} sub={`Q25 ${fmt$(D.priceRange?.q25||0)} · Q75 ${fmt$(D.priceRange?.q75||0)}`} color={T.w}/>
        <KPI label="Avg Revisions (Won)" value={(won.avgR||0).toFixed(2)} sub="Per deal" color={T.p2}/>
        <KPI label="Close Velocity" value={`${D.wonDurStats?.median||0}d`} sub={`Avg ${D.wonDurStats?.mean||0} days`} color={T.o}/>
      </div>

      {isAll && (
        <>
          <SectionHeader num="4" title="Per-Project Leaderboard" desc="Sorted by Won revenue." />
          <Card>
            <Table
              headers={["Project","Total","Won","Lost","Cold","New","In Prog","Open","Revenue","Avg Deal"]}
              rows={PK.map(k => {
                const d = PD[k], s = d.stats?.Won || {}, sx = d.status || {};
                return [k,
                  fmtN(d.total), fmtN(sx.Won||0), fmtN(sx.Lost||0), fmtN(sx.Cold||0),
                  fmtN(sx.New||0), fmtN(sx.In_Progress||0), fmtN(sx.Open||0),
                  fmt$(s.totRev||0), fmt$(s.avgP||0)
                ];
              }).sort((a,b) => {
                const rn = s => parseFloat(String(s).replace(/[$,MK]/g,""))*(String(s).includes("M")?1e6:String(s).includes("K")?1e3:1);
                return rn(b[8]) - rn(a[8]);
              })}
            />
          </Card>
        </>
      )}
    </>
  );
}


// ============================================================================
// TAB: WON INSIGHTS
// ============================================================================
function WonTab({ D }) {
  const won = D.stats?.Won || {};
  const hData = (D.hourly || []).map(h => ({ h: HR[h.h] || String(h.h), Won: h.c, Leads: h.leads, Rate: h.rate }));
  const bestHour = [...(D.hourly || [])].filter(h => h.leads >= 10).sort((a,b) => b.rate - a.rate)[0];
  const bestDay = [...(D.daily || [])].sort((a,b) => b.c - a.c)[0];
  const wbk = D.perBucket?.Won || {};

  return (
    <>
      <SectionHeader num="5" title="Avg Quote Value for Won Leads"
        desc={`Avg quoted price of Won deals: ${fmt$(won.avgP||0)} (median ${fmt$(won.medP||0)}). This is the anchor for ad pricing.`} />
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <KPI label="Avg Quoted Price (Won)" value={fmt$(won.avgP||0)} sub={`Median ${fmt$(won.medP||0)}`} color={T.w}/>
        <KPI label="Q25 → Q75" value={`${fmt$(D.priceRange?.q25||0)} – ${fmt$(D.priceRange?.q75||0)}`} sub="Middle 50% of won deals" color={T.p2}/>
        <KPI label="Min / Max" value={`${fmt$(D.priceRange?.min||0)} / ${fmt$(D.priceRange?.max||0)}`} sub="Full range" color={T.o}/>
        <KPI label="Total Revenue" value={fmt$(won.totRev||0)} sub={`${won.count} deals`} color={T.w}/>
      </div>

      <SectionHeader num="6" title="When Leads Get Won"
        desc={bestDay && bestHour ? `Best day: ${bestDay.d} (${bestDay.rate}% win rate). Best hour: ${HR[bestHour.h]} (${bestHour.rate}% win rate).` : ""} />
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 12 }}>
        <Card accent={T.w}>
          <CardTitle hint="Won deals closing by hour, overlaid with total lead volume">Hourly Pattern</CardTitle>
          <ResponsiveContainer width="100%" height={230}>
            <ComposedChart data={hData}>
              <defs><linearGradient id="hG" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={T.w} stopOpacity={0.5}/><stop offset="100%" stopColor={T.w} stopOpacity={0}/>
              </linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke={T.bd + "33"}/>
              <XAxis dataKey="h" tick={{ fill: T.t2, fontSize: 8 }}/>
              <YAxis yAxisId="l" tick={{ fill: T.t2, fontSize: 9 }}/>
              <YAxis yAxisId="r" orientation="right" tick={{ fill: T.t2, fontSize: 9 }} unit="%"/>
              <Tooltip content={<TT/>}/>
              <Legend wrapperStyle={{ fontSize: 9 }}/>
              <Area yAxisId="l" type="monotone" dataKey="Leads" name="Total Leads" stroke={T.t2} fill={T.t2+"22"} strokeWidth={1}/>
              <Bar yAxisId="l" dataKey="Won" name="Won Deals" fill="url(#hG)" stroke={T.w} strokeWidth={1.5}/>
              <Line yAxisId="r" type="monotone" dataKey="Rate" name="Win %" stroke={T.c} strokeWidth={2} dot={false}/>
            </ComposedChart>
          </ResponsiveContainer>
        </Card>
        <Card accent={T.p}>
          <CardTitle hint="Weekday distribution">Day of Week</CardTitle>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={D.daily||[]}>
              <CartesianGrid strokeDasharray="3 3" stroke={T.bd + "33"}/>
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

      <SectionHeader num="7" title="Most Common Sign Types in Won Deals"
        desc="Products that actually close — rank by Won count and by revenue." />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Card accent={T.w}>
          <CardTitle hint="Top sign types among Won deals">Top Won Signs</CardTitle>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={(wbk.topSigns||[]).slice(0,10)} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke={T.bd + "33"}/>
              <XAxis type="number" tick={{ fill: T.t2, fontSize: 9 }}/>
              <YAxis type="category" dataKey="k" tick={{ fill: T.tx, fontSize: 9 }} width={140}/>
              <Tooltip content={<TT/>}/>
              <Bar dataKey="c" name="Won" fill={T.w} radius={[0,4,4,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card accent={T.p}>
          <CardTitle hint="Win rate per sign type (≥5 requests)">Which Signs Convert Best</CardTitle>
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

      <SectionHeader num="8" title="Revenue by Sign Type (Won)" desc="Revenue, deal count, and average deal size." />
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
            <Bar yAxisId="r" dataKey="c" name="Deals" fill={T.p} radius={[4,4,0,0]}/>
            <Line yAxisId="l" type="monotone" dataKey="avg" name="Avg Deal" stroke={T.c} strokeWidth={2} dot={{r:3}}/>
          </ComposedChart>
        </ResponsiveContainer>
      </Card>
    </>
  );
}

// ============================================================================
// TAB: LEAD TARGETING — one card per non-Won primary bucket
// ============================================================================
function TargetingTab({ D }) {
  const buckets = PRIMARY.filter(b => b !== "Won" && (D.stats?.[b]?.count || 0) > 0);

  return (
    <>
      <SectionHeader num="9" title="Per-Bucket Ad-Targeting Profiles"
        desc="Every non-Won bucket gets its own profile card: count, avg quote, top states, top sign types, business vs personal email split, and a targeting recipe." />

      {buckets.map((b, i) => {
        const t = D.targeting?.[b] || {};
        const s = D.stats?.[b] || {};
        const emailTotal = (t.business || 0) + (t.personal || 0);
        return (
          <Card key={b} accent={BC[b]} style={{ marginBottom: 14 }}>
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              marginBottom: 14, paddingBottom: 10, borderBottom: `1px solid ${T.bd}44`
            }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{
                    width: 10, height: 10, borderRadius: "50%",
                    background: BC[b], display: "inline-block",
                    boxShadow: `0 0 10px ${BC[b]}aa`
                  }}/>
                  <h3 style={{
                    margin: 0, fontFamily: "'Sora',sans-serif", fontSize: 15,
                    color: T.tx, letterSpacing: -0.3
                  }}>{PRIMARY_LABEL[b]}</h3>
                  <Badge tone="neutral">{fmtN(t.count || s.count || 0)} leads</Badge>
                </div>
                <div style={{ fontSize: 10.5, color: T.t2, marginTop: 4 }}>
                  Avg quote {fmt$(s.avgP || 0)} · Median {fmt$(s.medP || 0)} · Avg revisions {(s.avgR || 0).toFixed(2)} · Email engaged {(s.epl || 0).toFixed(1)}%
                </div>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
              <div>
                <CardTitle hint="Where these leads live">Top States</CardTitle>
                {(t.topStates || []).length > 0 ? (
                  <ResponsiveContainer width="100%" height={160}>
                    <BarChart data={(t.topStates || []).slice(0, 8)} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke={T.bd+"33"}/>
                      <XAxis type="number" tick={{ fill: T.t2, fontSize: 8 }}/>
                      <YAxis type="category" dataKey="k" tick={{ fill: T.tx, fontSize: 8 }} width={90}/>
                      <Tooltip content={<TT/>}/>
                      <Bar dataKey="c" fill={BC[b]} radius={[0,3,3,0]}/>
                    </BarChart>
                  </ResponsiveContainer>
                ) : <div style={{ fontSize: 10, color: T.t2, padding: "30px 0", textAlign: "center" }}>No state data</div>}
              </div>

              <div>
                <CardTitle hint="Product preferences">Top Sign Types</CardTitle>
                {(t.topSigns || []).length > 0 ? (
                  <ResponsiveContainer width="100%" height={160}>
                    <BarChart data={(t.topSigns || []).slice(0, 7)} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke={T.bd+"33"}/>
                      <XAxis type="number" tick={{ fill: T.t2, fontSize: 8 }}/>
                      <YAxis type="category" dataKey="k" tick={{ fill: T.tx, fontSize: 8 }} width={100}/>
                      <Tooltip content={<TT/>}/>
                      <Bar dataKey="c" fill={BC[b]} radius={[0,3,3,0]}/>
                    </BarChart>
                  </ResponsiveContainer>
                ) : <div style={{ fontSize: 10, color: T.t2, padding: "30px 0", textAlign: "center" }}>No sign-type data</div>}
              </div>

              <div>
                <CardTitle hint="B2B vs B2C inbox split">Email Type</CardTitle>
                {emailTotal > 0 ? (
                  <ResponsiveContainer width="100%" height={160}>
                    <PieChart>
                      <Pie data={[
                        { name: "Business", value: t.business || 0, color: T.p },
                        { name: "Personal", value: t.personal || 0, color: T.o }
                      ]} dataKey="value" nameKey="name" cx="50%" cy="50%"
                        innerRadius={35} outerRadius={65}
                        label={(e) => `${e.name}: ${e.value}`} stroke="none">
                        <Cell fill={T.p}/><Cell fill={T.o}/>
                      </Pie>
                      <Tooltip content={<TT/>}/>
                    </PieChart>
                  </ResponsiveContainer>
                ) : <div style={{ fontSize: 10, color: T.t2, padding: "30px 0", textAlign: "center" }}>No email data</div>}
              </div>
            </div>

            <div style={{
              marginTop: 12, padding: 12,
              background: `${BC[b]}0c`, border: `1px solid ${BC[b]}33`, borderRadius: 8,
              fontSize: 10.5, color: T.tx, lineHeight: 1.7
            }}>
              <b style={{ color: BC[b] }}>Ad-targeting recipe for {PRIMARY_LABEL[b]}:</b>{" "}
              {b === "Lost"        && <>High-intent but rejected. Geo-target top {((t.topStates||[]).slice(0,3)).map(x => x.k).join(", ")}; lead with {(t.topSigns?.[0]?.k) || "top sign"} creative; anchor price below {fmt$(Math.round((s.avgP||1500)*0.8))} to remove sticker shock. Offer "free redesigns" (Lost avg revisions = {(s.avgR||0).toFixed(2)}, Won = {(D.stats?.Won?.avgR||0).toFixed(2)}).</>}
              {b === "Cold"        && <>Explicit Cold status — classic re-engagement. Upload to Meta/Google custom audiences. Creative hook: "Still thinking about your sign?" with "starting at {fmt$(Math.round((s.medP||1500)*0.6))}" anchor.</>}
              {b === "New"         && <>Freshest pool — these leads haven't been nurtured yet. PRIORITY: immediate first-touch in first 24 hours. Use ads to reinforce brand during consideration window. Lead with {(t.topSigns?.[0]?.k) || "top sign"}.</>}
              {b === "In_Progress" && <>Largest bucket — active nurture. Retarget with product-specific ads for {(t.topSigns?.[0]?.k) || "top sign"} + social proof. Don't pitch price; pitch confidence.</>}
              {b === "Open"        && <>Awaiting action on our side. Audit this bucket first — if sales team is the blocker, ads are wasted spend. If leads are stalled, retarget with "limited-time design consultation" CTA.</>}
              {b === "Connected"   && <>Already reached — highest intent warm pool. Retarget with social-proof + urgency creative. Business-email split: {t.business || 0}B / {t.personal || 0}P.</>}
              {b === "Attempt_to_Connect" && <>Tried but didn't reach. Multi-channel: add to SMS + email nurture + Meta retargeting simultaneously. Goal: one more touchpoint from a different channel.</>}
            </div>
          </Card>
        );
      })}
    </>
  );
}


// ============================================================================
// TAB: PRICE & CONVERSION — shows price/rev impact across ALL primary buckets
// ============================================================================
function PriceTab({ D }) {
  return (
    <>
      <SectionHeader num="10" title="Price Distribution Across All Buckets"
        desc="Where each status bucket sits on the price curve. Reveals the exact bands where leads stall vs convert." />
      <Card>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={D.priceDist || []}>
            <CartesianGrid strokeDasharray="3 3" stroke={T.bd+"33"}/>
            <XAxis dataKey="r" tick={{ fill: T.t2, fontSize: 10 }}/>
            <YAxis tick={{ fill: T.t2, fontSize: 9 }}/>
            <Tooltip content={<TT/>}/>
            <Legend wrapperStyle={{ fontSize: 9 }}/>
            {PRIMARY.map(b => (
              <Bar key={b} dataKey={b} name={PRIMARY_LABEL[b]} fill={BC[b]} radius={[2,2,0,0]}/>
            ))}
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <SectionHeader num="11" title="Price Band → Win Rate"
        desc="Win rate by price band — shows where the money actually converts vs where it stalls." />
      <Card>
        <ResponsiveContainer width="100%" height={260}>
          <ComposedChart data={D.priceConv || []}>
            <CartesianGrid strokeDasharray="3 3" stroke={T.bd+"33"}/>
            <XAxis dataKey="r" tick={{ fill: T.t2, fontSize: 10 }}/>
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

      <SectionHeader num="12" title="Revisions → Conversion"
        desc="Revision count is the strongest predictor. 0 revs ≈ 10% win; 3+ revs jump to 30-40%." />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Card>
          <CardTitle hint="Win rate by revision count">Revisions → Win Rate</CardTitle>
          <ResponsiveContainer width="100%" height={220}>
            <ComposedChart data={D.revConv || []}>
              <CartesianGrid strokeDasharray="3 3" stroke={T.bd+"33"}/>
              <XAxis dataKey="rev" tick={{ fill: T.t2, fontSize: 9 }}/>
              <YAxis yAxisId="l" tick={{ fill: T.t2, fontSize: 9 }}/>
              <YAxis yAxisId="r" orientation="right" tick={{ fill: T.t2, fontSize: 9 }} unit="%"/>
              <Tooltip content={<TT/>}/>
              <Legend wrapperStyle={{ fontSize: 9 }}/>
              <Bar yAxisId="l" dataKey="total" name="Leads" fill={T.t2} opacity={0.3}/>
              <Bar yAxisId="l" dataKey="won" name="Won" fill={T.w}/>
              <Line yAxisId="r" type="monotone" dataKey="rate" name="Win %" stroke={T.c} strokeWidth={2}/>
            </ComposedChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <CardTitle hint="Revision distribution across every bucket">Revision Behavior by Bucket</CardTitle>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={D.revBeh || []}>
              <CartesianGrid strokeDasharray="3 3" stroke={T.bd+"33"}/>
              <XAxis dataKey="m" tick={{ fill: T.t2, fontSize: 9 }}/>
              <YAxis tick={{ fill: T.t2, fontSize: 9 }}/>
              <Tooltip content={<TT/>}/>
              <Legend wrapperStyle={{ fontSize: 9 }}/>
              {PRIMARY.map(b => (
                <Bar key={b} dataKey={b} stackId="a" name={PRIMARY_LABEL[b]} fill={BC[b]}/>
              ))}
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </>
  );
}

// ============================================================================
// TAB: REVENUE & TIME SERIES
// ============================================================================
function RevenueTab({ D }) {
  return (
    <>
      <SectionHeader num="13" title="Monthly Revenue & Deal Flow" />
      <Card accent={T.w}>
        <ResponsiveContainer width="100%" height={280}>
          <ComposedChart data={D.monthly || []}>
            <defs><linearGradient id="revG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={T.w} stopOpacity={0.4}/><stop offset="95%" stopColor={T.w} stopOpacity={0}/>
            </linearGradient></defs>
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
          <CardTitle hint="Daily revenue & win rate">Daily Performance</CardTitle>
          <ResponsiveContainer width="100%" height={230}>
            <ComposedChart data={D.daily || []}>
              <CartesianGrid strokeDasharray="3 3" stroke={T.bd + "33"}/>
              <XAxis dataKey="d" tick={{ fill: T.t2, fontSize: 10 }}/>
              <YAxis yAxisId="l" tick={{ fill: T.t2, fontSize: 9 }} tickFormatter={v => fmt$(v)}/>
              <YAxis yAxisId="r" orientation="right" tick={{ fill: T.t2, fontSize: 9 }} unit="%"/>
              <Tooltip content={<TT/>}/>
              <Legend wrapperStyle={{ fontSize: 9 }}/>
              <Bar yAxisId="l" dataKey="rev" name="Revenue" fill={T.p} radius={[4,4,0,0]}/>
              <Line yAxisId="r" type="monotone" dataKey="rate" name="Win %" stroke={T.c} strokeWidth={2}/>
            </ComposedChart>
          </ResponsiveContainer>
        </Card>

        <Card accent={T.o}>
          <CardTitle hint="Close-time distribution of Won deals">Deal Velocity</CardTitle>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={D.wonDur || []}>
              <CartesianGrid strokeDasharray="3 3" stroke={T.bd + "33"}/>
              <XAxis dataKey="r" tick={{ fill: T.t2, fontSize: 10 }}/>
              <YAxis tick={{ fill: T.t2, fontSize: 9 }}/>
              <Tooltip content={<TT/>}/>
              <Bar dataKey="c" name="Won Deals" fill={T.o} radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </>
  );
}

// ============================================================================
// TAB: GEOGRAPHY
// ============================================================================
function GeoTab({ D }) {
  return (
    <>
      <SectionHeader num="14" title="Revenue by Country (Won)" />
      <Card accent={T.w}>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={(D.countrySales || []).slice(0, 10)} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke={T.bd + "33"}/>
            <XAxis type="number" tick={{ fill: T.t2, fontSize: 9 }} tickFormatter={v=>fmt$(v)}/>
            <YAxis type="category" dataKey="c" tick={{ fill: T.tx, fontSize: 10 }} width={110}/>
            <Tooltip content={<TT/>}/>
            <Legend wrapperStyle={{ fontSize: 9 }}/>
            <Bar dataKey="rev" name="Revenue" fill={T.w} radius={[0,4,4,0]}/>
            <Bar dataKey="n" name="Deals" fill={T.p} opacity={0.7} radius={[0,4,4,0]}/>
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <SectionHeader num="15" title="Revenue by State (Won)"
        desc="State-level revenue for regional ad spend planning." />
      <Card accent={T.p}>
        <ResponsiveContainer width="100%" height={420}>
          <BarChart data={(D.stateSales || []).slice(0, 18)} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke={T.bd + "33"}/>
            <XAxis type="number" tick={{ fill: T.t2, fontSize: 9 }} tickFormatter={v=>fmt$(v)}/>
            <YAxis type="category" dataKey="s" tick={{ fill: T.tx, fontSize: 9 }} width={130}/>
            <Tooltip content={<TT/>}/>
            <Legend wrapperStyle={{ fontSize: 9 }}/>
            <Bar dataKey="rev" name="Revenue" fill={T.p2} radius={[0,4,4,0]}/>
            <Bar dataKey="c" name="Deals" fill={T.o} opacity={0.7} radius={[0,4,4,0]}/>
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <SectionHeader num="16" title="Cross-Bucket State Overlap"
        desc="States where multiple buckets are hot. Ad value = 2×Won + Lost + Cold + 0.5×(New + InProgress)." />
      <Card>
        <Table
          headers={["State","Won$","Won#","Lost","Cold","New","InProg","Ad Value"]}
          rows={(() => {
            const wmap = {}, lmap = {}, cmap = {}, nmap = {}, ipmap = {};
            (D.stateSales || []).forEach(s => { wmap[s.s] = { rev: s.rev, c: s.c }; });
            const pb = D.perBucket || {};
            (pb.Lost?.topStates || []).forEach(s => { lmap[s.s || s.k] = s.c; });
            (pb.Cold?.topStates || []).forEach(s => { cmap[s.s || s.k] = s.c; });
            (pb.New?.topStates || []).forEach(s => { nmap[s.s || s.k] = s.c; });
            (pb.In_Progress?.topStates || []).forEach(s => { ipmap[s.s || s.k] = s.c; });
            const all = new Set([...Object.keys(wmap),...Object.keys(lmap),...Object.keys(cmap),...Object.keys(nmap),...Object.keys(ipmap)]);
            const rows = [...all].filter(s => s !== "Unknown" && s).map(s => ({
              s, rev: wmap[s]?.rev || 0, won: wmap[s]?.c || 0,
              lost: lmap[s] || 0, cold: cmap[s] || 0, new_: nmap[s] || 0, ip: ipmap[s] || 0
            })).map(r => ({ ...r, value: r.won * 2 + r.lost + r.cold + 0.5 * (r.new_ + r.ip) }))
               .sort((a, b) => b.value - a.value).slice(0, 15);
            return rows.map(r => [
              r.s, fmt$(r.rev), fmtN(r.won), fmtN(r.lost), fmtN(r.cold),
              fmtN(r.new_), fmtN(r.ip),
              <Badge key="v" tone={r.value > 400 ? "success" : r.value > 150 ? "warning" : "neutral"}>
                {r.value > 400 ? "High" : r.value > 150 ? "Medium" : "Low"}
              </Badge>
            ]);
          })()}
        />
      </Card>
    </>
  );
}

// ============================================================================
// TAB: SOURCES & UTM
// ============================================================================
function SourcesTab({ D }) {
  return (
    <>
      <SectionHeader num="17" title="Lead Source & Traffic by Bucket" />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Card accent={T.p}>
          <CardTitle hint="Source split across every primary bucket">Lead Source</CardTitle>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={D.leadSrc || []}>
              <CartesianGrid strokeDasharray="3 3" stroke={T.bd + "33"}/>
              <XAxis dataKey="src" tick={{ fill: T.t2, fontSize: 9 }}/>
              <YAxis tick={{ fill: T.t2, fontSize: 9 }}/>
              <Tooltip content={<TT/>}/>
              <Legend wrapperStyle={{ fontSize: 9 }}/>
              {PRIMARY.map(b => (
                <Bar key={b} dataKey={b} stackId="a" fill={BC[b]}/>
              ))}
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card accent={T.o}>
          <CardTitle hint="Traffic channel (PPC vs Organic vs Social)">Traffic Sources</CardTitle>
          <Table
            headers={["Source","Won","Lost","Cold","New","InProg","Win%"]}
            rows={(D.traffic || []).map(t => {
              const tot = PRIMARY.reduce((a,b) => a + (t[b]||0), 0);
              return [t.src, fmtN(t.Won||0), fmtN(t.Lost||0), fmtN(t.Cold||0),
                      fmtN(t.New||0), fmtN(t.In_Progress||0), pct(t.Won||0, tot)];
            })}
          />
        </Card>
      </div>

      <SectionHeader num="18" title="Top UTM Keywords (Won)"
        desc="Keywords that actually converted to Won deals." />
      <Card accent={T.w}>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={(D.utmTerms || []).slice(0, 12)} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke={T.bd + "33"}/>
            <XAxis type="number" tick={{ fill: T.t2, fontSize: 9 }}/>
            <YAxis type="category" dataKey="k" tick={{ fill: T.tx, fontSize: 9 }} width={180}/>
            <Tooltip content={<TT/>}/>
            <Bar dataKey="c" name="Won" fill={T.w} radius={[0,4,4,0]}/>
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <SectionHeader num="19" title="UTM Sources Overview" />
      <Card>
        <Table headers={["UTM Source","Leads"]}
          rows={(D.utmSources || []).slice(0, 12).map(u => [u.k, fmtN(u.c)])}/>
      </Card>

      <SectionHeader num="20" title="Journey Stage by Bucket" />
      <Card accent={T.p2}>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={D.journey || []}>
            <CartesianGrid strokeDasharray="3 3" stroke={T.bd + "33"}/>
            <XAxis dataKey="j" tick={{ fill: T.t2, fontSize: 9 }}/>
            <YAxis tick={{ fill: T.t2, fontSize: 9 }}/>
            <Tooltip content={<TT/>}/>
            <Legend wrapperStyle={{ fontSize: 9 }}/>
            {PRIMARY.map(b => (
              <Bar key={b} dataKey={b} stackId="a" fill={BC[b]}/>
            ))}
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <SectionHeader num="21" title="Email Type — Business vs Personal" />
      <Card>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={(D.emailType || []).map(e => ({
            cat: PRIMARY_LABEL[e.cat] || e.cat, Business: e.B, Personal: e.P
          }))}>
            <CartesianGrid strokeDasharray="3 3" stroke={T.bd + "33"}/>
            <XAxis dataKey="cat" tick={{ fill: T.t2, fontSize: 9 }} angle={-15} textAnchor="end" height={50}/>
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

// ============================================================================
// TAB: EXPORTS & INSIGHTS
// ============================================================================
function InsightsTab({ D, isAll }) {
  const won = D.stats?.Won || {};
  const lost = D.stats?.Lost || {};
  const cold = D.stats?.Cold || {};
  const st = D.status || {};

  return (
    <>
      <SectionHeader num="22" title="Executive Summary"
        desc={isAll ? "Portfolio-wide takeaways" : "For the selected project(s)"} />

      <div style={{
        padding: 20, background: `linear-gradient(135deg, ${T.p}14, ${T.o}14)`,
        border: `1px solid ${T.p}33`, borderRadius: 12, marginBottom: 14
      }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
          <div>
            <div style={{ fontSize: 10, color: T.t2, fontFamily: "'JetBrains Mono', monospace", letterSpacing: 1, textTransform: "uppercase" }}>Avg Won Quote</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: T.w, fontFamily: "'Sora', sans-serif", marginTop: 4 }}>{fmt$(won.avgP||0)}</div>
            <div style={{ fontSize: 10.5, color: T.t2, marginTop: 4 }}>Ad pricing benchmark.</div>
          </div>
          <div>
            <div style={{ fontSize: 10, color: T.t2, fontFamily: "'JetBrains Mono', monospace", letterSpacing: 1, textTransform: "uppercase" }}>Best Sign Type</div>
            <div style={{ fontSize: 20, fontWeight: 800, color: T.tx, fontFamily: "'Sora', sans-serif", marginTop: 4 }}>{(D.perBucket?.Won?.topSigns||[])[0]?.k || "—"}</div>
            <div style={{ fontSize: 10.5, color: T.t2, marginTop: 4 }}>{(D.perBucket?.Won?.topSigns||[])[0]?.c || 0} won deals.</div>
          </div>
          <div>
            <div style={{ fontSize: 10, color: T.t2, fontFamily: "'JetBrains Mono', monospace", letterSpacing: 1, textTransform: "uppercase" }}>Peak Win Day</div>
            <div style={{ fontSize: 20, fontWeight: 800, color: T.tx, fontFamily: "'Sora', sans-serif", marginTop: 4 }}>
              {[...(D.daily||[])].sort((a,b) => b.c - a.c)[0]?.d || "—"}
            </div>
            <div style={{ fontSize: 10.5, color: T.t2, marginTop: 4 }}>Most deals close here.</div>
          </div>
          <div>
            <div style={{ fontSize: 10, color: T.t2, fontFamily: "'JetBrains Mono', monospace", letterSpacing: 1, textTransform: "uppercase" }}>Retargetable Pool</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: T.c, fontFamily: "'Sora', sans-serif", marginTop: 4 }}>{fmtN((st.Cold||0)+(st.Lost||0)+(st.New||0)+(st.In_Progress||0)+(st.Open||0))}</div>
            <div style={{ fontSize: 10.5, color: T.t2, marginTop: 4 }}>Cold+Lost+New+InProg+Open.</div>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
        <Card accent={T.w}>
          <CardTitle>🎯 What Wins</CardTitle>
          <div style={{ fontSize: 10.5, lineHeight: 1.8, color: T.tx }}>
            <p><b style={{ color: T.w }}>Revisions = #1 signal.</b> 3+ revs → 30-40% win rate vs 10% for zero.</p>
            <p><b style={{ color: T.w }}>Sweet-spot: $1K-$2K.</b> Where Won peaks highest.</p>
            <p><b style={{ color: T.w }}>Email engagement predicts {(won.epl||0).toFixed(1)}% Won vs {(cold.epl||0).toFixed(1)}% Cold.</b></p>
          </div>
        </Card>
        <Card accent={T.l}>
          <CardTitle>💸 Why Leads Are Lost</CardTitle>
          <div style={{ fontSize: 10.5, lineHeight: 1.8, color: T.tx }}>
            <p><b style={{ color: T.l }}>Price objection.</b> Lost avg {fmt$(lost.avgP||0)} is ~{Math.round(((lost.avgP||1)-(won.avgP||1))/(won.avgP||1)*100)}% higher than Won.</p>
            <p><b style={{ color: T.l }}>High-ticket stall above $3K.</b></p>
            <p><b style={{ color: T.l }}>Revision gap:</b> Lost {(lost.avgR||0).toFixed(2)} vs Won {(won.avgR||0).toFixed(2)}.</p>
          </div>
        </Card>
        <Card accent={T.c}>
          <CardTitle>❄️ Why Leads Go Cold</CardTitle>
          <div style={{ fontSize: 10.5, lineHeight: 1.8, color: T.tx }}>
            <p><b style={{ color: T.c }}>Dropped after first touch.</b> Cold avg {(cold.avgR||0).toFixed(2)} revisions.</p>
            <p><b style={{ color: T.c }}>Low engagement: {(cold.epl||0).toFixed(1)}% email vs Won {(won.epl||0).toFixed(1)}%.</b></p>
            <p><b style={{ color: T.c }}>{fmtN(st.Cold||0)} explicit Cold + {fmtN(st.In_Progress||0)} stale In-Progress.</b></p>
          </div>
        </Card>
      </div>

      <SectionHeader num="23" title="CSV Exports Generated"
        desc="One CSV per raw-status bucket, per project — plus combined exports. All files include Name, Email, Phone, plus full context." />

      <Card>
        <div style={{ marginBottom: 10, fontSize: 11, color: T.t2, lineHeight: 1.7 }}>
          Naming: <code style={{ color: T.o, background: T.cd2, padding: "1px 4px", borderRadius: 3 }}>&lt;Project&gt;__&lt;Status&gt;.csv</code> per project;{" "}
          <code style={{ color: T.o, background: T.cd2, padding: "1px 4px", borderRadius: 3 }}>ALL_PROJECTS__&lt;Status&gt;.csv</code> cross-project;{" "}
          <code style={{ color: T.o, background: T.cd2, padding: "1px 4px", borderRadius: 3 }}>*__ALL_ACTIONABLE.csv</code> excludes Opt-Out/Duplicate/Unqualified;{" "}
          <code style={{ color: T.o, background: T.cd2, padding: "1px 4px", borderRadius: 3 }}>*__ALL_ROWS.csv</code> = every row.
        </div>
        <Table
          maxH={360}
          headers={["Project","Won","Lost","Cold","New","InProg","Open","Connected","Att.Conn","Other*"]}
          rows={[
            ...PK.map(k => {
              const d = PD[k], s = d.status || {};
              const other = (s.Invoice_Sent||0)+(s.Revisions_Negotiations||0)+(s.Opt_Out||0)
                         +(s.Unqualified||0)+(s.Not_Available||0)+(s.Duplicate||0)+(s.Other||0);
              return [k, fmtN(s.Won||0), fmtN(s.Lost||0), fmtN(s.Cold||0),
                      fmtN(s.New||0), fmtN(s.In_Progress||0), fmtN(s.Open||0),
                      fmtN(s.Connected||0), fmtN(s.Attempt_to_Connect||0), fmtN(other)];
            }),
            (() => {
              const s = PD[ALL_KEY].status;
              const other = (s.Invoice_Sent||0)+(s.Revisions_Negotiations||0)+(s.Opt_Out||0)
                         +(s.Unqualified||0)+(s.Not_Available||0)+(s.Duplicate||0)+(s.Other||0);
              return [<b key="all" style={{color:T.tx}}>ALL PROJECTS</b>,
                <b key="w" style={{color:T.w}}>{fmtN(s.Won)}</b>,
                <b key="l" style={{color:T.l}}>{fmtN(s.Lost)}</b>,
                <b key="c" style={{color:T.c}}>{fmtN(s.Cold)}</b>,
                <b key="n" style={{color:T.bl}}>{fmtN(s.New)}</b>,
                <b key="i" style={{color:T.p}}>{fmtN(s.In_Progress)}</b>,
                <b key="o" style={{color:T.a}}>{fmtN(s.Open)}</b>,
                <b key="x" style={{color:T.o}}>{fmtN(s.Connected)}</b>,
                <b key="a" style={{color:T.or}}>{fmtN(s.Attempt_to_Connect)}</b>,
                <b key="t" style={{color:T.t2}}>{fmtN(other)}</b>
              ];
            })()
          ]}
        />
        <div style={{ fontSize: 10, color: T.t2, marginTop: 8 }}>
          *Other = Invoice_Sent + Revisions_Negotiations + Opt_Out + Unqualified + Not_Available + Duplicate + Other (each exported as its own CSV when non-empty).
        </div>
      </Card>

      <SectionHeader num="★" title="Top Actions for the Next Ad Sprint" />
      <div style={{
        padding: 18, background: `linear-gradient(135deg, ${T.p}0E, ${T.w}0E)`,
        borderRadius: 12, border: `1px solid ${T.p}44`
      }}>
        <ol style={{ margin: 0, paddingLeft: 20, fontSize: 11.5, lineHeight: 2, color: T.tx }}>
          <li><b style={{ color: T.w }}>Retarget {fmtN((st.Cold||0)+(st.Lost||0))} Cold+Lost leads</b> — upload ALL_PROJECTS__Cold.csv and ALL_PROJECTS__Lost.csv to Meta & Google custom audiences.</li>
          <li><b style={{ color: T.w }}>Activate {fmtN(st.New||0)} New leads</b> with immediate ad exposure in their first 48h — this is a priority pool that hasn't been touched yet.</li>
          <li><b style={{ color: T.w }}>Nurture {fmtN(st.In_Progress||0)} In-Progress leads</b> — biggest bucket; retarget with product-specific creative for {(D.perBucket?.Won?.topSigns||[])[0]?.k || "top sign"}.</li>
          <li><b style={{ color: T.w }}>Anchor ads at {fmt$(won.avgP||0)}</b> — proven Won avg — with "starting from {fmt$(Math.round((won.avgP||1500)*0.5))}" variants to break price objections.</li>
          <li><b style={{ color: T.w }}>Scale PPC keywords:</b> {(D.utmTerms||[]).slice(0,3).map(u => u.k).join(" · ") || "—"}.</li>
          <li><b style={{ color: T.w }}>Regional push:</b> {(D.stateSales||[]).slice(0,3).map(s => s.s).filter(s => s !== "Unknown").join(" · ") || "top 3 states"}.</li>
          <li><b style={{ color: T.w }}>Reconnect with {fmtN(st.Attempt_to_Connect||0)} Attempt-to-Connect leads</b> via multi-channel (SMS + retarget ads simultaneously).</li>
        </ol>
      </div>
    </>
  );
}


// ============================================================================
// MAIN APP
// ============================================================================

const TABS = [
  { id: "overview",  label: "Overview",           Comp: OverviewTab  },
  { id: "won",       label: "Won Insights",       Comp: WonTab       },
  { id: "target",    label: "Bucket Targeting",   Comp: TargetingTab },
  { id: "price",     label: "Price & Revisions",  Comp: PriceTab     },
  { id: "revenue",   label: "Revenue & Time",     Comp: RevenueTab   },
  { id: "geo",       label: "Geography",          Comp: GeoTab       },
  { id: "sources",   label: "Sources & UTM",      Comp: SourcesTab   },
  { id: "insights",  label: "Exports & Insights", Comp: InsightsTab  }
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
  const st = D.status || {};

  return (
    <div style={{
      background: T.bg, minHeight: "100vh", color: T.tx,
      fontFamily: "'Inter', -apple-system, sans-serif",
      backgroundImage: `radial-gradient(circle at 20% 10%, ${T.p}11, transparent 40%), radial-gradient(circle at 80% 80%, ${T.grad2}0d, transparent 40%)`
    }}>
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
              <Badge tone="neutral">v3.0 · full-status build</Badge>
            </h1>
            <div style={{ fontSize: 10.5, color: T.t2, marginTop: 3, letterSpacing: 0.2 }}>
              {fmtN(D.total)} leads ·
              {" "}<span style={{ color: T.w }}>{fmtN(st.Won||0)} Won</span> ·
              {" "}<span style={{ color: T.l }}>{fmtN(st.Lost||0)} Lost</span> ·
              {" "}<span style={{ color: T.c }}>{fmtN(st.Cold||0)} Cold</span> ·
              {" "}<span style={{ color: T.bl }}>{fmtN(st.New||0)} New</span> ·
              {" "}<span style={{ color: T.p }}>{fmtN(st.In_Progress||0)} InProg</span> ·
              {" "}<span style={{ color: T.a }}>{fmtN(st.Open||0)} Open</span>
            </div>
          </div>

          {/* Project Pills */}
          <div style={{ display: "flex", gap: 5, flexWrap: "wrap", alignItems: "center" }}>
            <button onClick={selectAll} style={{
              fontSize: 9.5, padding: "5px 10px", borderRadius: 6,
              background: isAll ? `${T.p}33` : "transparent",
              border: `1px solid ${isAll ? T.p : T.bd + "66"}`,
              color: isAll ? T.tx : T.t2, cursor: "pointer",
              fontWeight: 600, fontFamily: "'JetBrains Mono', monospace",
              letterSpacing: 0.5, textTransform: "uppercase"
            }}>ALL</button>
            {PK.map(k => {
              const active = sel.has(k);
              return (
                <button key={k} onClick={() => toggle(k)} style={{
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
            <button key={t.id} onClick={() => setTab(i)} style={{
              fontSize: 11, padding: "10px 14px", borderRadius: "6px 6px 0 0",
              background: tab === i ? T.bg : "transparent", border: "none",
              borderBottom: tab === i ? `2px solid ${T.p}` : "2px solid transparent",
              color: tab === i ? T.tx : T.t2, cursor: "pointer",
              fontWeight: tab === i ? 700 : 500, fontFamily: "'Sora', sans-serif",
              whiteSpace: "nowrap", transition: "all 0.15s"
            }}>{t.label}</button>
          ))}
        </div>
      </div>

      <div style={{ padding: "20px 24px 60px", maxWidth: 1400, margin: "0 auto" }}>
        <ActiveTab D={D} isAll={isAll} />
      </div>

      <div style={{
        borderTop: `1px solid ${T.bd}33`, padding: "14px 24px",
        background: T.cd, fontSize: 10, color: T.t2, textAlign: "center"
      }}>
        <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>
          Built from final_dataset.csv · Raw Status buckets preserved · Data as of Apr 2026
        </span>
      </div>
    </div>
  );
}
