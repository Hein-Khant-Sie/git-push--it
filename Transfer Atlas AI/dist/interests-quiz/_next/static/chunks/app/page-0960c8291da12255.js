(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[974],{51101:(e,t,r)=>{"use strict";let a,l,i,s,n,o,d,c,h,m,x,f,p,u,g,y,v,w,j;r.r(t),r.d(t,{default:()=>e9});var b=r(42227),k=r(84089),C=r(95383),$=r(72746),L=r(56179),M=r(22756),N=r(52225),S=r(76947),Z=r(56153),z=r(8432),B=r(32886),F=r(33455),W=r(42251),E=r(97867),T=r(59172),P=r(17219),O=r(13645),Y=r(72624);let A=(...e)=>e.flat().filter(Boolean).join(" "),q=2.8,I=2.2,H=.3,R=.9,_=1.2,X=1.5,G=[.22,.44,.54,.67,.79,.91],U={delay:3.2,duration:1.2},V=4.1,D=.09,Q=[0,126,197,298,388,489,600],K=[.22,1,.36,1],J={duration:.75,headline:[.28,.35],description:.46,cta:.54,artworkStart:.56,artworkStagger:.02,figure:.8,sun:{delay:.5,duration:1.3,from:-260},detailStart:.2+.68,detailStagger:.06},ee={stiffness:170,damping:26,mass:.6},et={width:1424,height:457},er={groundBack:{x:0,y:0,w:1424},waves:{x:0,y:0,w:1424},ground:{x:0,y:0,w:1424},yellowCircle:{x:1206,y:96,w:104},star:{x:1144,y:56,w:66},rightPlant:{x:1276,y:-4,w:150},leftPlants:{x:180,y:156,w:300},centerLeaves:{x:728,y:250,w:160},bird:{x:866,y:50,w:190},birdTrail:{x:982,y:110,w:206},rightPlants:{x:1e3,y:146,w:300,flip:!0},girl:{x:520,y:34,w:260},grass:{x:430,y:310,w:1710},pinkFlowerStone:{x:653,y:318,w:142},whiteFlowersStone:{x:766,y:316,w:164},whiteFlowersRight:{x:1078,y:258,w:150},pinkFlowerRight:{x:1186,y:302,w:132},meadowFlowers:{x:-240,y:0,w:1904},sun:{x:-24,y:160,w:248},eyeCard:{x:12,y:304,w:184,rotate:-11},whiteFlowers:{x:260,y:252,w:164},smallFlowers:{x:210,y:396,w:190},pinkFlower:{x:402,y:306,w:142}},ea=(0,L.createContext)(null),el=()=>{let e=(0,L.useContext)(ea);if(!e)throw Error("Brusha parts must render inside <Brusha>");return e},ei=()=>{let{REDUCED:e}=el(),t=(0,M.I)();return e??t},es="rest",en="still",eo=(e,t)=>({variants:{run:{transform:e,transition:t},[es]:{transform:e[0],transition:{duration:0}},[en]:{transform:e[0].replace(/-?\d+(\.\d+)?(?=px|deg)/g,"0"),transition:{duration:0}}}}),ed=(e,t,r)=>eo([e,t,e],{...r,duration:(r.duration??0)*2,repeat:1/0,ease:["easeInOut","easeInOut"]}),ec=(e,t)=>({transformBox:"fill-box",transformOrigin:`${+(100*e).toFixed(2)}% ${+(100*t).toFixed(2)}%`}),eh=[.22,1,.36,1],em={duration:.45,ease:eh},ex={rotate:[0,6,-5,2,0],transition:{duration:1.1,ease:"easeInOut"}},ef={originX:.5,originY:1},ep={scale:1.1,transition:{duration:.35,ease:eh}},eu={scale:1.12,transition:{duration:.4,ease:eh}},eg=eo(["rotate(0deg)","rotate(360deg)"],{duration:60,repeat:1/0,ease:"linear"}),ey={scaleY:[1,.06,1,1,.06,1],transition:{duration:.75,times:[0,.14,.32,.6,.74,1],ease:"easeInOut"}},ev={scale:1.2,transition:{duration:.35,ease:eh}},ew=(e,t)=>{let r=e=>`rotate(${e}deg)`;return ed(r(t%2?e:-e),r(t%2?-e:e),{duration:1+t%5*.35,delay:t%4*.25})},ej=ed("translateY(-4px)","translateY(4px)",{duration:2.6}),eb=ed("translateY(-5px)","translateY(5px)",{duration:2.6}),ek=ed("rotate(26deg)","rotate(-18deg)",{duration:1.4}),eC=ec(.09,.9),e$=ed("rotate(-3deg)","rotate(3deg)",{duration:.9}),eL=ec(0,.12),eM=ec(.5,1),eN={y:[0,-12,3,-5,0],transition:{duration:1.3,ease:"easeInOut"}},{LumoraGroundShapes:eS,BLUE_HILLS:eZ}=(a=[{x:-150,y:470,angle:-18,len:170,half:46,fill:"#428458",vein:"#8fbb84"},{x:-70,y:470,angle:8,len:196,half:50,fill:"#28633c",vein:"#6f9f6a"},{x:-10,y:470,angle:34,len:150,half:44,fill:"#428458",vein:"#8fbb84"},{x:-210,y:470,angle:-46,len:130,half:42,fill:"#28633c",vein:"#6f9f6a"},{x:176,y:470,angle:-34,len:132,half:50,fill:"#28633c",vein:"#4f9466"},{x:250,y:470,angle:18,len:124,half:48,fill:"#2f6b44",vein:"#6f9f6a"},{x:120,y:470,angle:-70,len:96,half:40,fill:"#2f6b44",vein:"#6f9f6a"},{x:1352,y:470,angle:-28,len:120,half:48,fill:"#28633c",vein:"#4f9466"},{x:1420,y:470,angle:22,len:116,half:46,fill:"#2f6b44",vein:"#6f9f6a"}],{LumoraGroundShapes:({layer:e,...t})=>(0,b.jsxs)("svg",{viewBox:"0 0 1424 457","aria-hidden":!0,...t,children:["front"!==e&&(0,b.jsxs)(b.Fragment,{children:[(0,b.jsxs)("g",{id:"left-edge-fill",children:[(0,b.jsx)("path",{d:"M-720 457 L -720 300 C -560 286, -380 298, -240 290 C -180 270, -80 258, -10 276 C 50 292, 100 318, 120 360 L 130 457 Z",fill:"#7fc9f0"}),(0,b.jsx)("path",{d:"M-200 300 C -150 282, -80 278, -30 290 C -70 306, -140 312, -200 300 Z",fill:"#b6daed"}),(0,b.jsx)("path",{d:"M-560 296 C -500 284, -420 284, -370 292 C -420 304, -500 306, -560 296 Z",fill:"#b6daed",opacity:"0.8"}),(0,b.jsx)("path",{d:"M-720 457 L -720 392 C -560 380, -400 374, -260 384 C -200 362, -160 352, -110 352 C -40 350, 30 380, 70 457 Z",fill:"#2f6b44"}),(0,b.jsx)("path",{d:"M-190 392 C -150 372, -96 370, -60 386 C -100 402, -150 404, -190 392 Z",fill:"#4f9466"})]}),(0,b.jsxs)("g",{id:"left-blue-hill",children:[(0,b.jsx)("path",{d:"M92 457 C 96 360, 128 282, 196 258 C 236 244, 268 262, 300 250 C 352 230, 392 214, 446 228 C 508 244, 548 290, 556 352 C 562 400, 560 430, 560 457 Z",fill:"#7fc9f0"}),(0,b.jsx)("path",{d:"M300 252 C 352 232, 400 220, 450 232 C 470 250, 446 280, 404 286 C 360 292, 316 280, 300 252 Z",fill:"#b6daed"}),(0,b.jsx)("path",{d:"M120 360 C 140 320, 190 300, 230 316 C 250 340, 220 372, 180 380 C 150 386, 124 380, 120 360 Z",fill:"#b6daed",opacity:"0.8"}),(0,b.jsx)("path",{d:"M470 300 C 500 296, 534 318, 546 352 C 520 362, 486 350, 470 300 Z",fill:"#5fb3ea",opacity:"0.45"}),(0,b.jsx)("path",{id:"left-edge-blue",d:"M-40 352 C -30 300, 10 270, 50 282 C 80 292, 84 330, 60 350 C 30 368, -10 366, -40 352 Z",fill:"#7fc9f0"})]}),(0,b.jsxs)("g",{id:"right-meadow-hill",children:[(0,b.jsx)("path",{d:"M700 457 C 706 360, 760 300, 840 284 C 900 272, 950 262, 1010 250 C 1060 240, 1100 238, 1140 238 C 1200 236, 1300 220, 1350 226 C 1400 232, 1424 250, 1440 262 L 2140 262 L 2140 457 Z",fill:"#7fc9f0"}),(0,b.jsx)("path",{d:"M1090 250 C 1140 232, 1210 236, 1250 250 C 1210 266, 1140 268, 1090 250 Z",fill:"#b6daed"}),(0,b.jsx)("path",{d:"M1290 238 C 1330 226, 1380 230, 1410 244 C 1374 254, 1326 252, 1290 238 Z",fill:"#b6daed",opacity:"0.8"}),(0,b.jsx)("path",{d:"M880 300 C 910 282, 950 276, 980 284 C 950 300, 914 308, 880 300 Z",fill:"#b6daed",opacity:"0.8"}),(0,b.jsx)("path",{d:"M760 360 C 780 330, 810 318, 834 326 C 814 348, 786 362, 760 360 Z",fill:"#5fb3ea",opacity:"0.45"})]}),(0,b.jsxs)("g",{id:"right-blue-hill",children:[(0,b.jsx)("path",{d:"M1288 457 C 1292 380, 1330 330, 1384 322 C 1404 320, 1418 324, 1424 328 L 2140 330 V457 Z",fill:"#7fc9f0"}),(0,b.jsx)("path",{d:"M1336 360 C 1360 340, 1396 338, 1424 348 V392 C 1394 396, 1356 384, 1336 360 Z",fill:"#7fc9f0",opacity:"0.7"}),(0,b.jsx)("path",{id:"right-sky-patch",d:"M1330 300 C 1334 252, 1372 222, 1424 218 L 2140 216 V 336 L 1330 336 Z",fill:"#b6daed"})]})]}),"back"!==e&&(0,b.jsxs)(b.Fragment,{children:[(0,b.jsxs)("g",{id:"centre-rock",children:[(0,b.jsx)("path",{d:"M420 457 C 424 378, 470 302, 560 280 C 620 266, 720 264, 792 280 C 872 300, 914 372, 922 457 Z",fill:"#eedfcd"}),(0,b.jsx)("path",{d:"M486 326 C 540 296, 630 282, 724 286 C 650 304, 566 318, 486 326 Z",fill:"#f6ecde"}),(0,b.jsx)("path",{d:"M860 360 C 884 390, 900 420, 906 452",fill:"none",stroke:"#dccbb3",strokeWidth:"4",strokeLinecap:"round",opacity:"0.6"}),(0,b.jsxs)("g",{fill:"#dccbb3",opacity:"0.7",children:[(0,b.jsx)("circle",{cx:"560",cy:"420",r:"2.2"}),(0,b.jsx)("circle",{cx:"610",cy:"398",r:"1.8"}),(0,b.jsx)("circle",{cx:"680",cy:"432",r:"2.4"}),(0,b.jsx)("circle",{cx:"742",cy:"404",r:"1.6"}),(0,b.jsx)("circle",{cx:"800",cy:"436",r:"2"}),(0,b.jsx)("circle",{cx:"640",cy:"446",r:"1.6"}),(0,b.jsx)("circle",{cx:"716",cy:"330",r:"1.8"}),(0,b.jsx)("circle",{cx:"600",cy:"350",r:"2"}),(0,b.jsx)("circle",{cx:"800",cy:"340",r:"1.6"}),(0,b.jsx)("circle",{cx:"536",cy:"440",r:"1.4"})]})]}),(0,b.jsxs)("g",{id:"front-bushes",children:[(0,b.jsx)("path",{d:"M128 457 C 132 412, 176 372, 232 368 C 270 366, 296 384, 320 380 C 360 372, 420 368, 460 396 C 484 414, 490 440, 488 457 Z",fill:"#2f6b44"}),(0,b.jsx)("path",{d:"M180 400 C 216 382, 268 384, 296 404 C 260 418, 210 418, 180 400 Z",fill:"#4f9466"}),(0,b.jsx)("path",{d:"M1290 457 C 1296 420, 1330 392, 1376 388 C 1400 386, 1416 390, 1424 394 L 2140 396 V457 Z",fill:"#2f6b44"}),(0,b.jsx)("path",{d:"M1318 420 C 1346 404, 1388 402, 1414 414 C 1390 428, 1346 432, 1318 420 Z",fill:"#4f9466"}),(0,b.jsx)("path",{id:"bush-under-flower",d:"M1150 457 C 1168 418, 1218 400, 1268 406 C 1300 412, 1312 438, 1314 457 Z",fill:"#28633c"})]}),(0,b.jsx)("g",{id:"corner-leaves",children:a.map((e,t)=>{let r,a;return(0,b.jsx)("g",{transform:`translate(${e.x} ${e.y}) rotate(${e.angle})`,children:(0,b.jsx)(N.m.g,{...ew(2.5,t+3),style:eM,children:(0,b.jsxs)(N.m.g,{whileHover:ex,transition:em,style:ef,children:[(0,b.jsx)("path",{d:(r=e.len,a=e.half,`M0 0 C ${1.25*a} ${-(.2*r)} ${1.1*a} ${-(.95*r)} 0 ${-r} C ${-(1.1*a)} ${-(.95*r)} ${-(1.25*a)} ${-(.2*r)} 0 0 Z`),fill:e.fill}),(0,b.jsxs)("g",{fill:"none",stroke:e.vein,strokeWidth:"2",strokeLinecap:"round",children:[(0,b.jsx)("path",{d:`M0 -4 L0 ${-(.9*e.len)}`}),(0,b.jsx)("path",{d:`M0 ${-(.35*e.len)} L ${.6*e.half} ${-(.55*e.len)} M0 ${-(.35*e.len)} L ${-(.6*e.half)} ${-(.55*e.len)}`}),(0,b.jsx)("path",{d:`M0 ${-(.6*e.len)} L ${.5*e.half} ${-(.78*e.len)} M0 ${-(.6*e.len)} L ${-(.5*e.half)} ${-(.78*e.len)}`})]})]})})},t)})})]})]}),BLUE_HILLS:[{id:"lumora-waves-left-edge",clip:"M-720 457 L -720 300 C -560 286, -380 298, -240 290 C -180 270, -80 258, -10 276 C 50 292, 100 318, 120 360 L 130 457 Z",x0:-720,x1:130,y0:258,y1:457},{id:"lumora-waves-left",clip:"M92 457 C 96 360, 128 282, 196 258 C 236 244, 268 262, 300 250 C 352 230, 392 214, 446 228 C 508 244, 548 290, 556 352 C 562 400, 560 430, 560 457 Z",x0:92,x1:560,y0:214,y1:457},{id:"lumora-waves-right",clip:"M700 457 C 706 360, 760 300, 840 284 C 900 272, 950 262, 1010 250 C 1060 240, 1100 238, 1140 238 C 1200 236, 1300 220, 1350 226 C 1400 232, 1424 250, 1440 262 L 2140 262 L 2140 457 Z",x0:700,x1:2140,y0:220,y1:457},{id:"lumora-waves-right-edge",clip:"M1288 457 C 1292 380, 1330 330, 1384 322 C 1404 320, 1418 324, 1424 328 L 2140 330 V457 Z",x0:1288,x1:2140,y0:320,y1:457}]}),{LumoraBlueWaves:ez}={LumoraBlueWaves:e=>(0,b.jsx)("svg",{viewBox:"0 0 1424 457","aria-hidden":!0,...e,children:eZ.map(({id:e,clip:t,x0:r,x1:a,y0:l,y1:i})=>{let s=Array.from({length:Math.floor((i-l)/30)},(e,t)=>l+18+30*t),n=r-160,o=Math.ceil((a-n)/80)+2;return(0,b.jsxs)("g",{children:[(0,b.jsx)("clipPath",{id:e,children:(0,b.jsx)("path",{d:t})}),(0,b.jsx)("g",{clipPath:`url(#${e})`,fill:"none",stroke:"#dcf1fc",strokeWidth:"2.4",strokeLinecap:"round",opacity:"0.6",children:s.map((e,t)=>{let r;return(0,b.jsx)(N.m.path,{d:(r=n+t%2*40,`M${r} ${e} q 20 -5 40 0 `+Array.from({length:2*o-1},()=>"t 40 0").join(" ")),...eo(["translateX(0px)",`translateX(${t%2?80:-80}px)`],{duration:5+t%3*1.5,repeat:1/0,ease:"linear"})},e)})})]},e)})})},{LumoraBirdTrail:eB}={LumoraBirdTrail:e=>(0,b.jsx)("svg",{viewBox:"0 0 206 96",fill:"none","aria-hidden":!0,...e,children:(0,b.jsx)("path",{d:"M2 46 C 30 30, 60 14, 92 8 C 118 4, 128 14, 108 22 C 84 32, 82 46, 110 40 C 140 34, 132 54, 112 58 C 96 62, 108 72, 136 68 C 168 64, 196 66, 200 80 C 202 90, 190 93, 186 85",stroke:"#141414",strokeWidth:"2.2",strokeLinecap:"round",strokeLinejoin:"round"})})},{LumoraBlueBird:eF}={LumoraBlueBird:e=>(0,b.jsx)("svg",{viewBox:"0 0 190 168","aria-hidden":!0,...e,children:(0,b.jsx)(N.m.g,{id:"bird-flight",...eb,children:(0,b.jsxs)(N.m.g,{id:"bird",whileHover:eN,transition:em,children:[(0,b.jsxs)(N.m.g,{id:"tail",...e$,style:eL,children:[(0,b.jsx)("path",{d:"M100 112 C 130 110, 160 104, 186 108 C 172 116, 162 120, 154 124 C 168 132, 174 140, 176 148 C 158 146, 146 142, 138 140 C 142 150, 140 160, 136 168 C 120 152, 108 134, 100 112 Z",fill:"#3a98e8"}),(0,b.jsx)("path",{d:"M120 120 L 170 112 M122 128 L 160 140 M118 132 L 134 158",stroke:"#2e86d6",strokeWidth:"1.5",opacity:"0.7"})]}),(0,b.jsxs)("g",{id:"body",children:[(0,b.jsx)("ellipse",{cx:"94",cy:"98",rx:"52",ry:"30",transform:"rotate(-12 94 98)",fill:"#57acfa"}),(0,b.jsx)("path",{d:"M50 104 C 70 122, 104 128, 130 116 C 108 136, 70 132, 50 104 Z",fill:"#8cc4fb"})]}),(0,b.jsxs)(N.m.g,{id:"wing",...ek,style:eC,children:[(0,b.jsx)("path",{d:"M70 80 C 80 50, 110 20, 160 4 C 150 20, 150 30, 142 38 C 160 34, 172 36, 178 40 C 162 52, 152 58, 142 64 C 152 66, 158 72, 160 76 C 130 88, 100 92, 70 80 Z",fill:"#68b2f8"}),(0,b.jsx)("path",{d:"M84 74 L 150 14 M96 80 L 166 42 M108 84 L 152 72",stroke:"#3a98e8",strokeWidth:"1.5",opacity:"0.7"})]}),(0,b.jsxs)("g",{id:"head",children:[(0,b.jsx)("circle",{cx:"48",cy:"80",r:"25",fill:"#57acfa"}),(0,b.jsx)("path",{id:"beak",d:"M26 75 L 1 85 L 26 91 Z",fill:"#fd744a"}),(0,b.jsx)("circle",{id:"eye",cx:"42",cy:"74",r:"3.2",fill:"#141414"})]})]})})})},{LumoraCenterLeaves:eW}=(l={dark:{fill:"#28633c",light:"#336f45",vein:"#6f9f6a"},mid:{fill:"#428458",light:"#4f9466",vein:"#8fbb84"}},i=[{x:40,y:207,angle:-6,len:168,half:30,tone:"mid"},{x:58,y:207,angle:14,len:120,half:24,tone:"dark"},{x:118,y:207,angle:22,len:104,half:24,tone:"dark"},{x:128,y:207,angle:-18,len:84,half:20,tone:"mid"}],{LumoraCenterLeaves:e=>(0,b.jsx)("svg",{viewBox:"0 0 160 207","aria-hidden":!0,...e,children:(0,b.jsx)(N.m.g,{...ew(2.5,4),style:ec(.45,1),children:i.map((e,t)=>{let r,a,i,s,n=l[e.tone];return(0,b.jsx)("g",{transform:`translate(${e.x} ${e.y}) rotate(${e.angle})`,children:(0,b.jsx)(N.m.g,{...ew(4,t+2),style:eM,children:(0,b.jsxs)(N.m.g,{whileHover:ex,transition:em,style:ef,children:[(0,b.jsx)("path",{d:(r=e.len,a=e.half,`M0 0 C ${a} ${-(.22*r)} ${.8*a} ${-(.7*r)} 0 ${-r} C ${-(.8*a)} ${-(.7*r)} ${-a} ${-(.22*r)} 0 0 Z`),fill:n.fill}),(0,b.jsx)("path",{d:(i=e.len,s=e.half,`M0 0 C ${s} ${-(.22*i)} ${.8*s} ${-(.7*i)} 0 ${-i} Z`),fill:n.light}),(0,b.jsx)("path",{d:`M0 0 L0 ${-(.9*e.len)}`,stroke:n.vein,strokeWidth:"1.5",strokeLinecap:"round"})]})})},t)})})})}),{LumoraEyeCard:eE}={LumoraEyeCard:e=>(0,b.jsx)("svg",{viewBox:"0 0 200 176","aria-hidden":!0,...e,children:(0,b.jsxs)(N.m.g,{id:"eye-card",whileHover:"blink",children:[(0,b.jsxs)("g",{id:"card",children:[(0,b.jsx)("rect",{x:"6",y:"14",width:"188",height:"162",rx:"3",fill:"#f8ede0"}),(0,b.jsx)("rect",{x:"6",y:"14",width:"188",height:"162",rx:"3",fill:"none",stroke:"#ece0cf",strokeWidth:"1.5"})]}),(0,b.jsx)("g",{id:"tape",children:(0,b.jsx)("rect",{x:"16",y:"2",width:"30",height:"42",rx:"2",fill:"#fdd15f",opacity:"0.92",transform:"rotate(-14 31 23)"})}),(0,b.jsxs)("g",{id:"eye-drawing",fill:"none",stroke:"#141414",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,b.jsx)("path",{id:"brow",d:"M56 60 C 80 44, 118 42, 146 56",strokeWidth:"6"}),(0,b.jsx)("path",{id:"lower-lid",d:"M50 104 C 80 122, 124 122, 152 102",strokeWidth:"2.5"}),(0,b.jsxs)(N.m.g,{id:"eye-open",variants:{blink:ey},style:{transformBox:"view-box",transformOrigin:"104px 114px"},children:[(0,b.jsx)("path",{id:"lid",d:"M46 104 C 72 74, 124 70, 156 100",strokeWidth:"4"}),(0,b.jsx)("circle",{id:"iris",cx:"104",cy:"98",r:"18",fill:"#141414",stroke:"none"}),(0,b.jsx)("circle",{cx:"110",cy:"92",r:"4",fill:"#f8ede0",stroke:"none"})]}),(0,b.jsxs)("g",{id:"lashes",strokeWidth:"2.2",children:[(0,b.jsx)("path",{d:"M64 114 L 58 126"}),(0,b.jsx)("path",{d:"M78 119 L 74 132"}),(0,b.jsx)("path",{d:"M94 121 L 92 134"}),(0,b.jsx)("path",{d:"M110 121 L 111 134"}),(0,b.jsx)("path",{d:"M126 118 L 129 130"}),(0,b.jsx)("path",{d:"M140 112 L 145 123"})]})]})]})})},{LumoraGrass:eT}=(s=["#28633c","#428458","#2f6b44","#4f9466"],o=Array.from({length:Math.ceil((n=Array.from({length:122},(e,t)=>{let r,a=440+14*t+7*t%5,l=[-10,8,-4,12,-7,5,-12,9][t%8];return{x:a,h:(r=[0,14,-8,20,-4,10,-12][t%7],a<930?44+.6*r:62+r),lean:l,w:(a<820?7:5)+t%3,fill:s[t%s.length]}})).length/6)},(e,t)=>n.slice(6*t,6*t+6)),{LumoraGrass:e=>(0,b.jsxs)("svg",{viewBox:"430 310 1710 147","aria-hidden":!0,...e,children:[(0,b.jsx)("path",{id:"grass-mound",d:"M432 457 C 436 432, 460 422, 500 420 C 640 416, 800 416, 920 414 C 1000 414, 1300 410, 2140 412 L 2140 457 Z",fill:"#2f6b44"}),o.map((e,t)=>(0,b.jsx)(N.m.g,{id:`grass-clump-${t}`,...ew(2.5,t+20),style:ec(.5,1),children:e.map(e=>{let t,r,a,l;return(0,b.jsx)("path",{d:(t=e.x,r=e.h,a=e.lean,l=e.w,`M${t-l} 457 C ${t-.4*l} ${457-.5*r}, ${t+.6*a} ${457-.85*r}, ${t+a} ${457-r} C ${t+.4*a} ${457-.6*r}, ${t+.6*l} ${457-.3*r}, ${t+l} 457 Z`),fill:e.fill},e.x)})},t))]})}),{LumoraIntroLine:eP}=(d=_+X-H,{LumoraIntroLine:e=>(0,b.jsx)("svg",{viewBox:"0 0 600 137","aria-hidden":!0,...e,children:(0,b.jsx)(N.m.path,{id:"intro-line",d:"M-14 98 C 20 98, 44 44, 82 42 C 122 40, 136 90, 98 98 C 66 104, 58 66, 112 62 C 190 56, 250 106, 330 92 C 400 80, 430 58, 500 66 C 556 72, 588 96, 616 92",fill:"none",stroke:"#e04a3c",strokeWidth:"11",strokeLinecap:"round",strokeLinejoin:"round",initial:{pathLength:0,pathOffset:0,opacity:0},animate:{pathLength:[0,1,1,0],pathOffset:[0,0,0,1],opacity:[0,1,1,0]},transition:{duration:d,delay:H,times:[0,R/d,(_-H)/d,1],ease:["easeOut","linear","linear"],opacity:{delay:H,duration:d,times:[0,.04,.95,1],ease:"linear"}}})})}),{LumoraLeftPlants:eO}=(c={dark:{fill:"#28633c",light:"#336f45",vein:"#6f9f6a"},mid:{fill:"#428458",light:"#4f9466",vein:"#8fbb84"}},h=[{x:46,y:304,angle:-40,len:128,half:22,tone:"dark"},{x:66,y:304,angle:-16,len:176,half:26,tone:"mid"},{x:92,y:304,angle:-28,len:150,half:24,tone:"dark"},{x:116,y:304,angle:-3,len:262,half:34,tone:"dark"},{x:142,y:304,angle:12,len:206,half:32,tone:"mid"},{x:200,y:304,angle:26,len:150,half:24,tone:"dark"},{x:176,y:112,angle:36,len:112,half:20,tone:"dark"},{x:182,y:140,angle:64,len:104,half:19,tone:"mid"},{x:232,y:304,angle:-14,len:96,half:20,tone:"mid"},{x:262,y:304,angle:34,len:98,half:20,tone:"dark"}],{LumoraLeftPlants:e=>(0,b.jsx)("svg",{viewBox:"0 0 300 304","aria-hidden":!0,...e,children:(0,b.jsxs)(N.m.g,{...ew(2.5,1),style:ec(.4,1),children:[(0,b.jsx)("g",{id:"stems",fill:"none",stroke:"#28633c",strokeWidth:"4",strokeLinecap:"round",children:(0,b.jsx)("path",{d:"M168 304 C 168 240, 172 180, 178 120"})}),(0,b.jsx)("g",{id:"leaves",children:h.map((e,t)=>{let r,a,l,i,s=c[e.tone];return(0,b.jsx)("g",{transform:`translate(${e.x} ${e.y}) rotate(${e.angle})`,children:(0,b.jsx)(N.m.g,{...ew(4,t),style:eM,children:(0,b.jsxs)(N.m.g,{whileHover:ex,transition:em,style:ef,children:[(0,b.jsx)("path",{d:(r=e.len,a=e.half,`M0 0 C ${a} ${-(.22*r)} ${.8*a} ${-(.7*r)} 0 ${-r} C ${-(.8*a)} ${-(.7*r)} ${-a} ${-(.22*r)} 0 0 Z`),fill:s.fill}),(0,b.jsx)("path",{d:(l=e.len,i=e.half,`M0 0 C ${i} ${-(.22*l)} ${.8*i} ${-(.7*l)} 0 ${-l} Z`),fill:s.light}),(0,b.jsx)("path",{d:`M0 0 L0 ${-(.9*e.len)}`,stroke:s.vein,strokeWidth:"1.5",strokeLinecap:"round"})]})})},t)})})]})})}),{LumoraMeadowFlowers:eY}=(m=[{id:"meadow-flower-left-high",x:-97,y:376,petals:5,len:14,half:7,fill:"#ffffff",stroke:"#e6e3da",core:4,leaf:"right",sway:4,seed:10},{id:"meadow-flower-left-low",x:-28,y:431,petals:6,len:11,half:5.5,fill:"#fec430",core:3.5,leaf:"left",sway:4.5,seed:11},{id:"meadow-flower-rock-coral",x:548,y:418,petals:6,len:12,half:6,fill:"#fd9d82",core:3.8,leaf:"right",sway:4.5,seed:16},{id:"meadow-flower-rock-white",x:618,y:424,petals:5,len:13,half:6.5,fill:"#ffffff",stroke:"#e6e3da",core:4,leaf:"left",sway:4,seed:17},{id:"meadow-flower-centre",x:822,y:408,petals:6,len:17,half:8,fill:"#fd9d82",core:5,leaf:"left",sway:4,seed:12},{id:"meadow-flower-purple-foot",x:1224,y:417,petals:5,len:18,half:8.5,fill:"#ffffff",stroke:"#e6e3da",core:5.5,leaf:"right",sway:4,seed:13},{id:"meadow-flower-right-tall",x:1456,y:282,petals:5,len:22,half:10,fill:"#c39cf0",core:6,leaf:"left",sway:3,seed:14},{id:"meadow-flower-right-low",x:1489,y:411,petals:6,len:14,half:6.5,fill:"#fd9d82",core:4,leaf:"right",sway:4.5,seed:15}],{LumoraMeadowFlowers:e=>(0,b.jsx)("svg",{viewBox:"-240 0 1904 457","aria-hidden":!0,...e,children:m.map(e=>{let t,r;return(0,b.jsxs)(N.m.g,{id:e.id,...ew(e.sway,e.seed),style:ec(.5,1),children:[(0,b.jsx)("path",{d:`M${e.x} ${e.y+4} C ${e.x-1} ${e.y+(457-e.y)*.4}, ${e.x+2} ${e.y+(457-e.y)*.7}, ${e.x+1} 457`,fill:"none",stroke:"#2f6b44",strokeWidth:"3",strokeLinecap:"round"}),e.leaf&&(0,b.jsx)("path",{d:(t=e.y+(457-e.y)*.55,r="left"===e.leaf?-1:1,`M${e.x} ${t} C ${e.x+10*r} ${t-9}, ${e.x+22*r} ${t-8}, ${e.x+26*r} ${t-2} C ${e.x+18*r} ${t+4}, ${e.x+8*r} ${t+4}, ${e.x} ${t} Z`),fill:"#428458"}),(0,b.jsx)(N.m.g,{whileHover:ep,transition:em,children:(0,b.jsxs)("g",{transform:`translate(${e.x} ${e.y})`,children:[Array.from({length:e.petals},(t,r)=>{let a,l;return(0,b.jsx)("path",{d:(a=e.len,l=e.half,`M0 0 C ${l} ${-(.3*a)} ${l} ${-(.85*a)} 0 ${-a} C ${-l} ${-(.85*a)} ${-l} ${-(.3*a)} 0 0 Z`),transform:`rotate(${360/e.petals*r+18})`,fill:e.fill,stroke:e.stroke??"none",strokeWidth:"1.2"},r)}),(0,b.jsx)("circle",{r:e.core,fill:"#fec108"}),(0,b.jsx)("circle",{r:.45*e.core,cx:-(.2*e.core),cy:-(.2*e.core),fill:"#fed659"})]})})]},e.id)})})}),{LumoraPaperTexture:eA}={LumoraPaperTexture:e=>(0,b.jsxs)("svg",{width:"0",height:"0","aria-hidden":!0,focusable:"false",style:{position:"absolute"},...e,children:[(0,b.jsxs)("filter",{id:"lumora-paper",x:"-20%",y:"-20%",width:"140%",height:"140%",colorInterpolationFilters:"sRGB",children:[(0,b.jsx)("feTurbulence",{type:"fractalNoise",baseFrequency:"0.018 0.024",numOctaves:"3",seed:"7",result:"blotNoise"}),(0,b.jsx)("feColorMatrix",{in:"blotNoise",type:"matrix",values:"1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1",result:"blot"}),(0,b.jsx)("feComposite",{in:"SourceGraphic",in2:"blot",operator:"arithmetic",k1:"0.22",k2:"0.89",k3:"0",k4:"0",result:"blotted"}),(0,b.jsx)("feTurbulence",{type:"fractalNoise",baseFrequency:"0.75",numOctaves:"2",seed:"3",result:"grainNoise"}),(0,b.jsx)("feColorMatrix",{in:"grainNoise",type:"matrix",values:"1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1",result:"grain"}),(0,b.jsx)("feComposite",{in:"blotted",in2:"grain",operator:"arithmetic",k1:"0.12",k2:"0.94",k3:"0",k4:"0",result:"textured"}),(0,b.jsx)("feComposite",{in:"textured",in2:"SourceGraphic",operator:"in"})]}),(0,b.jsxs)("filter",{id:"lumora-paper-wide",x:"-55%",y:"-20%",width:"210%",height:"140%",colorInterpolationFilters:"sRGB",children:[(0,b.jsx)("feTurbulence",{type:"fractalNoise",baseFrequency:"0.018 0.024",numOctaves:"3",seed:"7",result:"blotNoise"}),(0,b.jsx)("feColorMatrix",{in:"blotNoise",type:"matrix",values:"1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1",result:"blot"}),(0,b.jsx)("feComposite",{in:"SourceGraphic",in2:"blot",operator:"arithmetic",k1:"0.22",k2:"0.89",k3:"0",k4:"0",result:"blotted"}),(0,b.jsx)("feTurbulence",{type:"fractalNoise",baseFrequency:"0.75",numOctaves:"2",seed:"3",result:"grainNoise"}),(0,b.jsx)("feColorMatrix",{in:"grainNoise",type:"matrix",values:"1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1",result:"grain"}),(0,b.jsx)("feComposite",{in:"blotted",in2:"grain",operator:"arithmetic",k1:"0.12",k2:"0.94",k3:"0",k4:"0",result:"textured"}),(0,b.jsx)("feComposite",{in:"textured",in2:"SourceGraphic",operator:"in"})]})]})},{LumoraPinkFlower:eq}=(x=[-78,-54,-30,-8,14,36,58,80].map((e,t)=>({angle:e,len:[56,70,80,84,84,78,68,54][t],half:17,fill:t%2?"#fd8b70":"#fd9d82"})),f=[-56,-24,6,34,62].map((e,t)=>({angle:e,len:[44,54,58,52,42][t],half:16,fill:t%2?"#fcaf93":"#fdbba0"})),p=(e,t)=>`M0 0 C ${1.3*t} ${-(.25*e)} ${1.2*t} ${-e} 0 ${-e} C ${-(1.2*t)} ${-e} ${-(1.3*t)} ${-(.25*e)} 0 0 Z`,{LumoraPinkFlower:e=>(0,b.jsx)("svg",{viewBox:"0 0 142 160","aria-hidden":!0,...e,children:(0,b.jsxs)(N.m.g,{...ew(5,6),style:ec(.5,1),children:[(0,b.jsx)("g",{id:"stem",fill:"none",stroke:"#28633c",strokeWidth:"4",strokeLinecap:"round",children:(0,b.jsx)("path",{d:"M70 110 C 70 130, 72 146, 74 160"})}),(0,b.jsxs)(N.m.g,{id:"bloom",whileHover:ep,transition:em,style:{originX:.5,originY:.9},children:[(0,b.jsx)("g",{id:"back-petals",transform:"translate(71 108)",children:x.map((e,t)=>(0,b.jsxs)("g",{transform:`rotate(${e.angle})`,children:[(0,b.jsx)("path",{d:p(e.len,e.half),fill:e.fill}),(0,b.jsx)("path",{d:`M0 -8 L0 ${-(.82*e.len)}`,stroke:"#f2705a",strokeWidth:"1.3",opacity:"0.55"})]},t))}),(0,b.jsx)("g",{id:"front-petals",transform:"translate(71 110)",children:f.map((e,t)=>(0,b.jsxs)("g",{transform:`rotate(${e.angle})`,children:[(0,b.jsx)("path",{d:p(e.len,e.half),fill:e.fill}),(0,b.jsx)("path",{d:`M0 -6 L0 ${-(.78*e.len)}`,stroke:"#f58e76",strokeWidth:"1.2",opacity:"0.6"})]},t))})]}),(0,b.jsxs)("g",{id:"base-leaves",children:[(0,b.jsx)("path",{d:"M70 126 C 50 110, 20 108, 6 118 C 22 136, 52 140, 70 126 Z",fill:"#428458"}),(0,b.jsx)("path",{d:"M72 128 C 92 112, 124 110, 138 120 C 122 138, 92 142, 72 128 Z",fill:"#2f6b44"})]})]})})}),{LumoraRightPlant:eI}=(u={dark:{fill:"#28633c",light:"#336f45",vein:"#6f9f6a"},mid:{fill:"#428458",light:"#4f9466",vein:"#8fbb84"}},g=[{x:86,y:96,angle:-10,len:96,half:26,tone:"dark"},{x:98,y:122,angle:34,len:98,half:25,tone:"mid"},{x:82,y:190,angle:-38,len:102,half:27,tone:"mid"},{x:96,y:212,angle:44,len:100,half:26,tone:"dark"},{x:82,y:280,angle:-50,len:96,half:25,tone:"dark"},{x:98,y:302,angle:50,len:90,half:24,tone:"mid"},{x:86,y:362,angle:-60,len:80,half:22,tone:"mid"}],{LumoraRightPlant:e=>(0,b.jsx)("svg",{viewBox:"0 0 150 452","aria-hidden":!0,...e,children:(0,b.jsxs)(N.m.g,{...ew(2.5,7),style:ec(.65,1),children:[(0,b.jsx)("g",{id:"stem",fill:"none",stroke:"#28633c",strokeWidth:"4.5",strokeLinecap:"round",children:(0,b.jsx)("path",{d:"M100 452 C 96 330, 90 200, 86 90"})}),(0,b.jsx)("g",{id:"leaves",children:g.map((e,t)=>{let r,a,l,i,s=u[e.tone];return(0,b.jsx)("g",{transform:`translate(${e.x} ${e.y}) rotate(${e.angle})`,children:(0,b.jsx)(N.m.g,{...ew(4,t+5),style:eM,children:(0,b.jsxs)(N.m.g,{whileHover:ex,transition:em,style:ef,children:[(0,b.jsx)("path",{d:(r=e.len,a=e.half,`M0 0 C ${a} ${-(.22*r)} ${.8*a} ${-(.7*r)} 0 ${-r} C ${-(.8*a)} ${-(.7*r)} ${-a} ${-(.22*r)} 0 0 Z`),fill:s.fill}),(0,b.jsx)("path",{d:(l=e.len,i=e.half,`M0 0 C ${i} ${-(.22*l)} ${.8*i} ${-(.7*l)} 0 ${-l} Z`),fill:s.light}),(0,b.jsx)("path",{d:`M0 0 L0 ${-(.9*e.len)}`,stroke:s.vein,strokeWidth:"1.5",strokeLinecap:"round"})]})})},t)})}),(0,b.jsxs)("g",{id:"buds",fill:"#f8c630",children:[(0,b.jsx)("circle",{cx:"126",cy:"402",r:"5"}),(0,b.jsx)("circle",{cx:"138",cy:"396",r:"4"}),(0,b.jsx)("circle",{cx:"144",cy:"410",r:"4.5"})]})]})})}),{LumoraSmallFlowers:eH}=(y=({cx:e,cy:t,petals:r,len:a,half:l,fill:i,stroke:s,core:n})=>(0,b.jsxs)("g",{transform:`translate(${e} ${t})`,children:[Array.from({length:r},(e,t)=>(0,b.jsx)("path",{d:`M0 0 C ${l} ${-(.3*a)} ${l} ${-(.85*a)} 0 ${-a} C ${-l} ${-(.85*a)} ${-l} ${-(.3*a)} 0 0 Z`,transform:`rotate(${360/r*t+18})`,fill:i,stroke:s??"none",strokeWidth:"1.2"},t)),(0,b.jsx)("circle",{r:n,fill:"#fec108"}),(0,b.jsx)("circle",{r:.45*n,cx:-(.2*n),cy:-(.2*n),fill:"#fed659"})]}),{LumoraSmallFlowers:e=>(0,b.jsxs)("svg",{viewBox:"0 0 190 61","aria-hidden":!0,...e,children:[(0,b.jsxs)(N.m.g,{id:"small-flower-daisy",...ew(4,8),style:ec(.5,1),children:[(0,b.jsx)("g",{fill:"none",stroke:"#2f6b44",strokeWidth:"3",strokeLinecap:"round",children:(0,b.jsx)("path",{d:"M32 46 C 32 52, 33 57, 34 61"})}),(0,b.jsx)("path",{d:"M33 56 C 24 50, 14 50, 10 54 C 16 59, 26 60, 33 56 Z",fill:"#428458"}),(0,b.jsx)(N.m.g,{whileHover:ep,transition:em,children:(0,b.jsx)(y,{cx:32,cy:38,petals:5,len:17,half:8,fill:"#ffffff",stroke:"#e6e3da",core:5})})]}),(0,b.jsxs)(N.m.g,{id:"small-flower-coral",...ew(4,9),style:ec(.5,1),children:[(0,b.jsx)("g",{fill:"none",stroke:"#2f6b44",strokeWidth:"3",strokeLinecap:"round",children:(0,b.jsx)("path",{d:"M154 44 C 155 51, 155 56, 156 61"})}),(0,b.jsx)("path",{d:"M155 54 C 164 47, 175 47, 180 51 C 173 57, 162 58, 155 54 Z",fill:"#2f6b44"}),(0,b.jsx)(N.m.g,{whileHover:ep,transition:em,children:(0,b.jsx)(y,{cx:154,cy:36,petals:6,len:15,half:7,fill:"#fd9d82",core:4.5})})]})]})}),{LumoraStar:eR}={LumoraStar:e=>(0,b.jsx)("svg",{viewBox:"0 0 66 64","aria-hidden":!0,...e,children:(0,b.jsx)(N.m.g,{...ej,children:(0,b.jsxs)(N.m.g,{whileHover:ev,transition:em,children:[(0,b.jsx)("path",{d:"M33 2 L41.5 22.5 L63 24 L46.5 38.5 L52 61 L33 49 L13.5 61.5 L19.5 38.5 L3 24.5 L24.5 22 Z",fill:"#fec405",strokeLinejoin:"round",stroke:"#fec405",strokeWidth:"3"}),(0,b.jsx)("path",{d:"M33 10 L38 23.5 L33 40 Z",fill:"#fed659"})]})})})},{LumoraSunCharacter:e_}=(v=[104,92,108,96,102,90,106,98,94],w=Array.from({length:18},(e,t)=>{let r=t/18*Math.PI*2-Math.PI/2,a=t%2==0?v[t/2]:54;return`${(118+Math.cos(r)*a).toFixed(1)},${(96+Math.sin(r)*a).toFixed(1)}`}).join(" "),{LumoraSunCharacter:({eyesStyle:e,...t})=>(0,b.jsx)("svg",{viewBox:"0 0 232 196","aria-hidden":!0,...t,children:(0,b.jsxs)(N.m.g,{id:"sun",whileHover:eu,transition:em,style:{transformBox:"view-box",transformOrigin:"118px 96px"},children:[(0,b.jsxs)("g",{id:"sun-body",children:[(0,b.jsx)(N.m.g,{id:"sun-rays",...eg,style:{transformBox:"view-box",transformOrigin:"118px 96px"},children:(0,b.jsx)("polygon",{points:w,fill:"#fec405",stroke:"#fec405",strokeWidth:"4",strokeLinejoin:"round"})}),(0,b.jsx)("circle",{cx:118,cy:96,r:"58",fill:"#fec405"}),(0,b.jsx)("path",{d:"M78 70 C 90 50, 118 42, 140 48 C 116 54, 96 62, 78 70 Z",fill:"#fed659"})]}),(0,b.jsxs)(N.m.g,{id:"sun-eyes",fill:"#141414",style:e,children:[(0,b.jsx)("ellipse",{cx:"102",cy:"106",rx:"6.5",ry:"13"}),(0,b.jsx)("ellipse",{cx:"132",cy:"106",rx:"6.5",ry:"13"})]})]})})}),{LumoraWhiteFlowers:eX}=(j=({cx:e,cy:t,petals:r,len:a,half:l,core:i})=>(0,b.jsxs)("g",{transform:`translate(${e} ${t})`,children:[Array.from({length:r},(e,t)=>(0,b.jsx)("path",{d:`M0 0 C ${l} ${-(.3*a)} ${l} ${-(.85*a)} 0 ${-a} C ${-l} ${-(.85*a)} ${-l} ${-(.3*a)} 0 0 Z`,transform:`rotate(${360/r*t+12})`,fill:"#ffffff",stroke:"#e6e3da",strokeWidth:"1.5"},t)),(0,b.jsx)("circle",{r:i,fill:"#fec108"}),(0,b.jsx)("circle",{r:.45*i,cx:-(.2*i),cy:-(.2*i),fill:"#fed659"})]}),{LumoraWhiteFlowers:e=>(0,b.jsx)("svg",{viewBox:"0 0 164 210","aria-hidden":!0,...e,children:(0,b.jsxs)(N.m.g,{...ew(3,2),style:ec(.5,1),children:[(0,b.jsxs)("g",{id:"stems",fill:"none",stroke:"#2f6b44",strokeWidth:"4",strokeLinecap:"round",children:[(0,b.jsx)("path",{d:"M107 70 C 104 120, 98 160, 94 210"}),(0,b.jsx)("path",{d:"M37 128 C 40 160, 46 186, 50 210"})]}),(0,b.jsxs)("g",{id:"stem-leaves",children:[(0,b.jsx)("path",{d:"M100 150 C 116 130, 140 128, 150 134 C 138 150, 116 156, 100 150 Z",fill:"#428458"}),(0,b.jsx)("path",{d:"M44 176 C 30 160, 12 158, 4 164 C 14 178, 32 182, 44 176 Z",fill:"#28633c"})]}),(0,b.jsx)(N.m.g,{id:"large-daisy",whileHover:ep,transition:em,children:(0,b.jsx)(j,{cx:107,cy:56,petals:6,len:48,half:20,core:11})}),(0,b.jsx)(N.m.g,{id:"small-daisy",whileHover:ep,transition:em,children:(0,b.jsx)(j,{cx:37,cy:116,petals:5,len:30,half:13,core:7})})]})})}),{LumoraYellowCircle:eG}={LumoraYellowCircle:e=>(0,b.jsx)("svg",{viewBox:"0 0 104 104","aria-hidden":!0,...e,children:(0,b.jsxs)(N.m.g,{whileHover:eu,transition:em,children:[(0,b.jsx)("path",{d:"M52 3 C 80 2, 102 24, 101 53 C 100 80, 78 102, 50 101 C 23 100, 2 78, 3 51 C 4 24, 25 4, 52 3 Z",fill:"#fec430"}),(0,b.jsx)("path",{d:"M20 30 C 30 14, 52 8, 70 12 C 52 18, 34 26, 20 30 Z",fill:"#fdd15f"})]})})},eU=({delay:e=0,y:t=16,scale:r=1,duration:a=J.duration})=>({"--lm-delay":`${e}s`,"--lm-dur":`${a}s`,"--lm-y":"number"==typeof t?`${t}px`:t,"--lm-s":r}),eV=({children:e,delay:t=0,y:r=16,as:a="div",className:l})=>(0,b.jsx)(a,{style:eU({delay:t,y:r}),className:A("lm-enter",l),children:e}),eD=e=>Math.min(1,Math.max(-1,e)),eQ=["b","r","u","s","h","a"],eK=()=>{let{LOGO:e}=el(),[t,r]=(0,L.useState)(!1),a=(0,L.useRef)(null),l=ei(),i=Q.map(t=>t/e.width*100),s="h-5 w-auto md:h-[max(19px,calc(1.5*var(--u)))]";(0,L.useLayoutEffect)(()=>{let e=a.current;if(!e)return;if(l)return void r(!0);e.style.transform="none";let t=e.getBoundingClientRect(),i=window.innerWidth<768?I:q,s=t.left+t.width/2,n=t.top+t.height/2,o=`translate(${window.innerWidth/2-s}px, ${window.innerHeight/2-n}px) scale(${i})`;e.style.transform=o;let{delay:d,duration:c}=U,h=(0,B.i)(e,{transform:[o,"translate(0px, 0px) scale(1)"]},{delay:d,duration:c,ease:K}),m=window.setTimeout(()=>r(!0),4600);return()=>{h.stop(),window.clearTimeout(m)}},[l]);let n=(t,r,a="")=>(0,b.jsx)("img",{src:e.src,alt:a,width:e.width,height:e.height,fetchPriority:"high",decoding:"async",className:t,style:r});return t?n(A("block",s),void 0,e.alt):(0,b.jsxs)("span",{ref:a,className:"relative block",children:[n(A("block opacity-0",s),void 0,e.alt),(0,b.jsx)(eP,{className:"pointer-events-none absolute inset-0 h-full w-full overflow-visible"}),(0,b.jsx)("span",{id:"brusha-letters",className:"absolute inset-0",children:eQ.map((e,t)=>{let r=_+G[t]*X;return(0,b.jsx)(N.m.span,{id:`letter-${e}`,className:"absolute inset-0",initial:{opacity:0,transform:`translateY(4px) scale(${0===t?.9:.94})`},animate:{opacity:1,transform:"translateY(0px) scale(1)"},transition:l?{duration:0}:{delay:r,duration:.5,ease:K},style:{clipPath:`inset(-20% ${100-i[t+1]}% -20% ${i[t]}%)`},children:n("block h-full w-auto")},e)})})]})},eJ=()=>{let{BRAND:e,LOGO:t,NAV_LINKS:r,COPY:a}=el(),[l,i]=(0,L.useState)(!1),s=ei();(0,L.useEffect)(()=>{if(!l)return;let e=e=>"Escape"===e.key&&i(!1);return window.addEventListener("keydown",e),()=>window.removeEventListener("keydown",e)},[l]);let n=()=>{i(!1)};return(0,b.jsxs)("header",{className:"lm-pad-x relative z-20 flex items-center justify-between pt-[max(16px,calc(1.7*var(--u)))]",children:[(0,b.jsx)("a",{href:"#top",className:A("lm-nav-logo flex shrink-0 items-center",!t.src&&"lm-text-brand text-[15px] font-extrabold uppercase tracking-wide md:text-[max(15px,calc(1.15*var(--u)))]"),"aria-label":`${e} home`,children:t.src?(0,b.jsx)(eK,{}):e}),(0,b.jsxs)("div",{className:"flex items-center gap-2.5 md:gap-[max(24px,calc(2.9*var(--u)))]",children:[r.length>0&&(0,b.jsx)("nav",{"aria-label":"Primary",className:"hidden md:block",children:(0,b.jsx)("ul",{className:"lm-nav-list flex items-center gap-[max(24px,calc(2.9*var(--u)))] text-[max(14px,calc(0.97*var(--u)))] font-medium",children:r.map((e,t)=>(0,b.jsx)("li",{style:eU({delay:V+t*D,y:6,duration:.4}),className:"lm-enter",children:(0,b.jsx)("a",{href:e.href,className:"lm-nav-link",children:e.label})},e.label))})}),a.navCta&&(0,b.jsx)("div",{style:eU({delay:4.4,y:5,scale:.96,duration:.45}),className:"lm-enter",children:(0,b.jsxs)("a",{href:a.navCta.href,className:"lm-nav-cta bg-lm-primary flex h-10 items-center gap-2 rounded-full px-4 text-[14px] font-medium text-white sm:gap-2.5 sm:px-[18px] md:h-[max(36px,calc(2.65*var(--u)))] md:px-[max(18px,calc(1.4*var(--u)))] md:text-[max(14px,calc(1.06*var(--u)))]",children:[a.navCta.label,(0,b.jsx)(P.A,{"aria-hidden":!0,className:"lm-nav-arrow size-4",strokeWidth:2})]})}),r.length>0&&(0,b.jsx)("button",{type:"button","aria-label":l?"Close menu":"Open menu","aria-expanded":l,"aria-controls":"lm-mobile-menu",onClick:()=>{i(e=>!e)},style:eU({delay:4.4,y:5,duration:.45}),className:"lm-enter border-lm-ink/15 text-lm-ink flex size-10 shrink-0 items-center justify-center rounded-full border md:hidden",children:l?(0,b.jsx)(O.A,{"aria-hidden":!0,className:"size-[18px]"}):(0,b.jsx)(Y.A,{"aria-hidden":!0,className:"size-[18px]"})})]}),(0,b.jsx)(F.N,{children:l&&(0,b.jsx)(N.m.nav,{id:"lm-mobile-menu","aria-label":"Primary",className:"lm-pad-x absolute inset-x-0 top-full z-30 mt-3 md:hidden",initial:{opacity:0,transform:"translateY(-8px)"},animate:{opacity:1,transform:"translateY(0px)"},exit:{opacity:0,transform:"translateY(-8px)"},transition:s?{duration:0}:{duration:.25,ease:K},children:(0,b.jsx)("ul",{className:"bg-lm-card border-lm-ink/10 ml-auto flex w-full max-w-[280px] flex-col rounded-2xl border p-2 shadow-[0_18px_40px_-20px_rgb(18_18_18/0.35)]",children:r.map(e=>(0,b.jsx)("li",{children:(0,b.jsx)("a",{href:e.href,onClick:n,className:"hover:text-lm-primary focus-visible:text-lm-primary block rounded-xl px-4 py-3 text-[16px] font-medium",children:e.label})},e.label))})})})]})},e0=()=>{let{COPY:e}=el();return(0,b.jsxs)("div",{className:"lm-copy lm-pad-x relative z-10 pt-[max(40px,calc(3*var(--u)))]",children:[(0,b.jsx)("h1",{className:"lm-headline flex flex-col",children:e.headline.map((e,t)=>(0,b.jsx)("span",{className:"-my-[0.06em] block overflow-hidden py-[0.06em] md:whitespace-nowrap",children:(0,b.jsx)(eV,{as:"span",delay:J.headline[t]??0,y:"100%",className:"block",children:e})},e))}),(0,b.jsx)(eV,{delay:J.description,children:(0,b.jsx)("p",{className:"lm-description text-lm-body mt-[max(16px,calc(1.1*var(--u)))] max-w-[550px] md:w-fit md:max-w-none md:pl-[calc(0.15*var(--u))]",children:e.description.map(e=>(0,b.jsxs)("span",{className:"md:block",children:[e," "]},e))})}),(0,b.jsx)(eV,{delay:J.cta,children:(0,b.jsxs)("div",{className:"mt-[max(20px,calc(1.4*var(--u)))] flex flex-wrap items-center gap-x-[max(24px,calc(2.3*var(--u)))] gap-y-4",children:[(0,b.jsxs)("a",{href:e.primaryCta.href,className:"lm-primary-cta bg-lm-primary flex h-11 items-center gap-3 rounded-full px-6 text-[15px] font-medium text-white md:h-[max(40px,calc(2.9*var(--u)))] md:px-[max(22px,calc(1.75*var(--u)))] md:text-[max(15px,calc(1.1*var(--u)))]",children:[e.primaryCta.label,(0,b.jsx)(P.A,{"aria-hidden":!0,className:"lm-primary-arrow size-4",strokeWidth:2})]}),e.secondaryCta&&(0,b.jsx)("a",{href:e.secondaryCta.href,className:"text-[15px] font-medium underline decoration-[1.5px] underline-offset-[7px] md:text-[max(15px,calc(1.15*var(--u)))]",children:e.secondaryCta.label})]})})]})},e1=[{name:"groundBack",Svg:e=>(0,b.jsx)(eS,{layer:"back",...e}),wide:!0},{name:"waves",Svg:ez,bare:!0},{name:"ground",Svg:e=>(0,b.jsx)(eS,{layer:"front",...e}),hover:!0,wide:!0},{name:"yellowCircle",Svg:eG,hover:!0},{name:"star",Svg:eR,minor:!0,enter:"detail",hover:!0},{name:"leftPlants",Svg:eO,hover:!0},{name:"centerLeaves",Svg:eW,hover:!0},{name:"birdTrail",Svg:eB,minor:!0,enter:"detail"},{name:"bird",Svg:eF,enter:"detail",hover:!0},{name:"girl",Svg:eT,enter:"figure"},{name:"grass",Svg:eT,wide:!0},{name:"pinkFlowerStone",Svg:eq,hover:!0},{name:"whiteFlowersStone",Svg:eX,hover:!0},{name:"rightPlant",Svg:eI,hover:!0},{name:"rightPlants",Svg:eO,hover:!0},{name:"whiteFlowersRight",Svg:eX,hover:!0},{name:"pinkFlowerRight",Svg:eq,hover:!0},{name:"meadowFlowers",Svg:eY,hover:!0},{name:"sun",Svg:e_,enter:"sun"},{name:"eyeCard",Svg:eE,hover:!0},{name:"whiteFlowers",Svg:eX,hover:!0},{name:"smallFlowers",Svg:eH,hover:!0},{name:"pinkFlower",Svg:eq,hover:!0}],e2=(e,t)=>`${e/t*100}%`,e4=()=>{let e,t,r,a,l,{GIRL:i,REDUCED:s}=el(),[n,o]=(0,L.useState)(!0),d=(0,L.useRef)(null),{sunEyesStyle:c}=(e=ei(),t=(0,S.d)(0),r=(0,S.d)(0),a=(0,Z.z)((0,z.G)(t,e=>7*e),ee),l=(0,Z.z)((0,z.G)(r,e=>4*e),ee),(0,L.useEffect)(()=>{let a=d.current?.closest("section");if(!a||e||!window.matchMedia("(hover: hover) and (pointer: fine)").matches)return;let l=a.getBoundingClientRect(),i=!1,s=()=>{i=!0},n=new ResizeObserver(s);n.observe(a),window.addEventListener("scroll",s,{passive:!0}),window.addEventListener("resize",s);let o=e=>{"mouse"===e.pointerType&&(i&&(l=a.getBoundingClientRect(),i=!1),t.set(eD((e.clientX-l.left)/l.width*2-1)),r.set(eD((e.clientY-l.top)/l.height*2-1)))},c=()=>{t.set(0),r.set(0)};return a.addEventListener("pointermove",o),a.addEventListener("pointerleave",c),()=>{n.disconnect(),window.removeEventListener("scroll",s),window.removeEventListener("resize",s),a.removeEventListener("pointermove",o),a.removeEventListener("pointerleave",c)}},[d,e,t,r]),{sunEyesStyle:{x:a,y:l}}),h=ei();(0,L.useEffect)(()=>{let e=d.current;if(!e)return;let t=!0,r=()=>o(t&&!document.hidden),a=new IntersectionObserver(([e])=>{t=e.isIntersecting,r()});return a.observe(e),document.addEventListener("visibilitychange",r),()=>{a.disconnect(),document.removeEventListener("visibilitychange",r)}},[]);let{width:m,height:x}=et,f=0,p=0;return(0,b.jsx)(W.x,{reducedMotion:void 0===s?"user":s?"always":"never",children:(0,b.jsxs)(N.m.div,{ref:d,"aria-hidden":!0,animate:h?en:n?"run":es,className:"lm-illustration pointer-events-none z-0 select-none",children:[(0,b.jsx)(eA,{}),e1.map(e=>{var t,r;let{name:a,Svg:l,minor:s}=e,n=er[a],o=(t=f,r=p,"sun"===e.enter?{delay:J.sun.delay,y:J.sun.from,scale:1,duration:J.sun.duration}:"figure"===e.enter?{delay:J.figure,y:35,scale:.97}:"detail"===e.enter?{delay:J.detailStart+r*J.detailStagger,y:18,scale:1}:{delay:J.artworkStart+t*J.artworkStagger,y:40,scale:1});return"detail"===e.enter?p++:"figure"!==e.enter&&"sun"!==e.enter&&f++,(0,b.jsx)("div",{"data-piece":a,className:A("lm-enter absolute",s&&"hidden sm:block"),style:{left:e2(n.x,m),top:e2(n.y,x),width:e2(n.w,m),rotate:`${n.rotate??0}deg`,transform:n.flip?"scaleX(-1)":void 0,...eU(o)},children:"girl"===a?i.src?(0,b.jsxs)("div",{className:"group pointer-events-auto relative",children:[(0,b.jsx)("img",{src:i.src,alt:i.alt,width:i.width,height:i.height,decoding:"async",className:"block h-auto w-full"}),(0,b.jsx)("img",{src:i.hoverSrc,alt:"",width:i.width,height:i.height,decoding:"async",className:"absolute inset-0 block h-auto w-full opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100"})]}):null:"sun"===a?(0,b.jsx)("div",{className:"lm-piece lm-touchable",children:(0,b.jsx)(e_,{className:"block h-auto w-full overflow-visible",eyesStyle:c})}):(0,b.jsx)("div",{className:A(!e.bare&&["lm-piece",e.wide&&"lm-piece-wide",e.hover&&"lm-touchable"]),children:(0,b.jsx)(l,{className:"block h-auto w-full overflow-visible"})})},a)})]})})},e6=()=>(0,b.jsxs)("section",{id:"top",className:"lm-card lm-grain bg-lm-card font-lm-sans text-lm-ink relative isolate flex w-full flex-col overflow-hidden antialiased",children:[(0,b.jsx)(eJ,{}),(0,b.jsx)(e0,{}),(0,b.jsx)(e4,{})]}),e3=`/* Theme tokens of the block (its @theme), scoped to the component */
[data-slot='brusha'],
.lm-card {
  --color-lm-card: #f8f6f1;
  --color-lm-ink: #121212;
  --color-lm-body: #4a4a48;
  /* Forest green, matching the meadow (the original block used coral #d24b3e / #b93f33) */
  --color-lm-primary: #2f6b44;
  --color-lm-primary-deep: #1f4d33;

  --font-lm-display: 'Archivo', 'Arial Black', ui-sans-serif, system-ui, sans-serif;
  --font-lm-sans: 'Figtree', ui-sans-serif, system-ui, sans-serif;
}

/* The utilities the block's @theme generated (bg-lm-card, text-lm-ink, font-lm-sans, ...), defined here because the host's Tailwind does not know these tokens */
@layer utilities {
  .border-lm-ink\\/10 {
    border-color: color-mix(in srgb, #121212 10%, transparent);
    @supports (color: color-mix(in lab, red, red)) {
      border-color: color-mix(in oklab, var(--color-lm-ink) 10%, transparent);
    }
  }
  .border-lm-ink\\/15 {
    border-color: color-mix(in srgb, #121212 15%, transparent);
    @supports (color: color-mix(in lab, red, red)) {
      border-color: color-mix(in oklab, var(--color-lm-ink) 15%, transparent);
    }
  }
  .bg-lm-card {
    background-color: var(--color-lm-card);
  }
  .bg-lm-primary {
    background-color: var(--color-lm-primary);
  }
  .font-lm-sans {
    font-family: var(--font-lm-sans);
  }
  .text-lm-body {
    color: var(--color-lm-body);
  }
  .text-lm-ink {
    color: var(--color-lm-ink);
  }
  @media (hover: hover) {
    .hover\\:text-lm-primary:hover {
      color: var(--color-lm-primary);
    }
  }
  .focus-visible\\:text-lm-primary:focus-visible {
    color: var(--color-lm-primary);
  }
}

/* Text wordmark when no logo image is given */
.lm-text-brand {
  color: var(--color-lm-primary);
  font-family: var(--font-lm-display);
}

/* ---------- Hero ----------
   Full-bleed size container. Every measurement inside is in --u, one layout unit:
   1% of the hero's width, so type, spacing and artwork scale together like the
   reference. (Custom properties resolve where they're used, so cqw here still
   measures this container.) */
.lm-card {
  container-type: inline-size;
  --u: 1cqw;
  min-height: 100svh;
}

/* Desktop is exactly one screen with no scroll. The layout needs 64 units of
   height (copy ≤ 36u, then a clear gap above the artwork's tallest left-hand
   piece, the sun, which reaches ~22u up from the bottom). On screens wider than
   that proportion the unit follows the height instead (100svh / 64 ≈ 1.5625svh),
   so the copy and the artwork can never collide. */
@media (min-width: 1024px) {
  .lm-card {
    --u: min(1cqw, 1.5625svh);
    height: 100svh;
  }
}

/* One-shot entrance for the copy, nav and artwork: fade in while sliding (and scaling) into place.
   CSS, not motion, so it plays from the first paint instead of waiting for hydration. Each element
   sets --lm-delay, --lm-dur, --lm-y and --lm-s (revealStyle in hero-reveal.tsx). Fill 'backwards':
   nothing lingers once it has played. */
.lm-enter {
  animation: lm-enter var(--lm-dur, 0.75s) cubic-bezier(0.22, 1, 0.36, 1) var(--lm-delay, 0s) backwards;
}

@keyframes lm-enter {
  from {
    opacity: 0;
    translate: 0 var(--lm-y, 16px);
    scale: var(--lm-s, 1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .lm-enter {
    animation: none;
  }
}

/* Paper grain over the card and the artwork: the collage texture without images. */
.lm-grain::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.35 0 0 0 0 0.3 0 0 0 0 0.25 0 0 0 0.55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  mix-blend-mode: multiply;
  opacity: 0.22;
}

.lm-pad-x {
  padding-left: max(20px, calc(2.5 * var(--u)));
  padding-right: max(20px, calc(2.25 * var(--u)));
}

/* Breathing room between the buttons and the artwork on phones. */
.lm-copy {
  padding-bottom: 28px;
}

/* The copy box reaches down over the artwork (its bottom padding keeps the text
   clear of it), so the box itself ignores the pointer and only the real text and
   links take it. Otherwise it would swallow hovers meant for the plants and flowers. */
.lm-copy {
  pointer-events: none;
}

.lm-copy h1,
.lm-copy p,
.lm-copy a {
  pointer-events: auto;
}

/* ---------- Type ---------- */
.lm-headline {
  font-family: var(--font-lm-display);
  font-weight: 800;
  font-stretch: 107%;
  font-size: calc(13cqw - 1px);
  line-height: 0.92;
  letter-spacing: -0.03em;
  text-transform: uppercase;
}

.lm-description {
  font-size: 16px;
  line-height: 1.4;
}

/* ---------- Illustration ----------
   Mobile: the strip sits under the copy, drawn wider than the card and centred on
   the centre of the composition, and the edges crop away.
   From 768px it is pinned to the card's bottom edge at full width. */
.lm-illustration {
  position: relative;
  /* phones: drawn wider than the screen and cropped, centred on the girl, who sits
     at ~45.6% of the strip: margin = 50% − 0.456 \xd7 width */
  width: 240%;
  margin-left: -59.5%;
  margin-top: auto; /* pinned to the bottom of the screen-tall hero */
  aspect-ratio: 1424 / 457;
}

/* Paper texture per piece (defined by LumoraPaperTexture). Per piece rather than on
   the whole strip, so a moving leaf only re-filters its own piece, not everything. */
.lm-piece {
  filter: url(#lumora-paper);
}

/* layers that run far past the frame's edges (ground, grass) get a wider filter region */
.lm-piece.lm-piece-wide {
  filter: url(#lumora-paper-wide);
}

/* The artwork ignores the pointer (so it never blocks the copy or CTAs), except
   the painted shapes of the plants, flowers, star and bird: hover follows their outlines,
   not their boxes. */
.lm-touchable svg * {
  pointer-events: visiblePainted;
}

/* large phones / small tablets: a little less zoom, so the strip isn't too tall */
@media (min-width: 480px) {
  .lm-illustration {
    width: 190%;
    margin-left: -36.6%;
  }
}

@media (min-width: 640px) {
  .lm-illustration {
    width: 165%;
    margin-left: -25.2%;
  }
}

/* short phones: a slightly smaller strip so the hero needs less scrolling */
@media (max-width: 479px) and (max-height: 700px) {
  .lm-illustration {
    width: 210%;
    margin-left: -45.8%;
  }
}

@media (min-width: 768px) {
  .lm-headline {
    font-size: calc(8.8 * var(--u) - 1px);
    line-height: 0.9;
  }

  .lm-description {
    font-size: clamp(15px, calc(1.32 * var(--u)), 21px);
    line-height: 1.25;
  }

  /* The copy column fills the space between the nav and the artwork. */
  .lm-copy {
    padding-left: calc(2 * var(--u));

    /* Reserve the artwork's height (~22u at the sun) plus a 2u gap, and centre
       the copy in what's left: tight screens keep it under the nav, taller ones
       get even space above and below instead of one big hole over the artwork. */
    padding-bottom: calc(24 * var(--u));
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }

  .lm-illustration {
    position: absolute;
    left: 0;
    bottom: 0;
    width: 100%;
    margin: 0;
  }
}

/* Same unit as the copy, centred: full width until the height limit kicks in. */
@media (min-width: 1024px) {
  .lm-illustration {
    left: 50%;
    width: calc(100 * var(--u));
    translate: -50% 0;
  }
}

/* Portrait tablets: a full-width strip would leave the artwork tiny under a tall
   empty page, so draw it 1.5\xd7 wide, cropped and centred on the composition (its centre sits at
   45% of the strip), give the headline more size, and reserve the taller strip. */
@media (min-width: 768px) and (orientation: portrait) {
  .lm-headline {
    font-size: calc(10 * var(--u) - 1px);
  }

  .lm-copy {
    padding-bottom: calc(36 * var(--u));
  }

  .lm-illustration {
    left: -29.8%; /* 175% wide, still centred on the girl */
    width: 175%;
    translate: none;
  }
}

/* ---------- Navigation hover ----------
   Links: the hovered one turns brand primary and an underline draws in from the
   left and leaves to the right; the other links and the logo stay as they are. The nav CTA:
   the brand pill lifts a pixel with a soft shadow and deepens, its arrow turns to ↗,
   and it presses in slightly when clicked. Focus-visible shows the same
   states for keyboard users; hover styles only apply where hover exists. */
.lm-nav-link {
  position: relative;
  display: inline-block;
  padding-block: 4px;
  transition:
    opacity 0.25s ease,
    color 0.25s ease;
}

.lm-nav-link::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 1.5px;
  background: currentColor;
  transform: scaleX(0);
  transform-origin: right;
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}

.lm-nav-link:focus-visible {
  color: var(--color-lm-primary);
}

.lm-nav-link:focus-visible::after {
  transform: scaleX(1);
  transform-origin: left;
}

.lm-nav-logo,
.lm-nav-cta {
  transition:
    opacity 0.25s ease,
    background-color 0.25s ease,
    transform 0.3s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.3s ease;
}

.lm-nav-cta:active {
  transform: scale(0.97);
}

.lm-nav-arrow {
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}

.lm-nav-cta:focus-visible .lm-nav-arrow {
  transform: translateX(2px) rotate(-45deg);
}

@media (hover: hover) {
  /* The hovered link turns brand primary; the underline follows (currentColor). */
  .lm-nav-link:hover {
    color: var(--color-lm-primary);
  }

  .lm-nav-link:hover::after {
    transform: scaleX(1);
    transform-origin: left;
  }

  .lm-nav-cta:hover {
    background-color: var(--color-lm-primary-deep);
    transform: translateY(-1px);
    box-shadow: 0 10px 22px -12px rgb(31 77 51 / 0.65);
  }

  .lm-nav-cta:hover:active {
    transform: translateY(0) scale(0.97);
  }

  .lm-nav-cta:hover .lm-nav-arrow {
    transform: translateX(2px) rotate(-45deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .lm-nav-link::after,
  .lm-nav-arrow,
  .lm-nav-cta {
    transition: none;
  }

  .lm-nav-cta:hover,
  .lm-nav-cta:active {
    transform: none;
  }
}

/* ---------- Primary CTA ----------
   Brand primary fill. Hover: lifts a pixel with a soft primary-tinted shadow,
   deepens, and the arrow turns to ↗ — the same language as the nav button. */
.lm-primary-cta {
  transition:
    background-color 0.25s ease,
    transform 0.3s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.3s ease;
}

.lm-primary-cta:active {
  transform: scale(0.97);
}

.lm-primary-arrow {
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}

.lm-primary-cta:focus-visible .lm-primary-arrow {
  transform: translateX(2px) rotate(-45deg);
}

@media (hover: hover) {
  .lm-primary-cta:hover {
    background-color: var(--color-lm-primary-deep);
    transform: translateY(-1px);
    box-shadow: 0 12px 26px -12px rgb(31 77 51 / 0.65);
  }

  .lm-primary-cta:hover:active {
    transform: translateY(0) scale(0.97);
  }

  .lm-primary-cta:hover .lm-primary-arrow {
    transform: translateX(2px) rotate(-45deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .lm-primary-cta,
  .lm-primary-arrow {
    transition: none;
  }

  .lm-primary-cta:hover,
  .lm-primary-cta:active {
    transform: none;
  }
}
`,e5={src:"",alt:"",width:1,height:1},e8=({brand:e="",logo:t,girl:r,navLinks:a=[],copy:l={headline:[],description:[],primaryCta:{label:"",href:"#"}},reducedMotion:i,className:s})=>{let n={BRAND:e,GIRL:r??{...e5,hoverSrc:""},LOGO:t??e5,NAV_LINKS:a,COPY:l,REDUCED:i};return(0,b.jsx)(ea.Provider,{value:n,children:(0,b.jsxs)(E.F,{features:T.l,children:[(0,b.jsx)("style",{children:e3}),(0,b.jsx)("div",{"data-slot":"brusha",className:s,style:e7,children:(0,b.jsx)(e6,{})})]})})},e7={width:"100%"};function e9(){return(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)(C.Q9,{}),(0,b.jsx)(e8,{brand:"CUNY Major Quiz",copy:{headline:["Find your","CUNY major"],description:["Can’t figure out what to major in at CUNY?","Most “major quizzes” ask the same fixed questions and give vague answers.","This one adapts to you, one question at a time."],primaryCta:{label:"Start Quiz",href:"/interests-quiz/quiz/"}}}),(0,b.jsx)("main",{className:"relative z-10 p-4 md:p-8 py-16 md:py-20",children:(0,b.jsx)($.A,{maxWidth:"4xl",children:(0,b.jsx)(k.P.div,{initial:{opacity:0,y:20},whileInView:{opacity:1,y:0},viewport:{once:!0,amount:.2},transition:{duration:.6},children:(0,b.jsxs)(C.jf,{variant:"strong",children:[(0,b.jsx)("h2",{className:"text-2xl font-semibold mb-6",children:"Why This Quiz Is Different"}),(0,b.jsxs)("div",{className:"space-y-5 text-gray-300 text-sm leading-relaxed text-left",children:[(0,b.jsxs)("div",{children:[(0,b.jsx)("p",{className:"font-semibold text-white mb-1",children:"Built for CUNY"}),(0,b.jsx)("p",{children:"Most quizzes recommend broad fields like “business” or “science.” This system evaluates specific majors and interdisciplinary programs offered across CUNY's colleges, helping you explore options that exist here."})]}),(0,b.jsxs)("div",{children:[(0,b.jsx)("p",{className:"font-semibold text-white mb-1",children:"Adaptive Questioning"}),(0,b.jsx)("p",{children:"The quiz pulls from a large bank of questions and dynamically chooses the most informative next question based on your previous answers. That means shorter quizzes and more precise results. Quizzes end early if the algorithm is confident!"})]}),(0,b.jsxs)("div",{children:[(0,b.jsx)("p",{className:"font-semibold text-white mb-1",children:"Information-Theoretic Design"}),(0,b.jsx)("p",{children:"Behind the scenes, the system models your responses probabilistically and uses Shannon entropy and Bayesian updating to reduce uncertainty about your best-fit major."})]})]})]})})})})]})}},59652:(e,t,r)=>{Promise.resolve().then(r.bind(r,51101))}},e=>{e.O(0,[703,19,383,632,490,358],()=>e(e.s=59652)),_N_E=e.O()}]);