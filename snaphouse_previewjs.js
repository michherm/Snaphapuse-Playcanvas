// ============================================================================
// SnapHouse — PREVIEW v3.1  (Minimal-Stub)
// PlayCanvas Script Name: "snapHousePreview"
// v3.1: Planungsansicht deaktiviert — GLB wird nie versteckt, kein Schematic-Build
//       SHP-Struktur (app, entities, _wallSlots) bleibt für snaphouse_openings
// ============================================================================
var SHPrev = pc.createScript('snapHousePreview');

window.SHP = {
    active:false, entities:[], app:null, konf:null,
    openings:[], _wallSlots:{}, _lastKey:'', _built:false,
    _mat:null,_matRoof:null,_matFloor:null,_matGiebel:null,
    _matRoofTile:null,_matGesperrt:null,_matWin:null,_matDoor:null,
    _matHov:null,_matSel:null,
};
var SHP = window.SHP;

// ── Materialien ──────────────────────────────────────────────────────────────
function mkM(r,g,b,a,sh){
    var m=new pc.StandardMaterial();
    m.diffuse=new pc.Color(r,g,b); m.metalness=0; m.shininess=sh||6;
    if(a!==undefined&&a<1){m.opacity=a;m.blendType=pc.BLEND_NORMAL;}
    m.update(); return m;
}
function SHP_mkMats(){
    SHP._mat        = mkM(0.96,0.95,0.93);       // Wand Off-White
    SHP._matRoof    = mkM(0.28,0.28,0.32,1,4);   // Dach Anthrazit (nur Giebel/First)
    SHP._matRoofTile= mkM(0.33,0.33,0.37,1,6);   // Dachmodul (leicht heller als Dach)
    SHP._matGiebel  = mkM(0.30,0.30,0.34,1,4);   // Giebel dunkel
    SHP._matGesperrt= mkM(0.30,0.30,0.34,1,2);   // Gesperrte Wand (Pultdach Giebel)
    SHP._matFloor   = mkM(0.58,0.48,0.36,1,3);   // Boden Holz
    SHP._matWin     = mkM(0.38,0.65,0.88,0.82);  // Fenster Blau
    SHP._matDoor    = mkM(0.82,0.56,0.22);        // Tür Amber
    SHP._matHov     = mkM(0.15,0.55,0.22,0.7);   // Hover Grün
    SHP._matSel     = mkM(0.85,0.20,0.15,0.7);   // Belegt Rot
}

// ── Box-Helper ────────────────────────────────────────────────────────────────
function mkBox(app,name,mat,sx,sy,sz,px,py,pz,rx,ry,rz){
    var e=new pc.Entity('SHP_'+name);
    e.addComponent('render',{type:'box'});
    e.render.meshInstances[0].material=mat;
    e.setLocalScale(sx,sy,sz);
    e.setPosition(px,py,pz);
    if(rx||ry||rz) e.setEulerAngles(rx||0,ry||0,rz||0);
    app.root.addChild(e);
    SHP.entities.push(e);
    return e;
}

// ── Dreieck Custom Mesh ───────────────────────────────────────────────────────
function mkTriangle(app,name,mat,p0,p1,p2){
    var mesh=new pc.Mesh(app.graphicsDevice);
    mesh.setPositions([p0.x,p0.y,p0.z, p1.x,p1.y,p1.z, p2.x,p2.y,p2.z]);
    mesh.setNormals([0,0,1,0,0,1,0,0,1]);
    mesh.setIndices([0,1,2, 0,2,1]);
    mesh.update();
    var e=new pc.Entity('SHP_'+name);
    e.addComponent('render',{meshInstances:[new pc.MeshInstance(mesh,mat)]});
    app.root.addChild(e);
    SHP.entities.push(e);
    return e;
}

// ── GLB verstecken/zeigen ────────────────────────────────────────────────────
function SHP_hideGLB(){
    var k=SHP.konf; if(!k) return;
    if(k._entities) k._entities.forEach(function(e){if(e)e.enabled=false;});
    if(k._pL) k._pL.enabled=false;
    if(k._pR) k._pR.enabled=false;
}
function SHP_showGLB(){
    var k=SHP.konf; if(!k) return;
    if(k._entities) k._entities.forEach(function(e){if(e)e.enabled=true;});
    if(k._pL) k._pL.enabled=true;
    if(k._pR) k._pR.enabled=true;
}

// ── Hauptbau ──────────────────────────────────────────────────────────────────
function SHP_build(){
    SHP.entities.forEach(function(e){try{if(e)e.destroy();}catch(ex){}});
    SHP.entities=[]; SHP._wallSlots={};
    var app=SHP.app; if(!app) return;
    var k=SHP.konf;

    // Parameter — WHKonf Achsen: Länge→X, Span→Z
    var spMap={XXXS:2.4,XXS:3.0,XS:3.6,S:4.2,M:4.8,L:5.4};
    var span  = k?k._span:'M';
    var nFloor= k?k._nFloor:8;
    var lenX  = nFloor*0.6;
    var widZ  = spMap[span]||4.8;
    var wHA   = {S:2.1,M:2.4,L:2.7,XL:3.0};
    var rt    = k?k._roofType:'saddle';
    var gefalle=k?k._gefalle:'vorne';
    var etagen= k?Math.max(1,parseInt(k._etagen)||1):1;

    // Wandhöhe je Etage
    var isPultSmall=(rt==='flat10')&&(span==='XXS'||span==='XS'||span==='S');
    var floorHeights=[];
    for(var fi=0;fi<etagen;fi++){
        var hKey;
        if(fi===etagen-1&&isPultSmall){
            hKey=(k&&k._wallHPult===1)?'S':'XL';
        } else {
            hKey=k&&k._wallHArr?k._wallHArr[fi]:'XL';
        }
        floorHeights.push(wHA[hKey]||3.0);
    }
    var H=floorHeights.reduce(function(s,v){return s+v;},0);

    // Pultdach: Höhenunterschied
    var pDiff = (rt==='flat10') ? widZ*Math.tan(10*Math.PI/180) : 0;
    var H_low = H, H_high = H+pDiff;
    if(rt==='flat10'&&gefalle==='hinten'){var t=H_low;H_low=H_high;H_high=t;}
    var isPult=(rt==='flat10');

    // Traufe/First Wandhöhen
    var southH = isPult ? H_low  : H;
    var northH = isPult ? H_high : H;

    // Boden
    mkBox(app,'floor',SHP._matFloor, lenX+0.2,0.05,widZ+0.2, lenX/2,-0.025,widZ/2);

    // ── Wände als 600mm Slots ──────────────────────────────────────────────
    var nSpanSlots=Math.round(widZ/0.6);
    var walls=[
        {key:'south', nSlots:nFloor,      ax:'x', fixZ:0,    fixH:southH},
        {key:'north', nSlots:nFloor,      ax:'x', fixZ:widZ,  fixH:northH},
        // Giebel: Wand konstant H_low, S10 Stufen separat gebaut
        {key:'west',  nSlots:nSpanSlots,  ax:'z', fixX:0,    fixH:H_low, s10:isPult},
        {key:'east',  nSlots:nSpanSlots,  ax:'z', fixX:lenX, fixH:H_low, s10:isPult},
    ];

    // Kein separater Giebel-Block nötig — die Slots selbst bilden das Trapez

    walls.forEach(function(wd){
        var yBase_=0;
        for(var et=0;et<etagen;et++){
            var etH=floorHeights[et]||3.0;
            for(var s=0;s<wd.nSlots;s++){
                var cx=s*0.6+0.3;
                var px_,pz_,sx_,sz_;
                if(wd.ax==='x'){px_=cx;pz_=wd.fixZ;sx_=0.58;sz_=0.05;}
                else            {px_=wd.fixX;pz_=cx;sx_=0.05;sz_=0.58;}

                // Slot-Höhe
                var slotH=etH;
                if(et===0){
                    if(wd.key==='south'||wd.key==='north'){
                        slotH=wd.fixH-yBase_;
                        slotH=Math.max(slotH,0.3);
                    }
                }

                var mat=wd.gesperrt?SHP._matGesperrt:SHP._mat;
                var e=mkBox(app,wd.key+'_'+et+'_'+s,mat,sx_,slotH-0.02,sz_,px_,yBase_+slotH/2,pz_);
                SHP._wallSlots[wd.key+'_'+et+'_'+s]={
                    entity:e,wall:wd.key,etage:et,slot:s,
                    px:px_,py:yBase_,pz:pz_,occupied:false,type:null,gesperrt:!!wd.gesperrt
                };
            }
            yBase_+=etH;
        }
        // Wandkrone: bei Pultdach weglassen (Dach liegt direkt auf Wand)
        if(!isPult){
            var capH=wd.fixH;
            if(wd.ax==='x') mkBox(app,'cap_'+wd.key,SHP._matFloor,lenX,0.07,0.05,lenX/2,capH-0.035,wd.fixZ);
            else             mkBox(app,'cap_'+wd.key,SHP._matFloor,0.05,0.07,widZ,wd.fixX,capH-0.035,widZ/2);
        }
        // Horizontale Etagen-Fugen — leicht vor der Wandfläche
        if(etagen>1){
            var yFug=0;
            for(var efi=0;efi<etagen-1;efi++){
                yFug+=floorHeights[efi]||3.0;
                if(wd.ax==='x'){
                    // south (fixZ=0): nach außen = z negativ; north (fixZ=widZ): nach außen = z positiv
                    var fz = wd.fixZ===0 ? -0.04 : widZ+0.04;
                    mkBox(app,'hfug_'+wd.key+'_'+efi,SHP._matGiebel,lenX+0.01,0.04,0.04,lenX/2,yFug,fz);
                } else {
                    // west (fixX=0): x negativ; east (fixX=lenX): x positiv
                    var fx = wd.fixX===0 ? -0.04 : lenX+0.04;
                    mkBox(app,'hfug_'+wd.key+'_'+efi,SHP._matGiebel,0.04,0.04,widZ+0.01,fx,yFug,widZ/2);
                }
            }
        }
    });

    // Pultdach S10: ein zusammenhängendes graues Trapez pro Giebel
    if(isPult){
        var pDiffS=Math.abs(H_high-H_low);
        // Trapez-Ecken (von der Seite gesehen):
        // Vorne (gefalle=vorne): links=Traufe(z=0,H_low), rechts=First(z=widZ,H_high)
        // Hinten (gefalle=hinten): links=First(z=0,H_high), rechts=Traufe(z=widZ,H_low)
        var zLeft=0, zRight=widZ;
        var hLeft  = H_low;   // Swap Z.113 reicht
        var hRight = H_high;

        [0, lenX].forEach(function(gx, gi){
            // Custom Trapez Mesh: 4 Punkte
            // Unten: Boden (Y=0), Oben: hLeft/hRight
            var mesh=new pc.Mesh(app.graphicsDevice);
            var nx = gi===0 ? -1 : 1;
            mesh.setPositions([
                gx, 0,      zLeft,
                gx, 0,      zRight,
                gx, hRight, zRight,
                gx, hLeft,  zLeft
            ]);
            mesh.setNormals([nx,0,0, nx,0,0, nx,0,0, nx,0,0]);
            mesh.setIndices([0,1,2, 0,2,3, 0,2,1, 0,3,2]);
            mesh.update();
            var eg=new pc.Entity('SHP_s10_'+gi);
            eg.addComponent('render',{meshInstances:[new pc.MeshInstance(mesh,SHP._matGesperrt)]});
            app.root.addChild(eg);
            SHP.entities.push(eg);
        });
    }

    // Ecksäulen
    [[0,0,southH],[lenX,0,southH],[0,widZ,northH],[lenX,widZ,northH]].forEach(function(c,i){
        mkBox(app,'col'+i,SHP._matFloor,0.09,c[2],0.09,c[0],c[2]/2,c[1]);
    });

    // ── Dach ──────────────────────────────────────────────────────────────
    SHP_buildRoof(app,lenX,widZ,H,rt,H_low,H_high,gefalle,nFloor);

    SHP._built=true;
    console.log('[SHP v3] '+span+' nF='+nFloor+' H='+H.toFixed(1)+' rt='+rt);
}

function SHP_buildRoof(app,lenX,widZ,H,type,H_low,H_high,gefalle,nFloor){
    H_low=H_low||H; H_high=H_high||H; gefalle=gefalle||'vorne'; nFloor=nFloor||8;
    var oh=0.20;

    if(type==='saddle'){
        var rH   = widZ*0.45;
        var halfZ= widZ/2;
        var sL   = Math.sqrt(halfZ*halfZ+rH*rH);
        var ang  = Math.atan2(rH,halfZ)*180/Math.PI;
        var angR = ang*Math.PI/180;

        // Zwei solide Dachflächen
        var eF=new pc.Entity('SHP_roofF');
        eF.addComponent('render',{type:'box'});
        eF.render.meshInstances[0].material=SHP._matRoof;
        eF.setLocalScale(lenX+oh*2,0.08,sL+oh*0.5);
        eF.setPosition(lenX/2,H+rH/2,halfZ/2);
        eF.setEulerAngles(-ang,0,0);
        app.root.addChild(eF); SHP.entities.push(eF);

        var eB=new pc.Entity('SHP_roofB');
        eB.addComponent('render',{type:'box'});
        eB.render.meshInstances[0].material=SHP._matRoof;
        eB.setLocalScale(lenX+oh*2,0.08,sL+oh*0.5);
        eB.setPosition(lenX/2,H+rH/2,widZ-halfZ/2);
        eB.setEulerAngles(ang,0,0);
        app.root.addChild(eB); SHP.entities.push(eB);

        // 60cm Linien vertikal auf vorderer+hinterer Dachfläche — dezent
        for(var xi=1;xi<nFloor;xi++){
            var lx=xi*0.6;
            var qF=new pc.Entity('SHP_qF'+xi);
            qF.addComponent('render',{type:'box'});
            qF.render.meshInstances[0].material=SHP._matRoofTile;
            qF.setLocalScale(0.025,0.10,sL-0.04);
            qF.setPosition(lx, H+rH/2+0.04, halfZ/2);
            qF.setEulerAngles(-ang,0,0);
            app.root.addChild(qF); SHP.entities.push(qF);

            var qB=new pc.Entity('SHP_qB'+xi);
            qB.addComponent('render',{type:'box'});
            qB.render.meshInstances[0].material=SHP._matRoofTile;
            qB.setLocalScale(0.025,0.10,sL-0.04);
            qB.setPosition(lx, H+rH/2+0.04, widZ-halfZ/2);
            qB.setEulerAngles(ang,0,0);
            app.root.addChild(qB); SHP.entities.push(qB);
        }

        // First + Traufe
        mkBox(app,'ridge',SHP._matRoof,lenX+oh*2,0.12,0.12,lenX/2,H+rH,widZ/2);
        mkBox(app,'travF',SHP._matRoof,lenX+oh*2,0.08,0.08,lenX/2,H-0.04,0);
        mkBox(app,'travB',SHP._matRoof,lenX+oh*2,0.08,0.08,lenX/2,H-0.04,widZ);

        // Giebel Dreiecke — bündig hinter Dachplatten
        mkTriangle(app,'gW',SHP._matGiebel,
            new pc.Vec3(0,H,0),new pc.Vec3(0,H,widZ),new pc.Vec3(0,H+rH,widZ/2));
        mkTriangle(app,'gE',SHP._matGiebel,
            new pc.Vec3(lenX,H,0),new pc.Vec3(lenX,H,widZ),new pc.Vec3(lenX,H+rH,widZ/2));

    } else if(type==='flat10'){
        // Pultdach: KEINE Linien, nur solide Fläche + korrekte Neigung
        var pDiff=Math.abs(H_high-H_low);
        var pAng =Math.atan2(pDiff,widZ)*180/Math.PI;
        var pSign=(gefalle==='vorne')?-1:1;
        var midH =(H_low+H_high)/2;
        var pLen =Math.sqrt(widZ*widZ+pDiff*pDiff);

        var ep=new pc.Entity('SHP_roofPult');
        ep.addComponent('render',{type:'box'});
        ep.render.meshInstances[0].material=SHP._matRoof;
        ep.setLocalScale(lenX+oh*2,0.08,pLen+oh*2);
        ep.setPosition(lenX/2,midH,widZ/2);
        ep.setEulerAngles(pSign*pAng,0,0);
        app.root.addChild(ep); SHP.entities.push(ep);

        // Traufe/First: keine extra Leisten

    } else {
        // Flachdach / Plateau — keine Linien
        var ef2=new pc.Entity('SHP_roofFlat');
        ef2.addComponent('render',{type:'box'});
        ef2.render.meshInstances[0].material=(type==='flat')?SHP._matFloor:SHP._matRoof;
        ef2.setLocalScale(lenX+oh*2,0.10,widZ+oh*2);
        ef2.setPosition(lenX/2,H+0.05,widZ/2);
        if(type==='flat1') ef2.setEulerAngles(0.57,0,0);
        app.root.addChild(ef2); SHP.entities.push(ef2);
    }
}


// ── Slot-Material ─────────────────────────────────────────────────────────────
function SHP_slotMat(key,mat){
    var sd=SHP._wallSlots[key]; if(!sd||!sd.entity||!sd.entity.render) return;
    sd.entity.render.meshInstances[0].material=mat;
}

// ── API ───────────────────────────────────────────────────────────────────────
window.SHP_show=function(){SHP.active=true;SHP.entities.forEach(function(e){if(e)e.enabled=true;});SHP_hideGLB();};
window.SHP_hide=function(){SHP.active=false;SHP.entities.forEach(function(e){if(e)e.enabled=false;});SHP_showGLB();};
window.SHP_rebuild=SHP_build;
window.SHP_getSlots=function(){return SHP._wallSlots;};
window.SHP_getOpenings=function(){return SHP.openings.slice();};

window.SHP_hover=function(wall,slot,etage,nSlots){
    if(SHP._lastHover){SHP._lastHover.forEach(function(key){
        var sd=SHP._wallSlots[key];if(!sd)return;
        var m=sd.occupied?(sd.type==='window'?SHP._matWin:SHP._matDoor):(sd.gesperrt?SHP._matGesperrt:SHP._mat);
        SHP_slotMat(key,m);
    });}
    SHP._lastHover=[];
    if(wall===null)return;
    for(var i=0;i<(nSlots||1);i++){
        var key=wall+'_'+(etage||0)+'_'+(slot+i);
        var sd=SHP._wallSlots[key];if(!sd)continue;
        SHP_slotMat(key,sd.occupied?SHP._matSel:SHP._matHov);
        SHP._lastHover.push(key);
    }
};

// ── Initialize (Stub) ─────────────────────────────────────────────────────────
SHPrev.prototype.initialize=function(){
    SHP.app=this.app;
    SHP_mkMats(); // Materialien gecacht halten (openings nutzt sie ggf.)
    console.log('[SHP v3.1] Stub — Planungsansicht deaktiviert');
    // v3.1: SHP_build() und SHP_hideGLB() werden NICHT aufgerufen.
    // GLB-Module bleiben sichtbar. SHO3_buildModuleSlots() übernimmt _wallSlots.
};

SHPrev.prototype.update=function(){
    // v3.1: keine Aktion — GLB wird nie versteckt, kein automatischer Rebuild
};
