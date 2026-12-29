function updateSimChipsUI(){document.querySelectorAll("#sim-chips .chip-btn").forEach(b=>{b.classList.toggle("active",b.dataset.sim===simMode)})}function fmtClock(minOfDay){const h=Math.floor(minOfDay/60)%24,m=minOfDay%60;return String(h).padStart(2,"0")+":"+String(m).padStart(2,"0")}function pickNextStop(pos){const tl=TIMELINES[planKey];let baseIdx=0;if(!pos)baseIdx=0;else if(haversineKm(pos.lat,pos.lng,30.6615,104.0772)>50)baseIdx=pos.day===3&&pos.minOfDay>=660?tl.length-1:0;else{const effDay=pos.day||2;let found=tl.findIndex(item=>item.day>effDay||item.day===effDay&&item.end>pos.minOfDay);found===-1&&(found=tl.length-1);const curPoi=getPoi(tl[found].poiId);haversineKm(pos.lat,pos.lng,curPoi.lat,curPoi.lng)<.35&&found<tl.length-1&&(found+=1),baseIdx=found}const idx=(baseIdx+manualNextOffset+tl.length)%tl.length;return{item:tl[idx],idx,total:tl.length}}function buildSmartAdvice(pos,nearestPoi,nearestKm,nextItem,nextPoi,nextKm,eta){const list=[],distCd=pos?haversineKm(pos.lat,pos.lng,30.6615,104.0772):null;if(!pos)return list.push({type:"ok",ico:"1",t:"已接入高德实时路况 · 点定位或模拟场景体验",d:"开启定位后会实时解析你所在的精确街道，用高德驾车/步行/地铁算路画出贴路路线，并在 1/3 自动紧盯 19:30 回汉中死线。"}),list.push({type:"urgent",ico:"!",t:"行前必盯：熊猫票 + 电联宜必思 + 烤匠线上取号",d:"1/2 熊猫基地 3 张上午票需确认已买（科技馆免抢）；12/29 先电联宜必思(028-61316000)确认免费停车；1/2 下午 16:30 务必线上取烤匠号！详情点底部「提醒」查看完整时间线。"}),list.push({type:"warn",ico:"车",t:"汉中 ⇄ 成都冬季自驾提示",d:"G5 秦巴山区清晨/夜间桥面易有暗冰团雾，出发前换防冻玻璃水、查胎压与 ETC，1/1 尽量趁白天翻山。"}),list;if(distCd>50){const distHz=haversineKm(pos.lat,pos.lng,HANZHONG.lat,HANZHONG.lng),hwyKm=eta.realDriveDistKm?Math.round(eta.realDriveDistKm):Math.round(distCd*1.3),hwyTimeStr=eta.isReal?fmtMin(eta.taxiMin):(hwyKm/78).toFixed(1)+" 小时";return list.push({type:"ok",ico:"路",t:distHz<45?"你目前在汉中附近，距成都宜必思公路约 "+hwyKm+" km":"当前距成都宜必思公路约 "+hwyKm+" km",d:`${eta.isReal?"高德实时路况预计车程 ":"估算车程约 "}${hwyTimeStr}（高速费约 ¥${eta.tolls||215}）。快进成都前 1 小时，记得让副驾在大众点评提前取五里关/蜀九香火锅的号！`}),list.push({type:"warn",ico:"停",t:"到店即停：宜必思暑袜北三街 20 号",d:"酒店自带停车场与充电桩，办入住时在前台登记车牌享免费停车，之后两天市区全靠步行+打车，不碰方向盘喝酒更痛快。"}),list.push({type:"urgent",ico:"票",t:"核对 3 人身份证原件与熊猫基地预约",d:"熊猫基地须刷身份证原件入园（科技馆仅门口拍照免票）；3 人带上驾驶证方便 G5 返程轮流开。"}),list}const hour=Math.floor(pos.minOfDay/60);if(pos.day===3){const hrsLeft=((1170-pos.minOfDay)/60).toFixed(1),needLeaveMin=690-pos.minOfDay;list.push({type:needLeaveMin<=30?"urgent":"warn",ico:"返",t:needLeaveMin>0?`距 19:30 到汉中还剩 ${hrsLeft} 小时 · 建议 ${fmtMin(needLeaveMin)} 内发车`:"已过 11:30 推荐发车点！请尽快回宜必思取车上 G5",d:`已联动高德 G5 实时路况${eta.isReal?"（当前开回汉中约 "+eta.altText+"，另预留 35 分钟服务区休整）":"（按元旦返程 6.5–7.5 小时估算）"}，最晚不超过 12:00 发车才能稳稳卡在 19:30 前抵汉中。`}),list.push({type:"ok",ico:"礼",t:"发车前检查：伴手礼 + 咖啡 + 醒酒状态",d:"确认首棒司机已充分休息且满 12 小时醒酒；顺路在华兴街买杯热美式和路餐，乔一乔真空兔头记得装后备箱，别绕去望平街耽误出城。"})}if(nearestPoi.id==="panda"&&nearestKm<2.5)list.push({type:"urgent",ico:"号",t:"出熊猫基地前立刻手机取「马旺子」的号！",d:`西门打车回太古里${eta.isReal?"当前实测约 "+eta.taxiMin+" 分钟":"约 25–30 分钟"}（3人拼车人均约 ¥${Math.ceil(eta.taxiFare/3)}），提前取号下车直接吃毛血旺和甜烧白。`}),list.push({type:"ok",ico:"糕",t:"午饭后顺路打包「高记兴隆蛋烘糕」",d:"从马旺子回宜必思经过红星路一段正好路过高记，买青椒火腿 + 肉松沙拉趁热吃。"});else if(nearestPoi.id==="scimuseum"&&nearestKm<1)list.push({type:"ok",ico:"茶",t:"科技馆门口拍完照，步行 10 分钟去「鹤鸣茶社」喝茶采耳！",d:"往西走 850 米就是人民公园百年老茶馆，点碧潭飘雪/三花盖碗茶 + 采耳（¥30–50），出太阳坐湖边、阴天进室内雅座。"});else if(nearestPoi.id==="heming"&&nearestKm<.8)list.push({type:"ok",ico:"糕",t:"喝茶采耳小贴士 + 下一站 600m 吃「贺记蛋烘糕」",d:"盖碗茶续水只需把茶盖斜靠碗边即可！喝完往南步行 8 分钟直达文庙西街贺记总店，甜咸双拼趁热吃最绝。"});else if(hour>=20||hour<2){const nearbyBars=POIS.filter(p=>p.cat==="bar").map(b=>({b,km:haversineKm(pos.lat,pos.lng,b.lat,b.lng)})).sort((a,b)=>a.km-b.km).slice(0,2);list.push({type:"ok",ico:"酒",t:`微醺时段：离你最近的好酒是「${nearbyBars[0].b.short}」(${fmtDist(nearbyBars[0].km)})`,d:`备选转场「${nearbyBars[1].b.short}」(${fmtDist(nearbyBars[1].km)})。现在喝完直接步行或起步价打车回宜必思，车停酒店绝对不动！`}),pos.day===2?list.push({type:"urgent",ico:"醒",t:"明天 11:30 发车红线：首棒司机 23:00 前停杯",d:"明天要在 19:30 前开回汉中，1/2 晚首棒司机务必 23:00 前停杯或喝无酒精特调，留足 12 小时完全代谢。"}):list.push({type:"warn",ico:"兔",t:"夜宵彩蛋：现在可以闪送「乔一乔兔头」回房",d:"下单麻辣 + 怪味兔头配干锅鸭唇送到宜必思，喝完回三人间正好当宵夜。"})}else hour>=17&&hour<20&&list.push({type:"urgent",ico:"号",t:"正值晚饭高峰，先线上取号再出门！",d:`下一站「${nextPoi.name}」${eta.best==="walk"?"步行约 "+eta.walkMin+" 分钟":"当前驾车约 "+eta.taxiMin+" 分钟"}。建议现在就在大众点评取号，到店直接坐。`});if(nextPoi.id!=="hanzhong"){let modeAdvice="";nextPoi.id==="qiaoyiqiao"?modeAdvice=`去双流乔一乔总店强烈建议坐地铁${eta.transitSummary?"（"+eta.transitSummary+"，约 "+eta.metroMin+" 分钟）":" 3 号线直达东升站"}不堵车，或在宜必思点同城闪送省 2 小时来回。`:eta.best==="walk"?modeAdvice=`实际步行约 ${fmtDist(eta.realWalkDistKm||eta.roadKm)}（${eta.walkMin} 分钟），散步过去最舒服，比打车等红灯还快。`:modeAdvice=`实际路程约 ${fmtDist(eta.realDriveDistKm||eta.roadKm)}，3 个人直接打车最划算（${eta.isReal?"高德实时 ":"预计 "}${eta.taxiMin} 分钟，车费约 ¥${eta.taxiFare}，人均仅 ¥${Math.ceil(eta.taxiFare/3)}）。`,list.push({type:"ok",ico:"行",t:"前往下一站交通建议",d:modeAdvice})}return list.slice(0,4)}function renderHereView(){const pos=getActivePosition();document.getElementById("here-plan-tag").textContent=`当前按方案${planKey}推算`;let geoAddr="";if(pos){const gKey=coordKey(pos.lat,pos.lng);pos.addr?geoAddr=pos.addr:geocodeCache[gKey]&&geocodeCache[gKey].shortAddr?geoAddr=geocodeCache[gKey].shortAddr:geocodeCache[gKey]||fetchReverseGeocode(pos.lat,pos.lng,geo=>{geo.shortAddr&&activeTab==="here"&&renderHereView()})}let nearest=POIS[0],nearestKm=0;if(pos){const sorted=POIS.map(p=>({p,km:haversineKm(pos.lat,pos.lng,p.lat,p.lng)})).sort((a,b)=>a.km-b.km);nearest=sorted[0].p,nearestKm=sorted[0].km}const hero=document.getElementById("here-hero");let badgeDot="idle",badgeTxt="尚未定位 · 高德引擎就绪",placeTitle="点击下方按钮，获取你的实时位置",placeMeta="高德实时路况算路 + 精确街道定位，点下方 5 个模拟场景也能提前看真实贴路路线。";if(liveLocStatus==="loading"&&simMode==="live")badgeDot="sim",badgeTxt="正在获取高德高精度定位...",placeTitle="正在连接定位服务",placeMeta="如浏览器弹窗询问位置权限，请点「允许」；微信里也支持直接授权。";else if(pos){const distCd=haversineKm(pos.lat,pos.lng,30.6615,104.0772);badgeDot=pos.isSim?"sim":"live",badgeTxt=pos.isSim?`${pos.label}`:`实时定位成功 · 精度 ±${pos.acc}m · ${fmtClock(pos.minOfDay)}`,distCd<=50?(placeTitle=nearestKm<.2?`就在「${nearest.short}」旁（${Math.round(nearestKm*1e3)}米）`:`靠近「${nearest.short}」（约 ${fmtDist(nearestKm)}）`,placeMeta=pos.isSim?`${pos.note}${geoAddr?" · "+geoAddr:" · "+nearest.area}`:`${geoAddr||nearest.area} · ${pos.lat.toFixed(4)}, ${pos.lng.toFixed(4)}`):(placeTitle=haversineKm(pos.lat,pos.lng,HANZHONG.lat,HANZHONG.lng)<45?`你在汉中附近（${geoAddr||"距成都约 "+Math.round(distCd*1.3)+" km"}）`:geoAddr?`当前位于：${geoAddr}`:`你目前不在成都市区（距宜必思 ${fmtDist(distCd)}）`,placeMeta="已用高德实时路况计算高速耗时；点下面任意「模拟场景」也可提前体验成都市内贴路导航~")}else liveLocStatus==="error"&&(badgeDot="idle",badgeTxt="定位未开启",placeTitle="暂时没拿到手机定位",placeMeta=liveLocErr);hero.innerHTML=`
        <div class="here-top">
          <span class="here-loc-badge"><i class="live-dot ${badgeDot}"></i>${badgeTxt}</span>
          <svg width="30" height="30" viewBox="0 0 32 32" class="walker-bob" style="flex-shrink:0;" xmlns="http://www.w3.org/2000/svg">
            <circle cx="16" cy="11" r="6.5" fill="#FFF7ED" stroke="#FFFFFF" stroke-width="1.4"/>
            <path d="M10 10.5 Q16 4 22 10.5" fill="#1E293B"/>
            <circle cx="14" cy="11.5" r="1" fill="#1E293B"/>
            <circle cx="18" cy="11.5" r="1" fill="#1E293B"/>
            <rect x="10.5" y="17" width="11" height="3.8" rx="1.9" fill="#FB7185"/>
            <path d="M11 20.8 Q16 19.6 21 20.8 L22 28 H10 Z" fill="#14B8A6"/>
          </svg>
        </div>
        <div class="here-place">${placeTitle}</div>
        <div class="here-meta">${placeMeta}</div>
        <div class="here-btn-row">
          <button class="here-cta" id="btn-here-locate">${liveLocStatus==="loading"?"定位中...":liveLoc&&simMode==="live"?"刷新当前实时定位":"获取当前实时定位"}</button>
          <button class="here-cta ghost" id="btn-here-onmap">打开全屏大地图</button>
        </div>
      `,document.getElementById("btn-here-locate").addEventListener("click",()=>requestLiveLocation()),document.getElementById("btn-here-onmap").addEventListener("click",()=>{const curPos=getActivePosition();curPos?(switchTab("map"),setTimeout(()=>{amapMain&&(updateAMapMainUserMarker(),amapMain.setZoomAndCenter(15,toAMapLL(curPos.lat,curPos.lng),!1))},150)):requestLiveLocation(loc=>{switchTab("map"),setTimeout(()=>{amapMain&&amapMain.setZoomAndCenter(15,toAMapLL(loc.lat,loc.lng),!1)},150)})});const{item:nextItem,idx:nextIdx,total:totalStops}=pickNextStop(pos),nextPoi=getPoi(nextItem.poiId),isReturn=nextPoi.id==="hanzhong",refLat=pos?pos.lat:30.6615,refLng=pos?pos.lng:104.0772,nextKm=haversineKm(refLat,refLng,nextPoi.lat,nextPoi.lng),rKey=routeCacheKey(refLat,refLng,nextPoi.lat,nextPoi.lng,isReturn);activeHereRouteKey=rKey;const cachedRoute=routeCache[rKey],eta=mergeEtaWithReal(estimateTravel(nextKm,isReturn),cachedRoute,isReturn);!cachedRoute&&nextKm>=.06&&fetchRealRoutes(refLat,refLng,nextPoi.lat,nextPoi.lng,isReturn,(rec,k)=>{k===activeHereRouteKey&&activeTab==="here"&&renderHereView()});const activeDrawMode=isReturn?"taxi":hereRouteMode==="auto"?eta.best:hereRouteMode;let etaHtml="";if(isReturn){const slack=(pos&&pos.day===3?1170-pos.minOfDay:480)-eta.taxiMin;etaHtml=`
          <div class="eta-grid">
            <div class="eta-box selected-route" data-rmode="taxi">
              <div class="eta-k">G5 实时驾车</div>
              <div class="eta-v">${eta.altText}</div>
              <div class="eta-s">${eta.altSub}</div>
            </div>
            <div class="eta-box" data-rmode="taxi">
              <div class="eta-k">高速过路费</div>
              <div class="eta-v">¥${eta.tolls||215}</div>
              <div class="eta-s">${eta.isReal?"高德高速计费":"单程约460km"}</div>
            </div>
            <div class="eta-box ${slack<45?"":"best"}" data-rmode="taxi">
              <div class="eta-k">19:30 余量</div>
              <div class="eta-v">${slack>0?fmtMin(slack):"紧张"}</div>
              <div class="eta-s">${slack>45?"含35分休整":"请尽快发车"}</div>
            </div>
          </div>
        `}else etaHtml=`
          <div class="eta-grid">
            <div class="eta-box ${activeDrawMode==="walk"?"selected-route":eta.best==="walk"?"best":""}" data-rmode="walk">
              <div class="eta-k">步行前往</div>
              <div class="eta-v">${fmtMin(eta.walkMin)}</div>
              <div class="eta-s">${eta.realWalkDistKm!=null?fmtDist(eta.realWalkDistKm):fmtDist(eta.roadKm)}${eta.best==="walk"?" · 推荐":""}</div>
            </div>
            <div class="eta-box ${activeDrawMode==="taxi"?"selected-route":eta.best==="taxi"?"best":""}" data-rmode="taxi">
              <div class="eta-k">3人打车</div>
              <div class="eta-v">${fmtMin(eta.taxiMin)}</div>
              <div class="eta-s">约¥${eta.taxiFare} (AA ¥${Math.ceil(eta.taxiFare/3)})</div>
            </div>
            <div class="eta-box ${activeDrawMode==="metro"?"selected-route":eta.best==="metro"?"best":""}" data-rmode="metro">
              <div class="eta-k">地铁/公交</div>
              <div class="eta-v">${fmtMin(eta.metroMin)}</div>
              <div class="eta-s">${eta.transitSummary?eta.transitSummary:eta.best==="metro"?"不堵车推荐":"点击看方案"}</div>
            </div>
          </div>
        `;const distHeaderStr=eta.realDriveDistKm!=null?`高德实测路程 <strong>${fmtDist(activeDrawMode==="walk"&&eta.realWalkDistKm!=null?eta.realWalkDistKm:eta.realDriveDistKm)}</strong>`:`${pos?"距你当前位置":"距宜必思参考"}直线 <strong>${fmtDist(nextKm)}</strong>`,nextCard=document.getElementById("here-next-card");nextCard.innerHTML=`
        <div class="card card-pad">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;flex-wrap:wrap;">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span class="pill ok">下一站 (${nextIdx+1}/${totalStops}) · ${nextItem.timeStr}</span>
              <span class="route-src-badge ${eta.isReal?"live":"est"}">${eta.isReal?"高德实时路况":cachedRoute&&cachedRoute.loading?"高德算路中...":"公式估算"}</span>
            </div>
            <button class="btn-mini" id="btn-skip-next" style="min-height:28px;padding:4px 8px;font-size:11.5px;">换下一站 →</button>
          </div>
          <div style="font-size:17px;font-weight:800;color:var(--slate-900);line-height:1.3;">${nextItem.label}</div>
          <div style="font-size:12.5px;color:var(--slate-500);margin-top:3px;">
            ${distHeaderStr} · ${nextPoi.area}
          </div>
          ${etaHtml}
          <div class="p-actions">
            <a class="btn-mini primary" href="${amapNavUrl(nextPoi.lng,nextPoi.lat,nextPoi.name,isReturn?"car":activeDrawMode==="walk"?"walk":activeDrawMode==="metro"?"bus":"car")}" target="_blank" rel="noopener">高德导航去下一站 ↗</a>
            ${isReturn?'<button class="btn-mini" data-copy="陕西省汉中市">复制汉中终点</button>':'<button class="btn-mini" id="btn-next-onmap">大图看路线</button>'}
          </div>
        </div>
      `,bindCopyButtons(nextCard),document.getElementById("btn-skip-next").addEventListener("click",()=>{manualNextOffset+=1,hereRouteMode="auto",renderHereView()}),nextCard.querySelectorAll("[data-rmode]").forEach(box=>{box.addEventListener("click",()=>{hereRouteMode=box.dataset.rmode,renderHereView()})});const mapBtn=document.getElementById("btn-next-onmap");mapBtn&&mapBtn.addEventListener("click",()=>jumpToPoiOnMap(nextPoi.id));const advices=buildSmartAdvice(pos,nearest,nearestKm,nextItem,nextPoi,nextKm,eta);document.getElementById("here-advice-list").innerHTML=advices.map(a=>`
        <div class="advice-item">
          <span class="advice-ico ${a.type==="warn"?"warn":a.type==="urgent"?"urgent":""}">${a.ico}</span>
          <div>
            <div class="advice-t">${a.t}</div>
            <div class="advice-d">${a.d}</div>
          </div>
        </div>
      `).join("");const top4=POIS.map(p=>({p,km:haversineKm(refLat,refLng,p.lat,p.lng)})).sort((a,b)=>a.km-b.km).slice(0,4),nearEl=document.getElementById("here-nearby-list");nearEl.innerHTML=top4.map(({p,km})=>{const e=estimateTravel(km,!1),etaStr=km<.08?"就在身旁":e.best==="walk"?`步${e.walkMin}分`:`打车${e.taxiMin}分`;return`
          <div class="nearby-row">
            <div class="spot-left" style="flex:1;">
              <span class="spot-num" style="background:${p.color};">${p.num}</span>
              <div style="min-width:0;">
                <div class="spot-name">${p.name}</div>
                <div class="spot-sub">${fmtDist(km)} · ${etaStr}</div>
              </div>
            </div>
            <div style="display:flex;gap:6px;flex-shrink:0;">
              <button class="btn-mini" data-jump-poi="${p.id}" style="min-height:30px;padding:4px 8px;">地图</button>
              <a class="btn-mini primary" href="${amapNavUrl(p.lng,p.lat,p.name,e.best==="walk"?"walk":"car")}" target="_blank" rel="noopener" style="min-height:30px;padding:4px 8px;">去这</a>
            </div>
          </div>
        `}).join(""),nearEl.querySelectorAll("[data-jump-poi]").forEach(btn=>{btn.addEventListener("click",()=>jumpToPoiOnMap(btn.dataset.jumpPoi))}),renderHereMiniMap(pos,nextPoi,nextKm,isReturn,cachedRoute,activeDrawMode,eta)}function initHereMiniMap(){hereAMap||typeof AMap>"u"||(hereAMap=new AMap.Map("here-mini-map",{center:toAMapLL(30.6585,104.0785),zoom:14,viewMode:"2D",mapStyle:amapStyleMode==="whitesmoke"?"amap://styles/whitesmoke":"amap://styles/normal",resizeEnable:!0}),hereAMapTraffic=new AMap.TileLayer.Traffic({zIndex:10,autoRefresh:!0,interval:180}),hereAMapTraffic.setMap(hereAMap),hereAMapTrafficOn||hereAMapTraffic.hide())}function fitHereMiniMap(focusOverlays,origLL,km){hereAMap&&(km<.08?hereAMap.setZoomAndCenter(16,origLL,!1):focusOverlays&&focusOverlays.length&&hereAMap.setFitView(focusOverlays,!1,[48,34,36,72],16))}function pickRealPathForMode(realRec,mode){return!realRec||!realRec.ready?{path:null,style:"est"}:mode==="walk"&&realRec.walk&&realRec.walk.path&&realRec.walk.path.length>1?{path:realRec.walk.path,style:"walk"}:mode==="metro"&&realRec.transit&&realRec.transit.path&&realRec.transit.path.length>1?{path:realRec.transit.path,style:"metro"}:realRec.drive&&realRec.drive.path&&realRec.drive.path.length>1?{path:realRec.drive.path,style:"taxi"}:realRec.walk&&realRec.walk.path&&realRec.walk.path.length>1?{path:realRec.walk.path,style:"walk"}:{path:null,style:"est"}}function renderHereMiniMap(pos,nextPoi,nextKm,isReturn,realRec,drawMode,eta){const pill=document.getElementById("here-map-pill"),legend=document.getElementById("here-map-legend"),distEl=document.getElementById("here-map-dist"),nextName=nextPoi.short||(isReturn?"汉中终点":nextPoi.name),picked=pickRealPathForMode(realRec,drawMode),modeNameMap={walk:"步行路线",taxi:isReturn?"G5高速路线":"驾车路线",metro:"地铁公交路线",est:"直连参考"};pos?pill.textContent=(pos.isSim?"模拟位置":"我在这里")+" → "+nextName:pill.textContent="未定位 · 暂以宜必思 → "+nextName,picked.path?legend.textContent=`高德真实${modeNameMap[picked.style]} · 点下方卡片可切换方式`:legend.textContent=pos?"蓝点=我 · 黑框=下一站 · 正在同步高德路线":"点上方按钮定位后，实时路线自动同步到这里";const distVal=picked.style==="walk"&&eta.realWalkDistKm!=null?"实测 "+fmtDist(eta.realWalkDistKm):eta.realDriveDistKm!=null?"实测 "+fmtDist(eta.realDriveDistKm):"直线 "+fmtDist(nextKm);distEl.textContent=distVal,activeTab==="here"&&ensureAMapLoaded(()=>{if(initHereMiniMap(),!hereAMap)return;hereAMapOverlays.length&&(hereAMap.remove(hereAMapOverlays),hereAMapOverlays=[]),hereAMapRouteOverlay&&(hereAMap.remove(hereAMapRouteOverlay),hereAMapRouteOverlay=null);const oLat=pos?pos.lat:30.6615,oLng=pos?pos.lng:104.0772,origLL=toAMapLL(oLat,oLng),nextLL=toAMapLL(nextPoi.lat,nextPoi.lng),inChengdu=haversineKm(oLat,oLng,30.6615,104.0772)<60&&!isReturn,focusOverlays=[];inChengdu&&POIS.forEach(p=>{if(p.id===nextPoi.id||!pos&&p.id==="ibis")return;const m=new AMap.Marker({position:toAMapLL(p.lat,p.lng),anchor:"center",zIndex:60,title:p.short,content:`<div class="here-mini-dot" style="background:${p.color};">${p.num}</div>`});m.on("click",()=>jumpToPoiOnMap(p.id)),hereAMap.add(m),hereAMapOverlays.push(m)});const nextMarker=new AMap.Marker({position:nextLL,anchor:"top-center",offset:new AMap.Pixel(0,-14),zIndex:220,content:`
            <div class="cd-pin selected">
              <div class="cd-pin-dot" style="background:${nextPoi.color||"#0F766E"};">${nextPoi.num||"终"}</div>
              <div class="cd-pin-lbl">下一站 · ${nextName}</div>
            </div>
          `});hereAMap.add(nextMarker),hereAMapOverlays.push(nextMarker),focusOverlays.push(nextMarker);let origMarker;if(pos)origMarker=new AMap.Marker({position:origLL,anchor:"center",zIndex:300,title:pos.isSim?"我在模拟位置":"我在这里",content:buildUserGpsHtml()});else{const ibis=POIS[0];origMarker=new AMap.Marker({position:origLL,anchor:"top-center",offset:new AMap.Pixel(0,-14),zIndex:200,content:`
              <div class="cd-pin">
                <div class="cd-pin-dot" style="background:${ibis.color};">${ibis.num}</div>
                <div class="cd-pin-lbl">${ibis.short}</div>
              </div>
            `})}if(hereAMap.add(origMarker),hereAMapOverlays.push(origMarker),focusOverlays.push(origMarker),nextKm>.08){const lineColors={walk:"#0F766E",taxi:"#2563EB",metro:"#7C3AED",est:pos?"#2563EB":"#0F766E"},hasReal=!!(picked.path&&picked.path.length>1);hereAMapRouteOverlay=new AMap.Polyline({path:hasReal?picked.path:[origLL,nextLL],strokeColor:lineColors[picked.style],strokeWeight:hasReal?5.5:3,strokeOpacity:hasReal?.92:.8,strokeStyle:hasReal&&picked.style!=="walk"?"solid":"dashed",lineJoin:"round",lineCap:"round",showDir:hasReal&&picked.style!=="walk",zIndex:100}),hereAMap.add(hereAMapRouteOverlay),focusOverlays.push(hereAMapRouteOverlay)}setTimeout(()=>{hereAMap&&(hereAMap.resize(),fitHereMiniMap(focusOverlays,origLL,nextKm))},60)},()=>{pill.textContent="离线模式 · 暂无法加载高德地图",legend.textContent="可点底部「地图」→「手绘小人简图」离线查看"})}document.getElementById("btn-hmap-me").addEventListener("click",()=>{const pos=getActivePosition();if(!pos){requestLiveLocation();return}hereAMap&&(hereAMap.resize(),hereAMap.setZoomAndCenter(16,toAMapLL(pos.lat,pos.lng),!1))}),document.getElementById("btn-hmap-traffic").addEventListener("click",function(){hereAMapTrafficOn=!hereAMapTrafficOn,this.classList.toggle("active",hereAMapTrafficOn),hereAMapTraffic&&(hereAMapTrafficOn?hereAMapTraffic.show():hereAMapTraffic.hide()),showToast(hereAMapTrafficOn?"小地图已开启实时路况":"小地图已关闭实时路况")}),document.getElementById("btn-hmap-fit").addEventListener("click",()=>{renderHereView()}),document.getElementById("btn-hmap-full").addEventListener("click",()=>{const pos=getActivePosition(),{item}=pickNextStop(pos);item.poiId==="hanzhong"?switchTab("map"):jumpToPoiOnMap(item.poiId)}),document.querySelectorAll("#sim-chips .chip-btn").forEach(btn=>{btn.addEventListener("click",()=>{const s=btn.dataset.sim;manualNextOffset=0,hereRouteMode="auto",s==="live"?(simMode="live",updateSimChipsUI(),liveLoc?(renderHereView(),amapMain&&updateAMapMainUserMarker()):requestLiveLocation()):(simMode=s,updateSimChipsUI(),renderHereView(),amapMain&&updateAMapMainUserMarker(),showToast("已切换至"+SIM_SCENES[s].name))})});function renderPlan(){const d=PLANS[planKey][dayIdx],box=document.getElementById("plan-render");box.innerHTML=`
        <div class="card">
          <div class="day-banner">
            <div>
              <div class="day-banner-title">${d.title}</div>
              <div class="day-banner-sub">${d.sub}</div>
            </div>
            ${DAY_ART[dayIdx]}
          </div>
          ${d.stops.map(s=>{let desc=s.desc||"",tip=s.tip||"",pandaSw="";s.isPanda&&(desc=PANDA_MODES[pandaMode].desc,tip=PANDA_MODES[pandaMode].tip,pandaSw=`
                <div class="seg-grid" style="margin:6px 0 8px;">
                  <button class="seg-btn ${pandaMode==="west"?"active":""}" data-pm="west" style="font-size:12px;padding:6px 4px;min-height:32px;">西门休闲版（推荐）</button>
                  <button class="seg-btn ${pandaMode==="south"?"active":""}" data-pm="south" style="font-size:12px;padding:6px 4px;min-height:32px;">南门追花花版</button>
                </div>
              `);const actions=s.copy||s.nav||s.poiId?`
              <div class="stop-actions">
                ${s.poiId?`<button class="btn-mini primary" data-jump-poi="${s.poiId}">在地图查看</button>`:""}
                ${s.copy?`<button class="btn-mini" data-copy="${s.copy}">复制地址</button>`:""}
                ${s.nav?`<a class="btn-mini" href="${amapUrl(s.nav)}" target="_blank" rel="noopener">高德搜索 ↗</a>`:""}
              </div>
            `:"";return`
              <div class="stop-item">
                <div class="stop-meta">
                  <span class="stop-time">${s.time}</span>
                  <span class="pill ${s.badge[1]}">${s.badge[0]}</span>
                </div>
                <div class="stop-title">${s.title}</div>
                ${pandaSw}
                <div class="stop-desc">${desc}</div>
                ${tip?`<div class="stop-tip ${s.warn?"warn":""}">${tip}</div>`:""}
                ${actions}
              </div>
            `}).join("")}
        </div>
      `,box.querySelectorAll("[data-pm]").forEach(b=>{b.addEventListener("click",()=>{pandaMode=b.dataset.pm,renderPlan()})}),box.querySelectorAll("[data-jump-poi]").forEach(b=>{b.addEventListener("click",()=>jumpToPoiOnMap(b.dataset.jumpPoi))}),bindCopyButtons(box)}document.querySelectorAll("#plan-toggle .seg-btn").forEach(btn=>{btn.addEventListener("click",()=>{planKey=btn.dataset.plan,manualNextOffset=0,document.querySelectorAll("#plan-toggle .seg-btn").forEach(b=>b.classList.toggle("active",b===btn)),renderPlan(),activeTab==="here"&&renderHereView()})}),document.querySelectorAll("#day-toggle .seg-btn").forEach(btn=>{btn.addEventListener("click",()=>{dayIdx=Number(btn.dataset.day),document.querySelectorAll("#day-toggle .seg-btn").forEach(b=>b.classList.toggle("active",b===btn)),renderPlan()})});function visualW(str){let w=0;for(const ch of str)w+=ch.charCodeAt(0)>255?11.4:6.6;return Math.ceil(w)+14}const WALKER_SVG=`
      <g class="walker-bob">
        <g transform="translate(0, -24)">
          <rect id="walker-bubble-bg" x="-26" y="-12" width="52" height="16" rx="8" fill="#0F172A"/>
          <path d="M-3 4 L0 8 L3 4 Z" fill="#0F172A"/>
          <text id="walker-bubble-txt" x="0" y="-1" text-anchor="middle" font-size="8.5" font-weight="600" fill="#FFFFFF">出发啦!</text>
        </g>
        <ellipse cx="0" cy="14" rx="8" ry="2.8" fill="#0F172A" opacity="0.16"/>
        <path d="M-3 9 L-4.5 13.5 M3 9 L4.5 13.5" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round"/>
        <rect x="-10" y="1" width="4.5" height="7" rx="2" fill="#B45309"/>
        <path d="M-6.5 1 Q0 -1 6.5 1 L7.5 9.5 Q0 11 -7.5 9.5 Z" fill="#0F766E"/>
        <rect x="-6.5" y="-1.5" width="13" height="3.2" rx="1.6" fill="#E11D48"/>
        <path d="M3.5 1 L6.5 5.5" stroke="#E11D48" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="0" cy="-7" r="6.8" fill="#FFF7ED" stroke="#1E293B" stroke-width="1.4"/>
        <path d="M-6.8 -8.2 Q0 -15.5 6.8 -8.2 Q3 -10.5 0 -10.2 Q-3 -10.5 -6.8 -8.2 Z" fill="#1E293B"/>
        <circle cx="-2.4" cy="-6.8" r="1.1" fill="#1E293B"/>
        <circle cx="2.4" cy="-6.8" r="1.1" fill="#1E293B"/>
        <circle cx="-4.3" cy="-5.2" r="1.3" fill="#FDA4AF"/>
        <circle cx="4.3" cy="-5.2" r="1.3" fill="#FDA4AF"/>
        <path d="M-1.4 -4.4 Q0 -3.2 1.4 -4.4" fill="none" stroke="#1E293B" stroke-width="1.1" stroke-linecap="round"/>
      </g>
    `;function buildSvgMapCanvas(){const nodes=MAPS[mapKey].nodes;let bg="";mapKey==="core"?bg=`
          <line x1="16" y1="86" x2="344" y2="86" stroke="#E2E8F0" stroke-width="7" stroke-linecap="round"/>
          <line x1="16" y1="188" x2="344" y2="188" stroke="#E2E8F0" stroke-width="7" stroke-linecap="round"/>
          <line x1="72" y1="18" x2="72" y2="296" stroke="#E2E8F0" stroke-width="6" stroke-linecap="round"/>
          <line x1="212" y1="18" x2="212" y2="296" stroke="#E2E8F0" stroke-width="7" stroke-linecap="round"/>
          <line x1="296" y1="18" x2="296" y2="296" stroke="#E2E8F0" stroke-width="5" stroke-linecap="round"/>
          <text x="18" y="79" font-size="9.5" fill="#94A3B8">总府路</text>
          <text x="18" y="181" font-size="9.5" fill="#94A3B8">东大街</text>
          <text x="72" y="13" text-anchor="middle" font-size="9.5" fill="#94A3B8">暑袜街</text>
          <text x="212" y="13" text-anchor="middle" font-size="9.5" fill="#94A3B8">红星路/太古里</text>
          <text x="296" y="13" text-anchor="middle" font-size="9.5" fill="#94A3B8">镗钯街</text>
          <path d="M 14 306 Q 180 298 346 308" fill="none" stroke="#DBEAFE" stroke-width="11" stroke-linecap="round"/>
          <text x="180" y="310" text-anchor="middle" font-size="9.5" fill="#64748B">锦江 · 府南河</text>
          <circle cx="72" cy="46" r="24" fill="#0F766E" fill-opacity="0.08" stroke="#0F766E" stroke-opacity="0.32" stroke-dasharray="3 3"/>
        `:bg=`
          <g transform="translate(206, 10)">
            <rect x="0" y="0" width="142" height="20" rx="10" fill="#F1F5F9" stroke="#CBD5E1"/>
            <text x="78" y="13.5" text-anchor="middle" font-size="9.5" font-weight="600" fill="#334155">G5 汉中方向 460km</text>
            <g transform="translate(10, 4)">
              <rect x="1" y="5" width="13" height="5.5" rx="2" fill="#0F766E"/>
              <path d="M3.5 5 L5 2 L10.5 2 L12 5 Z" fill="#0D9488"/>
              <circle cx="4" cy="11" r="1.6" fill="#1E293B"/>
              <circle cx="11" cy="11" r="1.6" fill="#1E293B"/>
            </g>
          </g>
          <ellipse cx="186" cy="166" rx="146" ry="116" fill="none" stroke="#E2E8F0" stroke-dasharray="4 4"/>
          <path d="M 20 72 C 110 92, 210 120, 278 148 C 308 164, 314 230, 344 294" fill="none" stroke="#DBEAFE" stroke-width="10" stroke-linecap="round"/>
          <path d="M 206 138 Q 240 94 270 62" fill="none" stroke="#0F766E" stroke-width="1.5" stroke-dasharray="4 4" opacity="0.5"/>
          <line x1="178" y1="150" x2="94" y2="128" stroke="#64748B" stroke-width="1.3" stroke-dasharray="3 3" opacity="0.5"/>
          <line x1="210" y1="152" x2="292" y2="147" stroke="#64748B" stroke-width="1.3" stroke-dasharray="3 3" opacity="0.5"/>
          <path d="M 180 170 Q 146 244 88 282" fill="none" stroke="#94A3B8" stroke-width="1.3" stroke-dasharray="3 3" opacity="0.5"/>
          <g transform="translate(278, 86)" class="float-slow">
            <circle cx="-5.5" cy="-5.5" r="2.6" fill="#1E293B"/>
            <circle cx="5.5" cy="-5.5" r="2.6" fill="#1E293B"/>
            <circle cx="0" cy="0" r="7" fill="#FFFFFF" stroke="#1E293B" stroke-width="1.2"/>
            <circle cx="-2.4" cy="-0.5" r="1.6" fill="#1E293B"/>
            <circle cx="2.4" cy="-0.5" r="1.6" fill="#1E293B"/>
            <circle cx="-2.1" cy="-1" r="0.5" fill="#FFF"/>
            <circle cx="2.1" cy="-1" r="0.5" fill="#FFF"/>
            <circle cx="-4.2" cy="1.8" r="1.1" fill="#FDA4AF"/>
            <circle cx="4.2" cy="1.8" r="1.1" fill="#FDA4AF"/>
            <ellipse cx="0" cy="1.2" rx="1.1" ry="0.7" fill="#1E293B"/>
          </g>
        `;const pins=nodes.map(n=>{const w=Math.max(46,visualW(n.label));let rx=n.lx-w/2;n.an==="start"&&(rx=n.lx),n.an==="end"&&(rx=n.lx-w);const ry=n.ly-11,tx=rx+w/2;return`
          <g class="svg-node" data-mid="${n.id}">
            <circle class="pin-halo" cx="${n.x}" cy="${n.y}" r="20" fill="${n.color}" fill-opacity="0"/>
            <circle cx="${n.x}" cy="${n.y}" r="13" fill="${n.color}" stroke="#FFFFFF" stroke-width="2.2"/>
            <text x="${n.x}" y="${n.y+4}" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">${n.num}</text>
            <rect class="pin-rect" x="${rx}" y="${ry}" width="${w}" height="22" rx="6" fill="#FFFFFF" stroke="#CBD5E1"/>
            <text class="pin-txt" x="${tx}" y="${n.ly+4}" text-anchor="middle" font-size="11" font-weight="600" fill="#0F172A">${n.label}</text>
          </g>
        `}).join(""),svg=document.getElementById("map-svg");svg.innerHTML=`
        ${bg}
        <path id="active-trail" d="" fill="none" stroke="#0F766E" stroke-width="2.2" stroke-dasharray="4 4" class="trail-anim" opacity="0.85"/>
        ${pins}
        <g id="map-walker" style="transform: translate(${nodes[0].wx}px, ${nodes[0].wy}px);">${WALKER_SVG}</g>
      `,svg.querySelectorAll(".svg-node").forEach(el=>{el.addEventListener("click",()=>{selectedMapId=el.dataset.mid,updateSvgMapSelection()})}),builtMapKey=mapKey}function updateSvgMapSelection(){const cfg=MAPS[mapKey],nodes=cfg.nodes;nodes.some(n=>n.id===selectedMapId)||(selectedMapId=nodes[0].id);const sel=nodes.find(n=>n.id===selectedMapId)||nodes[0];document.getElementById("map-svg").querySelectorAll(".svg-node").forEach(el=>{const isSel=el.dataset.mid===sel.id;el.querySelector(".pin-halo").setAttribute("fill-opacity",isSel?"0.22":"0"),el.querySelector(".pin-rect").setAttribute("fill",isSel?"#0F172A":"#FFFFFF"),el.querySelector(".pin-rect").setAttribute("stroke",isSel?"#0F172A":"#CBD5E1"),el.querySelector(".pin-txt").setAttribute("fill",isSel?"#FFFFFF":"#0F172A")});const trail=document.getElementById("active-trail");if(sel.x===cfg.origin.x&&sel.y===cfg.origin.y)trail.setAttribute("d","");else{const mx=(cfg.origin.x+sel.x)/2,my=(cfg.origin.y+sel.y)/2-14;trail.setAttribute("d",`M ${cfg.origin.x} ${cfg.origin.y} Q ${mx} ${my} ${sel.x} ${sel.y}`)}const walker=document.getElementById("map-walker");walker.style.transform=`translate(${sel.wx}px, ${sel.wy}px)`;const bTxt=document.getElementById("walker-bubble-txt"),bBg=document.getElementById("walker-bubble-bg");bTxt.textContent=sel.say;const bw=Math.max(46,visualW(sel.say)-2);bBg.setAttribute("width",bw),bBg.setAttribute("x",-bw/2);const detail=document.getElementById("map-detail");detail.innerHTML=`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
          <span style="font-size:12px;font-weight:700;color:var(--teal-700);">点位 0${sel.num} · ${sel.say}</span>
          <span class="pill neutral">${sel.sub}</span>
        </div>
        <div style="font-size:16px;font-weight:700;color:var(--slate-900);margin-bottom:5px;">${sel.title}</div>
        <p style="font-size:13.5px;color:var(--slate-600);line-height:1.58;margin-bottom:12px;">${sel.desc}</p>
        <div class="p-actions">
          <button class="btn-mini primary" data-copy="${sel.copy}">复制地址</button>
          <a class="btn-mini" href="${amapUrl(sel.nav)}" target="_blank" rel="noopener">高德地图搜索 ↗</a>
        </div>
      `,bindCopyButtons(detail),document.getElementById("map-count-hint").textContent=`共 ${nodes.length} 个点位`;const list=document.getElementById("map-list");list.innerHTML=nodes.map(n=>`
        <li class="spot-row ${n.id===sel.id?"active":""}" data-lid="${n.id}">
          <div class="spot-left">
            <span class="spot-num" style="background:${n.color};">${n.num}</span>
            <span class="spot-name">${n.title}</span>
          </div>
          <span class="spot-sub">${n.sub}</span>
        </li>
      `).join(""),list.querySelectorAll(".spot-row").forEach(li=>{li.addEventListener("click",()=>{selectedMapId=li.dataset.lid,updateSvgMapSelection()})})}function renderSvgMap(){builtMapKey!==mapKey&&buildSvgMapCanvas(),updateSvgMapSelection()}document.querySelectorAll("#map-toggle .seg-btn").forEach(btn=>{btn.addEventListener("click",()=>{mapKey=btn.dataset.map,selectedMapId=MAPS[mapKey].nodes[0].id,document.querySelectorAll("#map-toggle .seg-btn").forEach(b=>b.classList.toggle("active",b===btn)),renderSvgMap()})});function renderEat(){const sub=document.getElementById("eat-subfilter"),listEl=document.getElementById("eat-list");if(eatMode==="food"){sub.innerHTML=`
          <div class="seg-grid cols-4" id="fcat-toggle">
            <button class="seg-btn ${foodCat==="all"?"active":""}" data-fc="all">全部</button>
            <button class="seg-btn ${foodCat==="wish"?"active":""}" data-fc="wish">兔头/蛋烘糕</button>
            <button class="seg-btn ${foodCat==="sichuan"?"active":""}" data-fc="sichuan">川菜</button>
            <button class="seg-btn ${foodCat==="hotpot"?"active":""}" data-fc="hotpot">火锅</button>
          </div>
        `,sub.querySelectorAll("[data-fc]").forEach(b=>{b.addEventListener("click",()=>{foodCat=b.dataset.fc,renderEat()})});const items=FOODS.filter(f=>foodCat==="all"||f.cat===foodCat);listEl.innerHTML=items.map(f=>`
          <article class="place-card ${f.wishlist?"wishlist":""}">
            <div class="p-top">
              <div class="p-name">${f.name}</div>
              <div class="p-price">${f.price}</div>
            </div>
            <div class="p-meta">${f.meta}</div>
            <div class="p-tags">${f.badges.map(([t,c])=>`<span class="pill ${c}">${t}</span>`).join("")}</div>
            <p class="p-desc">${f.desc}</p>
            <div class="p-order"><strong>必点推荐：</strong>${f.order}</div>
            <div class="p-actions">
              <button class="btn-mini primary" data-jump-poi="${f.poiId}">在地图查看</button>
              <a class="btn-mini" href="${amapUrl(f.nav)}" target="_blank" rel="noopener">高德导航 ↗</a>
            </div>
          </article>
        `).join(""),listEl.querySelectorAll("[data-jump-poi]").forEach(b=>{b.addEventListener("click",()=>jumpToPoiOnMap(b.dataset.jumpPoi))})}else{const pickedNames=BARS.filter(b=>b.picked).map(b=>b.name);sub.innerHTML=`
          <div class="card card-pad" style="margin-bottom:12px;display:flex;align-items:center;gap:12px;">
            <svg width="34" height="34" viewBox="0 0 36 36" class="float-slow" style="flex-shrink:0;" xmlns="http://www.w3.org/2000/svg">
              <circle cx="18" cy="18" r="17" fill="#FFFBEB"/>
              <path d="M10 11 h16 l-8 9 z" fill="#F59E0B" stroke="#1E293B" stroke-width="1.4" stroke-linejoin="round"/>
              <line x1="18" y1="20" x2="18" y2="27" stroke="#1E293B" stroke-width="1.6"/>
              <line x1="13" y1="27" x2="23" y2="27" stroke="#1E293B" stroke-width="1.6" stroke-linecap="round"/>
              <circle cx="22" cy="13" r="2.2" fill="#E11D48"/>
            </svg>
            <div style="min-width:0;">
              <div style="font-size:12px;color:var(--slate-500);margin-bottom:2px;">已选两晚微醺路线（点击卡片增减）</div>
              <div style="font-size:13.5px;font-weight:700;color:var(--slate-900);">${pickedNames.length?pickedNames.join(" → "):"暂未选择"}</div>
            </div>
          </div>
        `,listEl.innerHTML=BARS.map(b=>`
          <article class="place-card ${b.picked?"picked":""}">
            <div class="p-top">
              <div class="p-name">${b.name}</div>
              <div class="p-price">${b.price}</div>
            </div>
            <div class="p-meta">${b.meta}</div>
            <div class="p-tags">${b.badges.map(([t,c])=>`<span class="pill ${c}">${t}</span>`).join("")}</div>
            <p class="p-desc">${b.desc}</p>
            <div class="p-order"><strong>点单建议：</strong>${b.order}</div>
            <div class="p-actions">
              <button class="btn-mini ${b.picked?"primary":""}" data-pick="${b.id}">${b.picked?"已加入酒单 ✓":"+ 加入酒单"}</button>
              <button class="btn-mini" data-jump-poi="${b.poiId}">在地图查看</button>
            </div>
          </article>
        `).join(""),listEl.querySelectorAll("[data-pick]").forEach(btn=>{btn.addEventListener("click",()=>{const it=BARS.find(b=>b.id===btn.dataset.pick);it&&(it.picked=!it.picked,renderEat())})}),listEl.querySelectorAll("[data-jump-poi]").forEach(b=>{b.addEventListener("click",()=>jumpToPoiOnMap(b.dataset.jumpPoi))})}}document.querySelectorAll("#eat-mode-toggle .seg-btn").forEach(btn=>{btn.addEventListener("click",()=>{eatMode=btn.dataset.eat,document.querySelectorAll("#eat-mode-toggle .seg-btn").forEach(b=>b.classList.toggle("active",b===btn)),renderEat()})});function renderBudget(){const bar=(barTier==="mid"?360:600)*3,local=620,drive=1040,rows=[{label:"正餐川菜火锅 + 蛋烘糕 + 兔头（3人）",val:1380},{label:"两晚优质酒吧微醺（3人）",val:bar},{label:"熊猫门票观光车 + 喝茶采耳 + 市内打车",val:local}];driveIncl==="yes"&&rows.push({label:"汉中 ⇄ 成都油费 + 过路费（920km）",val:drive});const total=rows.reduce((s,r)=>s+r.val,0);document.getElementById("b-total").textContent="¥"+total.toLocaleString(),document.getElementById("b-aa").textContent=`3人 AA 约 ¥${Math.round(total/3).toLocaleString()} / 人`,document.getElementById("b-sub").textContent=`不含已订房费 · ${driveIncl==="yes"?"含汉中往返车费":"仅成都在地花费"}`,document.getElementById("b-rows").innerHTML=rows.map(r=>{const pct=Math.round(r.val/total*100);return`
          <div class="b-row">
            <div class="b-head">
              <span>${r.label}</span>
              <strong>¥${r.val.toLocaleString()} (${pct}%)</strong>
            </div>
            <div class="b-track"><div class="b-fill" style="width:${pct}%;"></div></div>
          </div>
        `}).join("")}document.querySelectorAll("#bar-tier-toggle .seg-btn").forEach(btn=>{btn.addEventListener("click",()=>{barTier=btn.dataset.bt,document.querySelectorAll("#bar-tier-toggle .seg-btn").forEach(b=>b.classList.toggle("active",b===btn)),renderBudget()})}),document.querySelectorAll("#drive-incl-toggle .seg-btn").forEach(btn=>{btn.addEventListener("click",()=>{driveIncl=btn.dataset.di,document.querySelectorAll("#drive-incl-toggle .seg-btn").forEach(b=>b.classList.toggle("active",b===btn)),renderBudget()})});function fmtRelTime(isoStr,nowMs){const diffMs=new Date(isoStr).getTime()-nowMs,absMin=Math.round(Math.abs(diffMs)/6e4);if(absMin<15)return{txt:"就是现在！",overdue:!1,now:!0};const hrs=Math.floor(absMin/60),mins=absMin%60,days=Math.floor(hrs/24),remHrs=hrs%24,span=days>0?`${days}天${remHrs>0?remHrs+"小时":""}`:hrs>0?`${hrs}小时${mins>0?mins+"分":""}`:`${mins}分钟`;return diffMs<0?{txt:`已过 ${span}`,overdue:!0,now:!1}:{txt:`还有 ${span}`,overdue:!1,now:!1}}function updateCheckProgress(cnt,total,isTimeline){const pct=total?Math.round(cnt/total*100):0;document.getElementById("chk-stage-title").textContent=isTimeline?"时间节点提醒进度":"3人行前准备进度",document.getElementById("chk-count").textContent=`${cnt} / ${total}`,document.getElementById("chk-bar").style.width=pct+"%",document.getElementById("chk-runner").style.left=Math.min(95,Math.max(5,pct))+"%",document.getElementById("chk-msg").textContent=cnt===total?isTimeline?"所有时间节点全部完成！一路平安开心~":"全部准备就绪！小滚滚在成都等你们啦！":cnt>0?`已完成 ${pct}%，小滚滚正朝成都加速前进~`:isTimeline?"按时间线一项项打卡，不漏任何预订/取号节点~":"每勾选一项，小滚滚就往成都迈进一步~"}function renderTimeline(){const nowMs=Date.now(),nextItem=REMINDERS.find(r=>!tlDone.has(r.id))||null,bannerEl=document.getElementById("tl-next-banner");if(!nextItem)bannerEl.innerHTML=`
          <div class="tl-next-card all-done">
            <div class="tl-next-top"><span class="tl-next-badge done">全部完成 ✓</span></div>
            <div class="tl-next-title">所有 ${REMINDERS.length} 个时间节点已全部打卡！</div>
            <div class="tl-next-desc">祝你们 3 人成都元旦玩得开心、吃好喝好、1/3 19:30 前平安抵汉中！</div>
          </div>
        `;else{const rel=fmtRelTime(nextItem.iso,nowMs);bannerEl.innerHTML=`
          <div class="tl-next-card">
            <div class="tl-next-top">
              <span class="tl-next-badge ${rel.overdue?"urgent":""}">${rel.overdue?"待办提醒 · 已过节点":"下一个时间节点"} · ${nextItem.when}</span>
              <span class="tl-next-cd">${rel.txt}</span>
            </div>
            <div class="tl-next-title">${nextItem.title}</div>
            <div class="tl-next-desc">${nextItem.desc}</div>
            <div class="tl-next-actions">
              <button class="tl-next-btn primary" id="btn-tl-done-next">标为已完成 ✓</button>
              ${nextItem.tel?`<a class="tl-next-btn" href="tel:${nextItem.tel}">${nextItem.telLabel}</a>`:""}
              <button class="tl-next-btn" id="btn-tl-locate-next">定位到该条</button>
            </div>
          </div>
        `,document.getElementById("btn-tl-done-next").addEventListener("click",()=>{tlDone.add(nextItem.id);try{localStorage.setItem("cd_mobile_tl",JSON.stringify([...tlDone]))}catch{}renderChecklist()}),document.getElementById("btn-tl-locate-next").addEventListener("click",()=>{tlFilter="all",document.querySelectorAll("#tl-filter-chips .chip-btn").forEach(b=>b.classList.toggle("active",b.dataset.tlf==="all")),renderTimeline(),setTimeout(()=>{const target=document.querySelector(`[data-tl-row="${nextItem.id}"]`);target&&target.scrollIntoView({behavior:"smooth",block:"center"})},40)})}const listEl=document.getElementById("tl-list"),visibleGroups=REMINDER_GROUPS.map(g=>({...g,items:REMINDERS.filter(r=>r.group===g.key&&(tlFilter==="all"||r.filter===tlFilter))})).filter(g=>g.items.length>0);listEl.innerHTML=visibleGroups.map(g=>`
        <div class="tl-group">
          <div class="tl-group-head">
            <span>${g.title}</span>
            <span class="tl-group-sub">${g.sub}</span>
          </div>
          <div class="card">
            ${g.items.map(r=>{const isDone=tlDone.has(r.id),isNext=nextItem&&nextItem.id===r.id,rel=fmtRelTime(r.iso,nowMs),isOverdue=!isDone&&rel.overdue,rowCls=isDone?"is-done":isOverdue?"is-overdue":isNext?"is-next":"",dotCls=isDone?"":isOverdue||r.tag[1]==="urgent"?"urgent":isNext?"next":"",actions=[];return r.tel&&actions.push(`<a class="btn-mini primary" href="tel:${r.tel}">${r.telLabel}</a>`),r.tel2&&actions.push(`<a class="btn-mini" href="tel:${r.tel2}">${r.tel2Label}</a>`),r.copy&&actions.push(`<button class="btn-mini" data-copy="${r.copy}">${r.copyLabel||"复制"}</button>`),r.poiId&&actions.push(`<button class="btn-mini" data-jump-poi="${r.poiId}">看地图</button>`),`
                <div class="tl-node ${rowCls}" data-tl-row="${r.id}">
                  <div class="tl-rail">
                    <span class="tl-dot ${dotCls}" data-tl-toggle="${r.id}" aria-label="切换完成状态">
                      ${isDone?'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>':""}
                    </span>
                    <span class="tl-stem"></span>
                  </div>
                  <div class="tl-body">
                    <div class="tl-meta">
                      <span class="tl-time">${r.when}</span>
                      <span class="pill ${isDone?"neutral":r.tag[1]}">${isDone?"已完成":r.tag[0]}</span>
                      <span class="tl-rel ${isDone?"done":isOverdue?"overdue":""}">${isDone?"✓":rel.txt}</span>
                    </div>
                    <div class="tl-title" data-tl-toggle="${r.id}">${r.title}</div>
                    <div class="tl-desc">${r.desc}</div>
                    ${actions.length?`<div class="tl-actions">${actions.join("")}</div>`:""}
                  </div>
                </div>
              `}).join("")}
          </div>
        </div>
      `).join(""),listEl.querySelectorAll("[data-tl-toggle]").forEach(el=>{el.addEventListener("click",()=>{const id=el.dataset.tlToggle;tlDone.has(id)?tlDone.delete(id):tlDone.add(id);try{localStorage.setItem("cd_mobile_tl",JSON.stringify([...tlDone]))}catch{}renderChecklist()})}),listEl.querySelectorAll("[data-jump-poi]").forEach(btn=>{btn.addEventListener("click",()=>jumpToPoiOnMap(btn.dataset.jumpPoi))}),bindCopyButtons(listEl),updateCheckProgress(tlDone.size,REMINDERS.length,!0)}function buildTimelineWechatText(){const lines=["【成都元旦3人行 · 时间节点提醒清单】","在线勾选版：https://walkingdeadman.github.io/chengdutrip/",""];return REMINDER_GROUPS.forEach(g=>{const items=REMINDERS.filter(r=>r.group===g.key);lines.push(`▸ ${g.title}`),items.forEach(r=>{lines.push(`${tlDone.has(r.id)?"✅":"⬜"} [${r.when}] ${r.title}`)}),lines.push("")}),lines.push("常用电话：宜必思 028-61316000｜IFS烤匠 028-86980167｜博舍井酒吧 028-62974192｜尼依格罗 028-82208888"),lines.join(`
`)}function exportTimelineICS(){const pad=n=>String(n).padStart(2,"0"),toUtcStamp=d=>d.getUTCFullYear()+pad(d.getUTCMonth()+1)+pad(d.getUTCDate())+"T"+pad(d.getUTCHours())+pad(d.getUTCMinutes())+pad(d.getUTCSeconds())+"Z",esc=s=>String(s).replace(/\\/g,"\\\\").replace(/\n/g,"\\n").replace(/,/g,"\\,").replace(/;/g,"\\;"),nowStamp=toUtcStamp(new Date),ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//ChengduTrip//ReminderTimeline//CN","CALSCALE:GREGORIAN","METHOD:PUBLISH","X-WR-CALNAME:成都元旦3日行提醒","X-WR-TIMEZONE:Asia/Shanghai",...REMINDERS.filter(r=>!r.defaultDone).map(r=>{const start=new Date(r.iso),end=new Date(start.getTime()+30*6e4);return["BEGIN:VEVENT",`UID:chengdutrip-${r.id}@walkingdeadman.github.io`,`DTSTAMP:${nowStamp}`,`DTSTART:${toUtcStamp(start)}`,`DTEND:${toUtcStamp(end)}`,`SUMMARY:${esc("[成都行] "+r.title)}`,`DESCRIPTION:${esc(r.desc)}`,"BEGIN:VALARM","TRIGGER:-PT10M","ACTION:DISPLAY",`DESCRIPTION:${esc(r.title)}`,"END:VALARM","END:VEVENT"].join(`\r
`)}),"END:VCALENDAR"].join(`\r
`),blob=new Blob([ics],{type:"text/calendar;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url,a.download="chengdu-trip-reminders.ics",document.body.appendChild(a),a.click(),document.body.removeChild(a),setTimeout(()=>URL.revokeObjectURL(url),1e3),showToast("已生成日历文件，点开即可导入闹钟提醒！")}function renderChecklist(){const tlPanel=document.getElementById("tl-panel"),chkPanel=document.getElementById("chk-panel");if(document.querySelectorAll("#check-mode-toggle .seg-btn").forEach(b=>b.classList.toggle("active",b.dataset.cm===checkViewMode)),checkViewMode==="timeline"){tlPanel.style.display="",chkPanel.style.display="none",renderTimeline();return}tlPanel.style.display="none",chkPanel.style.display="";const el=document.getElementById("chk-list");el.innerHTML=CHECKLIST.map(c=>{const done=checked.has(c.id);return`
          <div class="chk-item ${done?"done":""}" data-cid="${c.id}">
            <span class="chk-box">${done?'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>':""}</span>
            <div>
              <div class="chk-title">${c.t}</div>
              <div class="chk-sub">${c.s}</div>
            </div>
          </div>
        `}).join(""),updateCheckProgress(checked.size,CHECKLIST.length,!1),el.querySelectorAll(".chk-item").forEach(row=>{row.addEventListener("click",()=>{const id=row.dataset.cid;checked.has(id)?checked.delete(id):checked.add(id);try{localStorage.setItem("cd_mobile_chk",JSON.stringify([...checked]))}catch{}renderChecklist()})})}document.querySelectorAll("#check-mode-toggle .seg-btn").forEach(btn=>{btn.addEventListener("click",()=>{checkViewMode=btn.dataset.cm,renderChecklist()})}),document.querySelectorAll("#tl-filter-chips .chip-btn").forEach(btn=>{btn.addEventListener("click",()=>{tlFilter=btn.dataset.tlf,document.querySelectorAll("#tl-filter-chips .chip-btn").forEach(b=>b.classList.toggle("active",b===btn)),renderTimeline()})}),document.getElementById("btn-export-ics").addEventListener("click",exportTimelineICS),document.getElementById("btn-copy-timeline").addEventListener("click",()=>copyText(buildTimelineWechatText(),"时间节点提醒清单已复制！")),document.getElementById("btn-jump-timeline").addEventListener("click",()=>{checkViewMode="timeline",switchTab("check")});const WECHAT_TEXT=`【成都元旦3人自驾极简攻略｜1/1–1/3】
在线手机版（带真实地图+实时定位）：https://walkingdeadman.github.io/chengdutrip/
汉中 ⇄ 成都（G5京昆约460km/6h，单程过路费¥215）
已订：宜必思成都太古里春熙路店（三人间）
地址：锦江区暑袜北三街20号（配免费停车/充电桩）

抢票与关键提醒：
1. 熊猫基地1/2上午票【行前确认已购】（¥55，带身份证原件）
2. 四川科技馆仅门口拍照打卡，无需抢票！
3. 12/29 电联宜必思（028-61316000）确认元旦免费停车
4. 1/2 16:30 务必线上取「IFS烤匠」号（不可电话订座）

行程安排（方案A·Day3自然醒）：
• Day1 (1/1)：12:00汉中出发 → 18:30抵宜必思停车不动 → 19:30五里关/蜀九香火锅 → 21:00后微醺（优先现场冲Ralph's Bar｜✅兜底已订：1/1 21:00 博舍井酒吧）
• Day2 (1/2)：07:45打车去熊猫基地(西门+观光车) → 12:00马旺子川菜+红星路高记蛋烘糕 → 14:00科技馆门口拍照打卡 → 14:35步行10分去人民公园鹤鸣茶社喝盖碗茶+采耳 → 16:40顺路文庙西街贺记蛋烘糕 → 回房歇脚 → 18:30步行去IFS烤匠麻辣烤鱼(16:30提前取号)+闪送乔一乔兔头 → 21:00后微醺（优先夜鹃/电话未通｜✅兜底已订：1/2 21:30 尼依格罗The Bar·IFS 3楼；首棒司机23点前停杯）
• 已订酒吧电话：1/1 博舍井酒吧 028-6297-4192 ｜ 1/2 尼依格罗The Bar 028-8220-8888（去主选记得致电释放座位）
• Day3 (1/3·19:30前抵汉中)：09:00整理退房 → 09:45楼下华兴街吃面买咖啡 → 11:15–11:30准时发车(最晚不超12:00) → 18:00–18:45稳到汉中

不含已订房费，3人吃喝+喝茶采耳+酒+油费过路费预计 AA ¥1,370/人`;function bindCopyButtons(scope){scope.querySelectorAll("[data-copy]").forEach(btn=>{btn.addEventListener("click",()=>copyText(btn.dataset.copy,"地址已复制，直接粘贴到高德即可"))})}bindCopyButtons(document),document.getElementById("btn-share-wechat").addEventListener("click",()=>copyText(WECHAT_TEXT,"极简文字攻略（含网址）已复制！")),document.getElementById("btn-share-wechat-2").addEventListener("click",()=>copyText(WECHAT_TEXT,"极简文字攻略（含网址）已复制！")),renderPlan(),renderHereView(),renderEat(),renderBudget(),renderChecklist();