/* Published CKD-EPI (2021/2012), Cockcroft–Gault (1976), Du Bois (1916), Mosteller (1987).
   Pure functions. No dose recommendations. No rounding of intermediates.
   Formula sources and test methodology are supplied in the application. */
(function(root){
  'use strict';
  function number(value){
    const s=String(value??'').trim().replace(',','.');
    if(!s || !/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(s))return null;
    const n=Number(s);return Number.isFinite(n)?n:null;
  }
  function scrMgDl(value,unit){
    const n=number(value);if(n===null||n<=0)return null;
    return unit==='umol'?n/88.4:unit==='mgdl'?n:null;
  }
  function egfrCr(age,sex,scr){
    const female=sex==='female',k=female?.7:.9,alpha=female?-.241:-.302;
    return 142*Math.pow(Math.min(scr/k,1),alpha)*Math.pow(Math.max(scr/k,1),-1.2)*Math.pow(.9938,age)*(female?1.012:1);
  }
  function egfrCrCys(age,sex,scr,cys){
    const female=sex==='female',k=female?.7:.9,alpha=female?-.219:-.144;
    return 135*Math.pow(Math.min(scr/k,1),alpha)*Math.pow(Math.max(scr/k,1),-.544)*Math.pow(Math.min(cys/.8,1),-.323)*Math.pow(Math.max(cys/.8,1),-.778)*Math.pow(.9961,age)*(female?.963:1);
  }
  function egfrCys(age,sex,cys){
    return 133*Math.pow(Math.min(cys/.8,1),-.499)*Math.pow(Math.max(cys/.8,1),-1.328)*Math.pow(.996,age)*(sex==='female'?.932:1);
  }
  function crcl(age,sex,scr,weight){return (140-age)*weight/(72*scr)*(sex==='female'?.85:1);}
  function bsa(height,weight,method='dubois'){
    return method==='mosteller'?Math.sqrt(height*weight/3600):.007184*Math.pow(height,.725)*Math.pow(weight,.425);
  }
  // OUS anti-infective guideline, version 5 (16 December 2024), page 1.
  // These are optional weight estimates, never an automatic weight choice.
  function body(p){
    const w=number(p.weight),h=number(p.height),age=number(p.age);
    const valid=w>0&&w<=1000&&h>0&&h<=300;
    const area=valid?bsa(h,w,p.bsaMethod):null,bmi=valid?w/Math.pow(h/100,2):null;
    const ideal=valid&&age>=18&&age<140&&h>=152.4&&['male','female'].includes(p.sex)?(p.sex==='male'?49.9:45.4)+.89*(h-152.4):null;
    return {bsa:area,bmi,ideal,adjusted:ideal!==null&&w>=ideal?ideal+.4*(w-ideal):null};
  }
  function weight(p,type,manual){
    const n=type==='actual'?number(p.weight):type==='ousIdeal'?body(p).ideal:type==='ousAdjusted'?body(p).adjusted:number(manual);
    return n>0&&n<=1000?n:null;
  }
  function renalBasis(p,key){
    const age=number(p.age),r=evaluate(p),v=r.values,b=body(p),lab=number(p.labEgfr);
    if(!(age>=18&&age<140)||p.stability!=='stable'||p.dialysis||p.pregnant)return null;
    if(key==='labIndexed'||key==='labAbsolute'){
      if(!(lab>0)||!String(p.labMethod||'').trim())return null;
      return key==='labIndexed'?lab:b.bsa?lab*b.bsa/1.73:null;
    }
    if(key==='manualIndexed'||key==='manualAbsolute'){
      const value=number(p.egfr);
      if(p.egfrMode!=='manual'||!(value>0))return null;
      return key==='manualIndexed'?value:b.bsa?value*b.bsa/1.73:null;
    }
    if(key==='mdrdIndexed'||key==='mdrdAbsolute'){
      if(!r.valid||!r.scrMgDl)return null;
      const value=175*Math.pow(r.scrMgDl,-1.154)*Math.pow(age,-.203)*(p.sex==='female'?.742:1);
      return key==='mdrdIndexed'?value:b.bsa?value*b.bsa/1.73:null;
    }
    if(key==='cg')return v.cg;
    if(key==='cgIndexed')return v.cg!==null&&b.bsa?v.cg*1.73/b.bsa:null;
    const match=/^(cr|combined|cys)(Indexed|Absolute)$/.exec(key||'');
    if(!match||v[match[1]]===null)return null;
    return match[2]==='Indexed'?v[match[1]]:b.bsa?v[match[1]]*b.bsa/1.73:null;
  }
  function evaluate(p){
    const a=number(p.age),scr=scrMgDl(p.creatinine,p.scrUnit),cys=number(p.cystatin),w=number(p.weight),h=number(p.height);
    const messages=[],invalid=[],values={cr:null,combined:null,cys:null,cg:null,bsa:null};
    if(a===null||a<18||a>=140)messages.push('Kalkulatoren gjelder voksne. Oppgi alder fra 18 til under 140 år.');
    if(!['female','male'].includes(p.sex))messages.push('Velg kjønnskoeffisient for den publiserte formelen.');
    if(p.stability!=='stable')messages.push(p.stability==='unstable'?'Akutt eller skiftende nyrefunksjon: standardestimatene vises ikke. Vurder klinisk utvikling, prøvetrend og egnet spesialiststøtte.':'Avklar om nyrefunksjonen er stabil før beregning.');
    if(p.dialysis)messages.push('Dialyse: standardestimatene brukes ikke her. Bruk råd tilpasset dialyseform og legemiddel.');
    if(p.pregnant)messages.push('Graviditet: standardestimatene er ikke validert for denne bruken og vises ikke.');
    if(p.creatinine!==''&&p.creatinine!=null&&!scr)invalid.push('Kreatinin må være et positivt, eksakt tall. Kontroller valgt enhet.');
    if(p.cystatin!==''&&p.cystatin!=null&&!(cys>0))invalid.push('Cystatin C må være et positivt tall i mg/L.');
    if(p.weight!==''&&p.weight!=null&&!(w>0&&w<=1000))invalid.push('Kontroller faktisk vekt: oppgi kg, større enn 0 og høyst 1000.');
    if(p.height!==''&&p.height!=null&&!(h>0&&h<=300))invalid.push('Kontroller høyde: oppgi cm, større enn 0 og høyst 300.');
    const cw=weight(p,p.cgWeightType,p.cgWeight);
    if(p.cgWeightType&&!['actual','ideal','adjusted','other','ousIdeal','ousAdjusted'].includes(p.cgWeightType))invalid.push('Velg et gyldig vektgrunnlag.');
    if(p.cgWeightType&&!(cw>0&&cw<=1000))invalid.push('Oppgi gyldig vektgrunnlag for Cockcroft–Gault i kg.');
    if(!messages.length&&!invalid.length){
      if(a>=18&&scr)values.cr=egfrCr(a,p.sex,scr);
      if(a>=18&&cys>0)values.cys=egfrCys(a,p.sex,cys);
      if(a>=18&&scr&&cys>0)values.combined=egfrCrCys(a,p.sex,scr,cys);
      if(scr&&p.cgWeightType&&cw>0)values.cg=crcl(a,p.sex,scr,cw);
      if(w>0&&h>0)values.bsa=bsa(h,w,p.bsaMethod);
    }
    const warnings=[],
      valid=!messages.length&&!invalid.length;
    return {values,messages:[...messages,...invalid],warnings,scrMgDl:scr,cgWeight:cw,valid};
  }
  const api={number,scrMgDl,egfrCr,egfrCrCys,egfrCys,crcl,bsa,evaluate,body,weight,renalBasis};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(root)root.IMMCalc=api;
})(typeof window!=='undefined'?window:null);
