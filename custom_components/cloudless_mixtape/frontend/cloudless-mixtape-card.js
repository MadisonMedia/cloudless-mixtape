var Ma=Object.defineProperty;var Pa=Object.getOwnPropertyDescriptor;var h=(d,o,e,t)=>{for(var s=t>1?void 0:t?Pa(o,e):o,i=d.length-1,n;i>=0;i--)(n=d[i])&&(s=(t?n(o,e,s):n(s))||s);return t&&s&&Ma(o,e,s),s};var Gt=globalThis,Ut=Gt.ShadowRoot&&(Gt.ShadyCSS===void 0||Gt.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,zs=Symbol(),Li=new WeakMap,wt=class{constructor(o,e,t){if(this._$cssResult$=!0,t!==zs)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=o,this.t=e}get styleSheet(){let o=this.o,e=this.t;if(Ut&&o===void 0){let t=e!==void 0&&e.length===1;t&&(o=Li.get(e)),o===void 0&&((this.o=o=new CSSStyleSheet).replaceSync(this.cssText),t&&Li.set(e,o))}return o}toString(){return this.cssText}},Mi=d=>new wt(typeof d=="string"?d:d+"",void 0,zs),E=(d,...o)=>{let e=d.length===1?d[0]:o.reduce((t,s,i)=>t+(n=>{if(n._$cssResult$===!0)return n.cssText;if(typeof n=="number")return n;throw Error("Value passed to 'css' function must be a 'css' function result: "+n+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+d[i+1],d[0]);return new wt(e,d,zs)},Pi=(d,o)=>{if(Ut)d.adoptedStyleSheets=o.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of o){let t=document.createElement("style"),s=Gt.litNonce;s!==void 0&&t.setAttribute("nonce",s),t.textContent=e.cssText,d.appendChild(t)}},qs=Ut?d=>d:d=>d instanceof CSSStyleSheet?(o=>{let e="";for(let t of o.cssRules)e+=t.cssText;return Mi(e)})(d):d;var{is:Ca,defineProperty:Ra,getOwnPropertyDescriptor:Ha,getOwnPropertyNames:za,getOwnPropertySymbols:qa,getPrototypeOf:Ia}=Object,Zt=globalThis,Ci=Zt.trustedTypes,Va=Ci?Ci.emptyScript:"",Da=Zt.reactiveElementPolyfillSupport,$t=(d,o)=>d,kt={toAttribute(d,o){switch(o){case Boolean:d=d?Va:null;break;case Object:case Array:d=d==null?d:JSON.stringify(d)}return d},fromAttribute(d,o){let e=d;switch(o){case Boolean:e=d!==null;break;case Number:e=d===null?null:Number(d);break;case Object:case Array:try{e=JSON.parse(d)}catch{e=null}}return e}},Yt=(d,o)=>!Ca(d,o),Ri={attribute:!0,type:String,converter:kt,reflect:!1,useDefault:!1,hasChanged:Yt};Symbol.metadata??=Symbol("metadata"),Zt.litPropertyMetadata??=new WeakMap;var Pe=class extends HTMLElement{static addInitializer(o){this._$Ei(),(this.l??=[]).push(o)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(o,e=Ri){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(o)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(o,e),!e.noAccessor){let t=Symbol(),s=this.getPropertyDescriptor(o,t,e);s!==void 0&&Ra(this.prototype,o,s)}}static getPropertyDescriptor(o,e,t){let{get:s,set:i}=Ha(this.prototype,o)??{get(){return this[e]},set(n){this[e]=n}};return{get:s,set(n){let a=s?.call(this);i?.call(this,n),this.requestUpdate(o,a,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(o){return this.elementProperties.get(o)??Ri}static _$Ei(){if(this.hasOwnProperty($t("elementProperties")))return;let o=Ia(this);o.finalize(),o.l!==void 0&&(this.l=[...o.l]),this.elementProperties=new Map(o.elementProperties)}static finalize(){if(this.hasOwnProperty($t("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty($t("properties"))){let e=this.properties,t=[...za(e),...qa(e)];for(let s of t)this.createProperty(s,e[s])}let o=this[Symbol.metadata];if(o!==null){let e=litPropertyMetadata.get(o);if(e!==void 0)for(let[t,s]of e)this.elementProperties.set(t,s)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let s=this._$Eu(e,t);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(o){let e=[];if(Array.isArray(o)){let t=new Set(o.flat(1/0).reverse());for(let s of t)e.unshift(qs(s))}else o!==void 0&&e.push(qs(o));return e}static _$Eu(o,e){let t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof o=="string"?o.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(o=>this.enableUpdating=o),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(o=>o(this))}addController(o){(this._$EO??=new Set).add(o),this.renderRoot!==void 0&&this.isConnected&&o.hostConnected?.()}removeController(o){this._$EO?.delete(o)}_$E_(){let o=new Map,e=this.constructor.elementProperties;for(let t of e.keys())this.hasOwnProperty(t)&&(o.set(t,this[t]),delete this[t]);o.size>0&&(this._$Ep=o)}createRenderRoot(){let o=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Pi(o,this.constructor.elementStyles),o}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(o=>o.hostConnected?.())}enableUpdating(o){}disconnectedCallback(){this._$EO?.forEach(o=>o.hostDisconnected?.())}attributeChangedCallback(o,e,t){this._$AK(o,t)}_$ET(o,e){let t=this.constructor.elementProperties.get(o),s=this.constructor._$Eu(o,t);if(s!==void 0&&t.reflect===!0){let i=(t.converter?.toAttribute!==void 0?t.converter:kt).toAttribute(e,t.type);this._$Em=o,i==null?this.removeAttribute(s):this.setAttribute(s,i),this._$Em=null}}_$AK(o,e){let t=this.constructor,s=t._$Eh.get(o);if(s!==void 0&&this._$Em!==s){let i=t.getPropertyOptions(s),n=typeof i.converter=="function"?{fromAttribute:i.converter}:i.converter?.fromAttribute!==void 0?i.converter:kt;this._$Em=s;let a=n.fromAttribute(e,i.type);this[s]=a??this._$Ej?.get(s)??a,this._$Em=null}}requestUpdate(o,e,t,s=!1,i){if(o!==void 0){let n=this.constructor;if(s===!1&&(i=this[o]),t??=n.getPropertyOptions(o),!((t.hasChanged??Yt)(i,e)||t.useDefault&&t.reflect&&i===this._$Ej?.get(o)&&!this.hasAttribute(n._$Eu(o,t))))return;this.C(o,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(o,e,{useDefault:t,reflect:s,wrapped:i},n){t&&!(this._$Ej??=new Map).has(o)&&(this._$Ej.set(o,n??e??this[o]),i!==!0||n!==void 0)||(this._$AL.has(o)||(this.hasUpdated||t||(e=void 0),this._$AL.set(o,e)),s===!0&&this._$Em!==o&&(this._$Eq??=new Set).add(o))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let o=this.scheduleUpdate();return o!=null&&await o,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,i]of this._$Ep)this[s]=i;this._$Ep=void 0}let t=this.constructor.elementProperties;if(t.size>0)for(let[s,i]of t){let{wrapped:n}=i,a=this[s];n!==!0||this._$AL.has(s)||a===void 0||this.C(s,void 0,i,a)}}let o=!1,e=this._$AL;try{o=this.shouldUpdate(e),o?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw o=!1,this._$EM(),t}o&&this._$AE(e)}willUpdate(o){}_$AE(o){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(o)),this.updated(o)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(o){return!0}update(o){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(o){}firstUpdated(o){}};Pe.elementStyles=[],Pe.shadowRootOptions={mode:"open"},Pe[$t("elementProperties")]=new Map,Pe[$t("finalized")]=new Map,Da?.({ReactiveElement:Pe}),(Zt.reactiveElementVersions??=[]).push("2.1.2");var Vs=globalThis,Hi=d=>d,Qt=Vs.trustedTypes,zi=Qt?Qt.createPolicy("lit-html",{createHTML:d=>d}):void 0,Ds="$lit$",Ce=`lit$${Math.random().toFixed(9).slice(2)}$`,Os="?"+Ce,Oa=`<${Os}>`,Ze=document,Tt=()=>Ze.createComment(""),Et=d=>d===null||typeof d!="object"&&typeof d!="function",Ns=Array.isArray,Ni=d=>Ns(d)||typeof d?.[Symbol.iterator]=="function",Is=`[ 	
\f\r]`,St=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,qi=/-->/g,Ii=/>/g,Ge=RegExp(`>|${Is}(?:([^\\s"'>=/]+)(${Is}*=${Is}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Vi=/'/g,Di=/"/g,Wi=/^(?:script|style|textarea|title)$/i,Ws=d=>(o,...e)=>({_$litType$:d,strings:o,values:e}),r=Ws(1),Fi=Ws(2),Go=Ws(3),Re=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),Oi=new WeakMap,Ue=Ze.createTreeWalker(Ze,129);function Bi(d,o){if(!Ns(d)||!d.hasOwnProperty("raw"))throw Error("invalid template strings array");return zi!==void 0?zi.createHTML(o):o}var ji=(d,o)=>{let e=d.length-1,t=[],s,i=o===2?"<svg>":o===3?"<math>":"",n=St;for(let a=0;a<e;a++){let l=d[a],c,_,m=-1,v=0;for(;v<l.length&&(n.lastIndex=v,_=n.exec(l),_!==null);)v=n.lastIndex,n===St?_[1]==="!--"?n=qi:_[1]!==void 0?n=Ii:_[2]!==void 0?(Wi.test(_[2])&&(s=RegExp("</"+_[2],"g")),n=Ge):_[3]!==void 0&&(n=Ge):n===Ge?_[0]===">"?(n=s??St,m=-1):_[1]===void 0?m=-2:(m=n.lastIndex-_[2].length,c=_[1],n=_[3]===void 0?Ge:_[3]==='"'?Di:Vi):n===Di||n===Vi?n=Ge:n===qi||n===Ii?n=St:(n=Ge,s=void 0);let b=n===Ge&&d[a+1].startsWith("/>")?" ":"";i+=n===St?l+Oa:m>=0?(t.push(c),l.slice(0,m)+Ds+l.slice(m)+Ce+b):l+Ce+(m===-2?a:b)}return[Bi(d,i+(d[e]||"<?>")+(o===2?"</svg>":o===3?"</math>":"")),t]},At=class d{constructor({strings:o,_$litType$:e},t){let s;this.parts=[];let i=0,n=0,a=o.length-1,l=this.parts,[c,_]=ji(o,e);if(this.el=d.createElement(c,t),Ue.currentNode=this.el.content,e===2||e===3){let m=this.el.content.firstChild;m.replaceWith(...m.childNodes)}for(;(s=Ue.nextNode())!==null&&l.length<a;){if(s.nodeType===1){if(s.hasAttributes())for(let m of s.getAttributeNames())if(m.endsWith(Ds)){let v=_[n++],b=s.getAttribute(m).split(Ce),f=/([.?@])?(.*)/.exec(v);l.push({type:1,index:i,name:f[2],strings:b,ctor:f[1]==="."?Xt:f[1]==="?"?es:f[1]==="@"?ts:Qe}),s.removeAttribute(m)}else m.startsWith(Ce)&&(l.push({type:6,index:i}),s.removeAttribute(m));if(Wi.test(s.tagName)){let m=s.textContent.split(Ce),v=m.length-1;if(v>0){s.textContent=Qt?Qt.emptyScript:"";for(let b=0;b<v;b++)s.append(m[b],Tt()),Ue.nextNode(),l.push({type:2,index:++i});s.append(m[v],Tt())}}}else if(s.nodeType===8)if(s.data===Os)l.push({type:2,index:i});else{let m=-1;for(;(m=s.data.indexOf(Ce,m+1))!==-1;)l.push({type:7,index:i}),m+=Ce.length-1}i++}}static createElement(o,e){let t=Ze.createElement("template");return t.innerHTML=o,t}};function Ye(d,o,e=d,t){if(o===Re)return o;let s=t!==void 0?e._$Co?.[t]:e._$Cl,i=Et(o)?void 0:o._$litDirective$;return s?.constructor!==i&&(s?._$AO?.(!1),i===void 0?s=void 0:(s=new i(d),s._$AT(d,e,t)),t!==void 0?(e._$Co??=[])[t]=s:e._$Cl=s),s!==void 0&&(o=Ye(d,s._$AS(d,o.values),s,t)),o}var Jt=class{constructor(o,e){this._$AV=[],this._$AN=void 0,this._$AD=o,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(o){let{el:{content:e},parts:t}=this._$AD,s=(o?.creationScope??Ze).importNode(e,!0);Ue.currentNode=s;let i=Ue.nextNode(),n=0,a=0,l=t[0];for(;l!==void 0;){if(n===l.index){let c;l.type===2?c=new lt(i,i.nextSibling,this,o):l.type===1?c=new l.ctor(i,l.name,l.strings,this,o):l.type===6&&(c=new ss(i,this,o)),this._$AV.push(c),l=t[++a]}n!==l?.index&&(i=Ue.nextNode(),n++)}return Ue.currentNode=Ze,s}p(o){let e=0;for(let t of this._$AV)t!==void 0&&(t.strings!==void 0?(t._$AI(o,t,e),e+=t.strings.length-2):t._$AI(o[e])),e++}},lt=class d{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(o,e,t,s){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=o,this._$AB=e,this._$AM=t,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let o=this._$AA.parentNode,e=this._$AM;return e!==void 0&&o?.nodeType===11&&(o=e.parentNode),o}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(o,e=this){o=Ye(this,o,e),Et(o)?o===p||o==null||o===""?(this._$AH!==p&&this._$AR(),this._$AH=p):o!==this._$AH&&o!==Re&&this._(o):o._$litType$!==void 0?this.$(o):o.nodeType!==void 0?this.T(o):Ni(o)?this.k(o):this._(o)}O(o){return this._$AA.parentNode.insertBefore(o,this._$AB)}T(o){this._$AH!==o&&(this._$AR(),this._$AH=this.O(o))}_(o){this._$AH!==p&&Et(this._$AH)?this._$AA.nextSibling.data=o:this.T(Ze.createTextNode(o)),this._$AH=o}$(o){let{values:e,_$litType$:t}=o,s=typeof t=="number"?this._$AC(o):(t.el===void 0&&(t.el=At.createElement(Bi(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===s)this._$AH.p(e);else{let i=new Jt(s,this),n=i.u(this.options);i.p(e),this.T(n),this._$AH=i}}_$AC(o){let e=Oi.get(o.strings);return e===void 0&&Oi.set(o.strings,e=new At(o)),e}k(o){Ns(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,t,s=0;for(let i of o)s===e.length?e.push(t=new d(this.O(Tt()),this.O(Tt()),this,this.options)):t=e[s],t._$AI(i),s++;s<e.length&&(this._$AR(t&&t._$AB.nextSibling,s),e.length=s)}_$AR(o=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);o!==this._$AB;){let t=Hi(o).nextSibling;Hi(o).remove(),o=t}}setConnected(o){this._$AM===void 0&&(this._$Cv=o,this._$AP?.(o))}},Qe=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(o,e,t,s,i){this.type=1,this._$AH=p,this._$AN=void 0,this.element=o,this.name=e,this._$AM=s,this.options=i,t.length>2||t[0]!==""||t[1]!==""?(this._$AH=Array(t.length-1).fill(new String),this.strings=t):this._$AH=p}_$AI(o,e=this,t,s){let i=this.strings,n=!1;if(i===void 0)o=Ye(this,o,e,0),n=!Et(o)||o!==this._$AH&&o!==Re,n&&(this._$AH=o);else{let a=o,l,c;for(o=i[0],l=0;l<i.length-1;l++)c=Ye(this,a[t+l],e,l),c===Re&&(c=this._$AH[l]),n||=!Et(c)||c!==this._$AH[l],c===p?o=p:o!==p&&(o+=(c??"")+i[l+1]),this._$AH[l]=c}n&&!s&&this.j(o)}j(o){o===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,o??"")}},Xt=class extends Qe{constructor(){super(...arguments),this.type=3}j(o){this.element[this.name]=o===p?void 0:o}},es=class extends Qe{constructor(){super(...arguments),this.type=4}j(o){this.element.toggleAttribute(this.name,!!o&&o!==p)}},ts=class extends Qe{constructor(o,e,t,s,i){super(o,e,t,s,i),this.type=5}_$AI(o,e=this){if((o=Ye(this,o,e,0)??p)===Re)return;let t=this._$AH,s=o===p&&t!==p||o.capture!==t.capture||o.once!==t.once||o.passive!==t.passive,i=o!==p&&(t===p||s);s&&this.element.removeEventListener(this.name,this,t),i&&this.element.addEventListener(this.name,this,o),this._$AH=o}handleEvent(o){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,o):this._$AH.handleEvent(o)}},ss=class{constructor(o,e,t){this.element=o,this.type=6,this._$AN=void 0,this._$AM=e,this.options=t}get _$AU(){return this._$AM._$AU}_$AI(o){Ye(this,o)}},Ki={M:Ds,P:Ce,A:Os,C:1,L:ji,R:Jt,D:Ni,V:Ye,I:lt,H:Qe,N:es,U:ts,B:Xt,F:ss},Na=Vs.litHtmlPolyfillSupport;Na?.(At,lt),(Vs.litHtmlVersions??=[]).push("3.3.3");var Gi=(d,o,e)=>{let t=e?.renderBefore??o,s=t._$litPart$;if(s===void 0){let i=e?.renderBefore??null;t._$litPart$=s=new lt(o.insertBefore(Tt(),i),i,void 0,e??{})}return s._$AI(d),s};var Fs=globalThis,T=class extends Pe{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let o=super.createRenderRoot();return this.renderOptions.renderBefore??=o.firstChild,o}update(o){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(o),this._$Do=Gi(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return Re}};T._$litElement$=!0,T.finalized=!0,Fs.litElementHydrateSupport?.({LitElement:T});var Wa=Fs.litElementPolyfillSupport;Wa?.({LitElement:T});(Fs.litElementVersions??=[]).push("4.2.2");var Fa={attribute:!0,type:String,converter:kt,reflect:!1,hasChanged:Yt},Ba=(d=Fa,o,e)=>{let{kind:t,metadata:s}=e,i=globalThis.litPropertyMetadata.get(s);if(i===void 0&&globalThis.litPropertyMetadata.set(s,i=new Map),t==="setter"&&((d=Object.create(d)).wrapped=!0),i.set(e.name,d),t==="accessor"){let{name:n}=e;return{set(a){let l=o.get.call(this);o.set.call(this,a),this.requestUpdate(n,l,d,!0,a)},init(a){return a!==void 0&&this.C(n,void 0,d,a),a}}}if(t==="setter"){let{name:n}=e;return function(a){let l=this[n];o.call(this,a),this.requestUpdate(n,l,d,!0,a)}}throw Error("Unsupported decorator location: "+t)};function w(d){return(o,e)=>typeof e=="object"?Ba(d,o,e):((t,s,i)=>{let n=s.hasOwnProperty(i);return s.constructor.createProperty(i,t),n?Object.getOwnPropertyDescriptor(s,i):void 0})(d,o,e)}function g(d){return w({...d,state:!0,attribute:!1})}var Ui={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},ns=d=>(...o)=>({_$litDirective$:d,values:o}),dt=class{constructor(o){}get _$AU(){return this._$AM._$AU}_$AT(o,e,t){this._$Ct=o,this._$AM=e,this._$Ci=t}_$AS(o,e){return this.update(o,e)}update(o,e){return this.render(...e)}};var{I:ja}=Ki,Zi=d=>d;var Yi=()=>document.createComment(""),pt=(d,o,e)=>{let t=d._$AA.parentNode,s=o===void 0?d._$AB:o._$AA;if(e===void 0){let i=t.insertBefore(Yi(),s),n=t.insertBefore(Yi(),s);e=new ja(i,n,d,d.options)}else{let i=e._$AB.nextSibling,n=e._$AM,a=n!==d;if(a){let l;e._$AQ?.(d),e._$AM=d,e._$AP!==void 0&&(l=d._$AU)!==n._$AU&&e._$AP(l)}if(i!==s||a){let l=e._$AA;for(;l!==i;){let c=Zi(l).nextSibling;Zi(t).insertBefore(l,s),l=c}}}return e},Ie=(d,o,e=d)=>(d._$AI(o,e),d),Ka={},as=(d,o=Ka)=>d._$AH=o,Qi=d=>d._$AH,rs=d=>{d._$AR(),d._$AA.remove()};var oe=ns(class extends dt{constructor(){super(...arguments),this.key=p}render(d,o){return this.key=d,o}update(d,[o,e]){return o!==this.key&&(as(d),this.key=o),e}});var Ji=(d,o,e)=>{let t=new Map;for(let s=o;s<=e;s++)t.set(d[s],s);return t},D=ns(class extends dt{constructor(d){if(super(d),d.type!==Ui.CHILD)throw Error("repeat() can only be used in text expressions")}dt(d,o,e){let t;e===void 0?e=o:o!==void 0&&(t=o);let s=[],i=[],n=0;for(let a of d)s[n]=t?t(a,n):n,i[n]=e(a,n),n++;return{values:i,keys:s}}render(d,o,e){return this.dt(d,o,e).values}update(d,[o,e,t]){let s=Qi(d),{values:i,keys:n}=this.dt(o,e,t);if(!Array.isArray(s))return this.ut=n,i;let a=this.ut??=[],l=[],c,_,m=0,v=s.length-1,b=0,f=i.length-1;for(;m<=v&&b<=f;)if(s[m]===null)m++;else if(s[v]===null)v--;else if(a[m]===n[b])l[b]=Ie(s[m],i[b]),m++,b++;else if(a[v]===n[f])l[f]=Ie(s[v],i[f]),v--,f--;else if(a[m]===n[f])l[f]=Ie(s[m],i[f]),pt(d,l[f+1],s[m]),m++,f--;else if(a[v]===n[b])l[b]=Ie(s[v],i[b]),pt(d,s[m],s[v]),v--,b++;else if(c===void 0&&(c=Ji(n,b,f),_=Ji(a,m,v)),c.has(a[m]))if(c.has(a[v])){let $=_.get(n[b]),k=$!==void 0?s[$]:null;if(k===null){let C=pt(d,s[m]);Ie(C,i[b]),l[b]=C}else l[b]=Ie(k,i[b]),pt(d,s[m],k),s[$]=null;b++}else rs(s[v]),v--;else rs(s[m]),m++;for(;b<=f;){let $=pt(d,l[f+1]);Ie($,i[b]),l[b++]=$}for(;m<=v;){let $=s[m++];$!==null&&rs($)}return this.ut=n,as(d,l),Re}});var Ga={nothing_playing:"Nichts l\xE4uft",no_player:"Kein Player gew\xE4hlt",player_missing:"Player nicht gefunden",not_ready:"Mixtape ist nicht eingerichtet oder startet noch",not_connected:"Keine Verbindung zu Music Assistant",play:"Wiedergabe",pause:"Pause",next:"N\xE4chster Titel",previous:"Vorheriger Titel",rotation:"Rotation",rotation_start:"Rotation starten",stage_fold:"Player einklappen",stage_unfold:"Player ausklappen",rotation_stop:"Rotation beenden",rotation_on:"Rotation l\xE4uft",rotation_off:"Rotation ist aus",rotation_custom:"Eigene Einstellung",volume:"Lautst\xE4rke",mute:"Stumm",open_player:"Gro\xDFen Player \xF6ffnen",close:"Schlie\xDFen",up_next:"Danach",queue:"Warteschlange",tab_short_queue:"Warteliste",mix:"Mix",settings:"Einstellungen",tab_short_settings:"Optionen",more_actions:"Weitere Aktionen",lyrics:"Songtext",lyrics_none:"Kein Songtext gefunden.",party_view:"Party-Ansicht",party_panel:"Party-Einstellungen",party_look:"Ansicht",party_look_cover:"Cover",party_look_stage:"B\xFChne",party_look_poster:"Poster",party_code:"QR-Code",size_small:"Klein",size_medium:"Mittel",size_large:"Gro\xDF",party_lyrics:"Songtext",party_nameless:"Ohne Namen",party_ends_after:"Endet ohne Nutzung nach",party_idle_less:"Fr\xFCher beenden",party_idle_more:"Sp\xE4ter beenden",party_requests:"W\xFCnsche",party_from_mix:"Danach aus dem Mix",party_new_request:"Neuer Wunsch",party_karaoke:"Karaoke",party_request:"Wunsch",party_boost:"Vorgezogen",party_invite:"Scannen und Songs w\xFCnschen",party_join:"Scannen und mitmachen",party_first:"W\xFCnsch dir den ersten Song.",party_closed:"Gerade l\xE4uft keine Party. Starten darf sie, wer daf\xFCr freigegeben ist.",party_no_player:"Gerade l\xE4uft keine Party. Zum Starten die Party-Ansicht bei einem Player \xF6ffnen.",party_begin:"Party starten?",party_begin_hint:"G\xE4ste scannen dann den Code und w\xFCnschen sich Songs auf {player}.",party_filler:"Wenn keine W\xFCnsche da sind, spielt",party_filler_none:"Nichts, nur W\xFCnsche",party_rotation_on:"Die laufende Rotation spielt weiter, W\xFCnsche kommen davor.",party_start:"Party starten",party_starting:"Startet \u2026",party_end:"Party beenden",party_end_question:"Party beenden?",party_end_hint:"G\xE4ste k\xF6nnen sich dann nichts mehr w\xFCnschen. Die Musik l\xE4uft weiter.",party_missing:"Das Party-Plugin ist in Music Assistant ausgeschaltet.",party_none:"F\xFCr die Party braucht es das Party-Plugin von Music Assistant.",party_settings:"Party",party_settings_hint:"Gastzugang, Ansicht und automatisches Ende",party_page_hint:"Gilt f\xFCr alle. Eine laufende Party \xFCbernimmt \xC4nderungen nach wenigen Sekunden.",party_denied:"Ein Admin hat festgelegt, dass du die Party nicht starten oder \xE4ndern darfst.",party_name:"Name der Party",party_text:"Text neben dem Code",party_can_add:"Songs w\xFCnschen",party_can_boost:"Songs vorziehen",party_can_skip:"Songs \xFCberspringen",party_guests:"G\xE4ste d\xFCrfen",party_idle:"Endet ohne Nutzung nach",party_idle_hint:"Als Nutzung z\xE4hlen W\xFCnsche, Vorziehen und eine offene Party-Ansicht, w\xE4hrend Musik l\xE4uft. Gilt f\xFCr Partys, die in Mixtape gestartet wurden.",party_idle_never:"Nie",hour_one:"1 Stunde",rights:"Berechtigungen",rights_hint:"Wer was darf",rights_page_hint:"Admins d\xFCrfen immer alles.",rights_party:"Party starten, beenden und einstellen",lyrics_from_lrclib:"Songtext von LRCLIB",sleep_timer:"Schlummer-Timer",sleep_off:"Aus",sleep_minutes:"{n} Min.",sleep_left:"Stoppt in {time}",sleep_set:"Stoppt in {n} Minuten",sleep_cleared:"Schlummer-Timer aus",radio:"Mehr davon",radio_started:"Mehr wie \u201E{title}\u201C l\xE4uft",add_library:"Zur Mediathek hinzuf\xFCgen",added_library:"\u201E{title}\u201C ist in der Mediathek",add_playlist:"Zur Playlist hinzuf\xFCgen",added_playlist:"Zu \u201E{name}\u201C hinzugef\xFCgt",no_playlists:"Keine Playlist, die sich \xE4ndern l\xE4sst.",play_on:"Auf anderem Ger\xE4t abspielen",why:"Warum dieser Song?",why_rank:"Platz {rank} von {songs}",why_interval:"Kommt {when}",why_relative:"{n}\xD7 so oft wie ein durchschnittlicher Song der Auswahl",why_rating:"Bewertung",why_age:"Alter",why_skips:"\xDCbersprungen",why_factor:"\xD7{n}",why_age_days:"{n} alt",why_excluded:"Mit diesen Einstellungen kommt dieser Song nicht vor.",why_plays:"{done} ganz geh\xF6rt, {skipped} \xFCbersprungen",ma_shuffle:"Zufallswiedergabe von Music Assistant",repeat_off:"Wiederholen: aus",repeat_all:"Wiederholen: alle",repeat_one:"Wiederholen: ein Titel",suggestions:"Weiterh\xF6ren",resume:"Fortsetzen",recent:"Zuletzt geh\xF6rt",cat_recent:"Entdecken",group:"Zur Gruppe",ungroup:"Aus Gruppe",leave_group:"Gruppe verlassen",listen_along:"Mith\xF6ren",in_group:"In deiner Gruppe",grouped_with:"H\xF6rt mit \u201E{name}\u201C",stats:"Statistik",stats_songs:"Songs",stats_rated:"bewertet",stats_favorites:"Favoriten",stats_plays:"Wiedergaben",stats_hours:"Stunden geh\xF6rt",stats_days:"Wiedergaben der letzten 14 Tage",stats_today:"heute",stats_days_ago:"vor {n} Tagen",stats_yesterday:"gestern",stats_day_plays:"{n} Wiedergaben",stats_ratings:"Verteilung der Bewertungen",stats_top_month:"Meistgeh\xF6rt in den letzten 30 Tagen",stats_top_ever:"Meistgeh\xF6rt insgesamt",stats_forgotten:"Lange nicht geh\xF6rt",stats_forgotten_hint:"Favoriten und Songs ab 4 Sternen, deren letzte Wiedergabe am l\xE4ngsten her ist",stats_empty:"Noch keine Wiedergaben protokolliert.",stats_times:"{n}\xD7",refresh:"Aktualisieren",source:"Quelle",source_library:"Ganze Mediathek",rating_round:"Bewertungsrunde",rating_round_hint:"Spielt nur Songs, die noch keine Bewertung haben",only_unrated:"Nur unbewertete Songs",skip_learning:"Aus \xDCberspringen lernen",skip_learning_hint:"Oft \xFCbersprungene Songs kommen seltener. Standardm\xE4\xDFig aus.",curve:"Wie oft nach Alter",curve_hover:"{age} alt: {n}\xD7 so oft wie am h\xE4ufigsten",age_now:"neu",export:"Exportieren",link_to:"Verkn\xFCpfen",link_search:"Titel in der Mediathek suchen",linked:"\u201E{title}\u201C verkn\xFCpft",ed_lyrics_online:"Songtexte auch von LRCLIB laden",ed_pause_view:"Nach Pause",ed_pause_overlay:"Vorschl\xE4ge \xFCber dem Cover",ed_pause_none:"Nichts zeigen",ed_effects:"Darstellung",ed_effects_full:"Volle Effekte",ed_effects_lite:"Sparmodus f\xFCr schwache Displays",library:"Mediathek",search_placeholder:"Suchen in Mediathek und Katalog",clear:"Leeren",cat_playlist:"Playlists",cat_album:"Alben",cat_artist:"K\xFCnstler",cat_track:"Titel",only_favorites:"Nur Favoriten",sort_by:"Sortieren nach",sort_name:"Name",sort_added:"Hinzugef\xFCgt",sort_released:"Erschienen",sort_rating:"Bewertung",sort_reverse:"Reihenfolge umkehren",empty_list:"Nichts gefunden.",loading:"L\xE4dt \u2026",load_more:"Mehr laden",back:"Zur\xFCck",play_all:"Abspielen",add_end:"Ans Ende",added_end:"\u201E{title}\u201C steht am Ende",playing_now:"\u201E{title}\u201C wird abgespielt",playing_from:"Ab \u201E{title}\u201C: {n} Songs",playing_after:"Nach diesem Song, ab \u201E{title}\u201C: {n} Songs",replace_question:"Es l\xE4uft gerade etwas. Warteschlange ersetzen?",replace:"Ersetzen",rather_next:"Lieber als N\xE4chstes",after_this:"Nach diesem Song",waiting_question:"In der Warteschlange warten {n} Titel. Ersetzen oder Rotation danach starten?",start_after:"Danach starten",in_library:"In der Mediathek",need_player:"W\xE4hle zuerst einen Player.",count_tracks:"{n} Titel",devices:"Ger\xE4te",dev_here:"Hier spielt es",dev_saved:"Gespeicherte Gruppen",dev_others:"Andere Ger\xE4te",where_label:"Spielt auf {name}. Ger\xE4te \xF6ffnen",control:"Steuern",controlling:"Wird hier gesteuert",bring_here:"Hierher holen",brought_here:"Musik von \u201E{name}\u201C geholt",state_playing:"Spielt",state_paused:"Pausiert",state_idle:"Bereit",state_off:"Nicht erreichbar",no_devices:"Keine Player von Music Assistant gefunden.",queue_empty:"Die Warteschlange ist leer.",queue_yours:"Von dir eingereiht",queue_auto:"Automatisch",queue_more:"und {n} weitere",play_now:"Jetzt abspielen",play_from:"Ab hier abspielen",play_next:"Als N\xE4chstes",remove:"Entfernen",removed:"\u201E{title}\u201C entfernt",moved_next:"\u201E{title}\u201C kommt als N\xE4chstes",undo:"R\xFCckg\xE4ngig",removed_mark:"Entfernt",drag_row:"Ziehen zum Verschieben",move_up:"Nach oben",move_down:"Nach unten",failed:"Das hat nicht geklappt: {detail}",rate:"Bewerten",favorite:"Favorit",rated_stars:"{n} Sterne",rated_star:"1 Stern",rated_none:"Bewertung entfernt",favorite_on:"Als Favorit markiert",favorite_off:"Favorit entfernt",presets:"Presets",weighting:"Gewichtung",rating_strength:"Bewertung z\xE4hlt",rating_strength_low:"kaum",rating_strength_high:"stark",steepness:"Alter z\xE4hlt",steepness_low:"mehr \xE4ltere",steepness_high:"mehr neue",date:"Alter gemessen ab",date_added:"Hinzugef\xFCgt",date_released:"Erschienen",weight_favorite:"Favoriten",weight_other:"Ohne Herz",weight_new:"Noch nie ganz geh\xF6rt",details:"Feinheiten",peak:"Am h\xE4ufigsten",peak_now:"das Neueste",curvature:"Verlauf",curvature_low:"flacht ab",curvature_high:"f\xE4llt steiler",unrated_stars:"Unbewertet z\xE4hlt wie",filters:"Filter",added_last:"Hinzugef\xFCgt in den letzten",all:"alle",months:"{n} Monate",month:"1 Monat",years:"{n} Jahre",year:"1 Jahr",min_rating:"Mindestens",any:"egal",include_unrated:"Unbewertete Songs spielen",released_from:"Erschienen ab",released_to:"Erschienen bis",year_hint:"Jahr",genres:"Genres",options:"Wiederholungen",repeat_hours:"Song nicht wiederholen f\xFCr",off:"aus",hours:"{n} Stunden",days:"{n} Tage",week:"1 Woche",artist_gap:"Titel Abstand je K\xFCnstler",preview:"So oft kommt ein Song",preview_songs:"{n} Songs in der Auswahl, bei etwa {p} Songs am Tag",preview_empty:"Mit diesen Filtern bleibt kein Song \xFCbrig.",group_month:"Bis 1 Monat alt",group_months:"1 bis 12 Monate alt",group_years:"1 bis 5 Jahre alt",group_decade:"\xC4lter als 5 Jahre",group_count:"{n} Songs",every_day_n:"ca. {n}\xD7 t\xE4glich",every_day:"etwa t\xE4glich",every_days:"alle ~{n} Tage",every_weeks:"alle ~{n} Wochen",every_months:"alle ~{n} Monate",every_year:"~1\xD7 pro Jahr",every_years:"alle ~{n} Jahre",save_preset:"Als Preset speichern",update_preset:"\u201E{name}\u201C aktualisieren",delete_preset:"Preset l\xF6schen",delete_confirm:"\u201E{name}\u201C wirklich l\xF6schen?",preset_name:"Name des Presets",save:"Speichern",cancel:"Abbrechen",delete:"L\xF6schen",saved:"Preset gespeichert",rating_mode:"Bewertungsart",mode_heart:"Herz",mode_stars:"Sterne",threshold:"Favorit ab",threshold_60:"3 Sternen",threshold_80:"4 Sternen",threshold_100:"5 Sternen",half_stars:"Halbe Sterne",changes:"Alle Bewertungen bleiben erhalten. Bei {n} Songs werden Herz und Sterne angeglichen, auch beim Musikanbieter.",changes_none:"Alle Bewertungen bleiben erhalten. Es \xE4ndert sich nichts.",apply:"\xDCbernehmen",applied:"Einstellungen gespeichert",view_history:"Verlauf",stats_overview:"\xDCberblick",set_group_insights:"R\xFCckblick",set_group_music:"Musik",set_group_admin:"Verwaltung",set_stats_hint:"Songs, Wiedergaben und Bestenlisten",set_history_hint:"\xC4nderungen ansehen und zur\xFCcknehmen",set_rating:"Bewertung",set_rating_from:"Favorit ab {value}",set_lib_ma:"Music Assistant f\xFChrt",set_lib_mixtape:"Mixtape f\xFChrt",set_transfer:"Import und Export",set_transfer_hint:"Aus anderen Programmen \xFCbernehmen oder als Datei sichern",set_transfer_auto:"Regelm\xE4\xDFiger Export ist an",set_open_waiting:"Warten auf deine Entscheidung",set_open_none:"Nichts offen",set_tags_none:"Noch keine Tags",set_tags_one:"Ein Tag",set_tags_count:"{n} Tags",set_follow_hint:"Neue Alben und Singles deiner K\xFCnstler",set_former_hint:"Entfernte und bewertete Songs au\xDFerhalb der Mediathek",set_profiles_hint:"Personen, Profile und f\xFCr wen Player spielen",set_profile_own:"Eigene Mediathek",set_discover:"Entdecken",set_discover_hint:"Welche Zeilen erscheinen",disc_page_hint:"Welche Zeilen \u201EEntdecken\u201C in der Mediathek zeigt.",set_display:"Darstellung",disp_page_hint:"Gilt nur auf diesem Ger\xE4t und geht den Einstellungen der Card vor.",disp_lite:"Sparmodus",disp_lite_hint:"Weniger Effekte, f\xFCr schwache Displays",disp_accent:"Akzentfarbe aus dem Cover",disp_lyrics_online:"Songtexte aus dem Netz",disp_lyrics_online_hint:"Fehlen sie bei Music Assistant, fragt Mixtape bei LRCLIB.",disp_pause:"Vorschl\xE4ge nach einer Pause",disp_pause_hint:"\xDCber dem Cover, wenn die Musik eine Weile pausiert",disp_own:"Dieses Ger\xE4t weicht von den Einstellungen der Card ab.",disp_reset:"Wie in der Card",disp_card:"Wie in der Card",disp_lite_on:"Sparmodus an",disp_own_short:"Eigene Einstellung",set_notify:"Benachrichtigungen",set_notify_hint:"Neuerscheinungen und \xC4nderungen an deinem Profil",notify_page_hint:"Gilt f\xFCr dein Profil.",notify_releases:"Neu von deinen K\xFCnstlern",notify_releases_hint:"Neue Alben und Singles der K\xFCnstler, denen du folgst",notify_changes:"\xC4nderungen an deinem Profil",notify_changes_hint:"Wenn jemand anderes etwas an deinem Profil \xE4ndert",notify_target:"Senden an",notify_target_ha:"Home Assistant",notify_target_ha_hint:"Erscheint unter den Benachrichtigungen von Home Assistant. Die sieht jeder Benutzer.",notify_target_phone_hint:"Kommt als Mitteilung auf dieses Handy. Ist es nicht erreichbar, landet sie in Home Assistant.",hist_keep:"Eintr\xE4ge behalten",hist_keep_month:"1 Monat",hist_keep_months:"{n} Monate",disc_fam_new_releases:"Neu von deinen K\xFCnstlern",disc_fam_new_releases_hint:"Neue Alben und Singles der K\xFCnstler, denen du folgst",disc_fam_provider:"Vorschl\xE4ge deines Dienstes",disc_fam_provider_hint:"Was der Anbieter f\xFCr dich zusammenstellt, etwa die Sender von Apple Music. Nur im Hauptprofil.",disc_fam_similar:"\xC4hnliche K\xFCnstler",disc_fam_similar_hint:"K\xFCnstler wie die, die du magst, noch nicht in deiner Mediathek",disc_fam_fresh_tracks:"Neue Titel f\xFCr dich",disc_fam_fresh_tracks_hint:"Ein Mix aus den besten Songs dieser \xE4hnlichen K\xFCnstler",disc_fam_recent:"Zuletzt geh\xF6rt",disc_fam_recent_hint:"Alben und Playlists, die zuletzt liefen",hist_keep_year:"1 Jahr",hist_keep_years:"{n} Jahre",pref_library_tap:"Tippen auf einen Song",pref_tap_actions:"Aktionen zeigen",pref_tap_play:"Sofort spielen",pref_tap_from:"Ab hier abspielen",pref_tap_next:"Als N\xE4chstes",pref_tap_end:"Ans Ende",pref_confirm_replace:"Fragen, bevor laufende Musik ersetzt wird",pref_start_tab:"Startansicht des gro\xDFen Players",pref_start_last:"Zuletzt offen",pref_script:"Kyrillische Namen",pref_script_original:"Wie beim Dienst",pref_script_latin:"Deutsche Umschrift",pref_script_both:"Beides",pref_script_hint:"\u201E\u041A\u0430\u0442\u044F \u041B\u0435\u043B\u044C\u201C als \u201EKatja Lel\u201C. Die Suche findet Songs unter beiden Namen.",set_group_care:"Mediathek pflegen",set_group_general:"Allgemein",set_unav_hint:"Songs, die kein Dienst abspielen kann",set_controls_hint:"Nachfragen, Wischen, Ger\xE4teliste",set_controls_profile:"Gilt f\xFCr dein Profil auf allen Ger\xE4ten.",set_device_hint:"Damit startet Mixtape hier",set_device_auto:"Automatisch",set_versions_open:"Ob zwei Eintr\xE4ge dieselbe Aufnahme sind, fragt Mixtape unter \u201EOffene Zuordnungen\u201C.",range_today:"Heute",range_week:"7 Tage",range_month:"30 Tage",range_all:"Alles",filter_kind:"Art",filter_origin:"Herkunft",all_kinds:"Alle Arten",all_origins:"Jede Herkunft",all_profiles:"Alle Profile",kind_rating:"Bewertung",kind_library:"Mediathek",kind_preset:"Preset",kind_setting:"Bewertungsart",kind_playlist:"Playlist",kind_link:"Verkn\xFCpfung",kind_profile:"Profil",kind_undo:"Zur\xFCckgenommen",origin_card:"Card",origin_voice:"Sprachbefehl",origin_action:"Aktion",origin_automation:"Automation",origin_sync:"Music Assistant",origin_system:"Mixtape",origin_undo:"Zur\xFCcknehmen",origin_legacy:"Vor dem Protokoll",history_empty:"Keine \xC4nderungen in diesem Zeitraum",today:"Heute",yesterday:"Gestern",unrated:"unbewertet",on:"an",undone_mark:"zur\xFCckgenommen",show_parts:"{n} Einzelne zeigen",undo_change:"Zur\xFCcknehmen",undo_shown:"Alles Gezeigte zur\xFCcknehmen",undo_entry:"{n} \xC4nderungen zur\xFCckgenommen",undo_will:"{n} \xC4nderungen werden zur\xFCckgenommen.",undo_nothing:"Hier gibt es nichts zur\xFCckzunehmen.",undo_conflicts:"{n} davon wurden seitdem noch einmal ge\xE4ndert und bleiben, wie sie jetzt sind, au\xDFer mit \u201ETrotzdem alle\u201C.",undo_impossible:"{n} lassen sich nicht zur\xFCcknehmen, etwa Verkn\xFCpfungen.",undo_outside:"Was bei Music Assistant ankam, wird dort ebenfalls zur\xFCckgesetzt.",undo_without_changed:"Ohne die ge\xE4nderten",undo_anyway:"Trotzdem alle",undo_conflicts_pick:"{n} davon wurden seitdem noch einmal ge\xE4ndert. Sie bleiben, wie sie jetzt sind, au\xDFer du hakst sie an.",undo_conflict_unnamed:"Ohne Namen",undo_from_here:"Alles ab hier",undo_from_here_title:"Alles ab {time} zur\xFCcknehmen",undo_moment:"Ab Zeitpunkt zur\xFCcknehmen",undo_moment_pick:"Zeitpunkt",undo_all_profiles:"Betrifft alle Profile, nicht nur deines.",filter_person:"Person",all_people:"Jede Person",undone_done:"{n} \xC4nderungen zur\xFCckgenommen",undone_failed:"{n} zur\xFCckgenommen, {failed} bei Music Assistant fehlgeschlagen",songs_in:"{n} Songs in die Mediathek",songs_out:"{n} Songs aus der Mediathek",library_in:"In die Mediathek",library_out:"Aus der Mediathek",library_copied:"Mediathek von {name} \xFCbernommen",preset_created:"Angelegt",preset_deleted:"Gel\xF6scht",preset_changed:"Ge\xE4ndert",playlist_added:"{n} Songs hinzugef\xFCgt",linked_with:"Verkn\xFCpft mit {title}",same_recordings:"{n} gleiche Aufnahmen zusammengef\xFChrt",same_recordings_detail:"Single und Album, gleiche L\xE4nge",user_assigned:"Benutzer einem Profil zugeordnet",profile_created:"Profil angelegt",profile_deleted:"Profil gel\xF6scht",rating_profile_hint:"Gilt f\xFCr dein Profil {name}.",plays_for:"Spielt f\xFCr {name}",profile:"Profil",profile_hint_main:"Deine Mediathek und deine Herzen sind die von Music Assistant.",profile_hint_own:"Deine Mediathek liegt in Mixtape. Was du hinzuf\xFCgst oder mit einem Herz markierst, kommt nicht beim Konto des Anbieters an.",profile_name:"Name",profile_saved:"Gespeichert",copy_library:"Mediathek \xFCbernehmen",copy_library_hint:"Holt die Songs eines anderen Profils in deine Mediathek, ohne Bewertungen und Herzen.",copy_from:"Von",copy_all:"Alle Songs",copy_favorites:"Nur Favoriten",copied:"{n} Songs \xFCbernommen",profiles_admin:"Profile verwalten",people:"Personen",people_hint:"Wer sich bei Home Assistant anmeldet, handelt als das gew\xE4hlte Profil. So z\xE4hlt ein Benutzer f\xFCr ein Terminal als du.",own_new_profile:"Eigenes Profil (neu)",not_used_yet:"Noch nicht genutzt",profiles_list:"Profile",main_badge:"Hauptprofil",delete_profile_question:"\u201E{name}\u201C mit Mediathek, Bewertungen, Presets und Wiedergaben l\xF6schen?",deleted_profile:"Profil \u201E{name}\u201C gel\xF6scht",player_defaults:"Player",player_defaults_hint:"F\xFCr wen ein Player spielt, solange niemand dort Musik gestartet hat.",ed_entity:"Player von Music Assistant",ed_entity_help:"Leer lassen, um den Player \xFCber View Assist oder den zuerst spielenden Player zu w\xE4hlen.",ed_size:"Gr\xF6\xDFe",ed_size_auto:"Automatisch nach Platz",ed_size_icon:"Nur Symbol",ed_size_mini:"Mini",ed_size_compact:"Kompakt",ed_size_medium:"Mittel",ed_size_large:"Gro\xDF",ed_view_assist_sensor:"View-Assist-Sensor",ed_fallback_entity:"Ersatz-Player",ed_show_next:"\u201EDanach\u201C anzeigen",ed_show_volume:"Lautst\xE4rke anzeigen",ed_swipe:"Wischen f\xFCr Weiter und Zur\xFCck",ed_accent_from_cover:"Akzentfarbe aus dem Cover",card_description:"Player f\xFCr Music Assistant mit Bewertung und Rotation",remove_library:"Aus der Mediathek entfernen",remove_library_sure:"Wirklich aus der Mediathek entfernen?",go_album:"Zum Album",go_artist:"Zum K\xFCnstler",go_missing:"\u201E{name}\u201C nicht gefunden",block_song:"Nicht mehr spielen",remove_library_question:"\u201E{title}\u201C aus der Mediathek entfernen? Es verschwindet auch bei deinem Musikanbieter, sofern Music Assistant dort l\xF6schen kann. Mixtape beh\xE4lt Bewertung, Hinzuf\xFCgedatum und Wiedergaben.",removed_library:"\u201E{title}\u201C ist nicht mehr in der Mediathek",back_in_library:"\u201E{title}\u201C ist wieder in der Mediathek",prefs:"Bedienung",pref_confirm_remove:"Vor dem Entfernen aus der Mediathek fragen",pref_swipe_right:"Ganz nach rechts wischen in der Mediathek",group_tag:"Gruppe",group_volume:"Ganze Gruppe",edit_members:"Mitglieder bearbeiten",group_changed:"ge\xE4ndert",group_adopt:"F\xFCr {name} \xFCbernehmen",group_reset_button:"Zur\xFCcksetzen",group_adopted:"\u201E{name}\u201C \xFCbernimmt die neue Zusammensetzung",group_reset:"\u201E{name}\u201C ist wieder wie gespeichert",group_rejoin:"Zur\xFCckholen",plays_elsewhere:"spielt gerade etwas anderes",group_lost_one:"{name} ist nicht erreichbar und spielt nicht mit",group_lost:"{n} Ger\xE4te sind nicht erreichbar und spielen nicht mit",sleep_set_group:"Die Gruppe h\xE4lt in {n} Minuten an",rotation_started_on:"Rotation l\xE4uft auf {name}",rotation_stopped:"Rotation beendet",group_options:"Gruppe speichern, umbenennen oder l\xF6schen",group_restore_hint:"Tippen: Gruppe herstellen \xB7 Gedr\xFCckt halten: umbenennen oder l\xF6schen",pref_room_headings:"Raumnamen in der Ger\xE4teliste",group_save:"Gruppe speichern",group_name:"Name der Gruppe",group_saved:"Gruppe \u201E{name}\u201C gespeichert",group_deleted:"Gruppe \u201E{name}\u201C gel\xF6scht",group_restore:"Gruppe herstellen",group_restored:"Gruppe \u201E{name}\u201C hergestellt",no_room:"Ohne Raum",rename:"Umbenennen",dissolve_group:"Gruppe aufl\xF6sen",devices_gone:"Nicht erreichbar ({n})",unmute:"Ton an",this_device:"Dieses Ger\xE4t",new_playlist:"Neue Playlist \u2026",playlist_name:"Name der Playlist",create:"Anlegen",added_new_playlist:"\u201E{title}\u201C ist in der neuen Playlist \u201E{name}\u201C",lyrics_offset_later:"Text {n} s sp\xE4ter",lyrics_offset_earlier:"Text {n} s fr\xFCher",lyrics_offset_none:"Text ohne Versatz",lyrics_later:"Text sp\xE4ter",lyrics_earlier:"Text fr\xFCher",radio_like:"\xC4hnliche Titel wie \u201E{title}\u201C",radio_source:"Quelle",radio_library:"Nur meine Mediathek",radio_catalog:"Alles",radio_now:"Sofort spielen",radio_queued:"{n} \xE4hnliche Titel eingereiht",radio_playing:"{n} \xE4hnliche Titel laufen jetzt",radio_none:"Keine \xE4hnlichen Titel gefunden",radio_removed:"Die \xE4hnlichen Titel sind wieder entfernt",card_updated:"Mixtape wurde aktualisiert.",reload:"Neu laden",later:"Sp\xE4ter",in_your_library:"In deiner Mediathek",in_catalog:"Im Katalog von {provider}",in_catalog_any:"Im Katalog des Anbieters",rate_song:"\u201E{title}\u201C bewerten",why_short:"Warum?",tags:"Tags",tag_new:"Neuer Tag",tag_name:"Name des Tags",tag_color:"Farbe",color_red:"Rot",color_orange:"Orange",color_yellow:"Gelb",color_green:"Gr\xFCn",color_teal:"T\xFCrkis",color_blue:"Blau",color_purple:"Lila",color_pink:"Rosa",color_brown:"Braun",color_grey:"Grau",tags_none_yet:"Noch keine Tags. Leg den ersten an, zum Beispiel \u201EParty\u201C oder \u201ERuhig\u201C.",tags_no_songs:"Hier ist kein Song, dem ein Tag gegeben werden kann.",tags_hint:"Eigene Schlagworte mit Farbe. Vergeben im Bewertungsfenster, im Men\xFC oder f\xFCr mehrere Songs auf einmal, ausw\xE4hlen im Mix.",tag_exists:"Den Tag \u201E{name}\u201C gibt es schon",tag_given:"\u201E{name}\u201C f\xFCr {n} Songs vergeben",tag_taken:"\u201E{name}\u201C von {n} Songs entfernt",tag_saved:"\u201E{name}\u201C gespeichert",tag_created:"\u201E{name}\u201C angelegt",tag_deleted:"\u201E{name}\u201C gel\xF6scht",tag_delete_question:"\u201E{name}\u201C l\xF6schen? {n} Songs verlieren den Tag. Im Verlauf l\xE4sst sich das zur\xFCcknehmen.",tag_delete_question_empty:"\u201E{name}\u201C l\xF6schen?",n_songs:"{n} Songs",tags_menu:"Tags \u2026",tags_all_songs:"Tags f\xFCr alle Songs",tags_for:"Tags f\xFCr {title}",tags_n_songs:"Tags f\xFCr {n} Songs",cat_tag:"Tags",select:"Ausw\xE4hlen",selected_n:"{n} ausgew\xE4hlt",select_all:"Alle",select_none:"Keine",done:"Fertig",select_hint:"Tippe Songs an, um sie auszuw\xE4hlen.",mix_tags:"Tags",mix_tags_hint:"Antippen: mit dem Tag, noch einmal: ohne den Tag, ein drittes Mal: egal.",mix_tags_none:"Noch keine Tags. Leg sie in den Einstellungen oder im Bewertungsfenster an.",mix_tags_match:"Songs mit",mix_tags_any:"einem davon",mix_tags_all:"allen",mix_tag_with:"mit {name}",mix_tag_without:"ohne {name}",former:"Fr\xFChere Songs",former_hint:"Songs au\xDFerhalb deiner Mediathek, \xFCber die Mixtape etwas wei\xDF: entfernte und bewertete. Die Liste leert sich nie von selbst.",former_search:"Fr\xFChere Songs durchsuchen",former_filter:"Welche Songs",former_filter_all:"Alle",former_filter_removed:"Entfernt",former_filter_never:"Nie in der Mediathek",former_sort:"Sortieren nach",former_sort_removed:"Zuletzt entfernt",former_sort_added:"Hinzugef\xFCgt",former_sort_rating:"Bewertung",former_sort_plays:"Wiedergaben",former_sort_title:"Titel",former_rated:"Nur bewertete",former_none:"Keine fr\xFCheren Songs.",former_none_found:"Nichts gefunden.",former_count:"{n} Songs",former_added:"hinzugef\xFCgt {date}",former_removed:"entfernt {date}",former_never:"nie in der Mediathek",former_play:"{n} Wiedergabe",former_plays:"{n} Wiedergaben",former_listen:"Anh\xF6ren",former_restore:"Wieder hinzuf\xFCgen",former_restored:"\u201E{title}\u201C ist wieder in der Mediathek",former_restore_failed:"\u201E{title}\u201C lie\xDF sich nicht wieder hinzuf\xFCgen",former_delete:"Endg\xFCltig l\xF6schen",former_delete_question:"\u201E{title}\u201C endg\xFCltig l\xF6schen? Bewertung, Daten, Wiedergaben und Tags gehen verloren. Das l\xE4sst sich nicht zur\xFCcknehmen.",former_deleted:"\u201E{title}\u201C endg\xFCltig gel\xF6scht",former_link_hint:"Verkn\xFCpfe den Song mit dem passenden Titel der Mediathek. Bewertung, Daten und Wiedergaben gehen auf ihn \xFCber.",former_purge:"Leeren",former_purge_hint:"L\xF6scht fr\xFChere Songs endg\xFCltig, mit allem, was Mixtape \xFCber sie wei\xDF.",former_purge_30:"Seit \xFCber 30 Tagen entfernt",former_purge_182:"Seit \xFCber 6 Monaten entfernt",former_purge_365:"Seit \xFCber einem Jahr entfernt",former_purge_all:"Alle",former_purge_nothing:"Davon gibt es keine Songs.",former_purge_question:"{n} Songs endg\xFCltig l\xF6schen?",former_purge_question_one:"Einen Song endg\xFCltig l\xF6schen?",former_purge_loses:"Dabei gehen {rated} Bewertungen und {plays} Wiedergaben verloren. Das l\xE4sst sich nicht zur\xFCcknehmen.",former_purged:"{n} Songs endg\xFCltig gel\xF6scht",kind_tag:"Tag",kind_purge:"Endg\xFCltig gel\xF6scht",tag_entry_created:"Tag angelegt",tag_entry_deleted:"Tag gel\xF6scht",tag_entry_songs:"Tags bei {n} Songs",purge_entry:"{n} Songs endg\xFCltig gel\xF6scht",not_undoable:"L\xE4sst sich nicht zur\xFCcknehmen",tag_share:"F\xFCr alle freigeben",tag_share_hint:"Alle Profile k\xF6nnen Songs damit markieren, auch aus dem Katalog. Ein Mix mit diesem Tag spielt alle markierten Songs, auch au\xDFerhalb der eigenen Mediathek.",tag_shared:"Freigegeben",tag_shared_hint:"Freigegeben: Du kannst Songs damit markieren. Umbenennen und Farbe \xE4ndern hat sich vorbehalten, wer ihn angelegt hat.",tag_open:"Alle d\xFCrfen bearbeiten",tag_open_hint:"Alle Profile k\xF6nnen den Tag umbenennen und seine Farbe \xE4ndern. Freigabe und L\xF6schen bleiben bei dir.",tag_open_hint_other:"Freigegeben und f\xFCr alle offen: Name und Farbe gelten f\xFCr alle. Freigabe und L\xF6schen bleiben bei der Person, die ihn angelegt hat.",tag_of:"von {name}",tag_songs_add:"Song suchen und hinzuf\xFCgen",tag_songs_nothing:"Nichts gefunden.",tag_songs_with:"Mit diesem Tag",tag_songs_none:"Noch keine Songs mit diesem Tag.",tag_song_add:"Tag vergeben",tag_song_has:"Hat den Tag schon",tag_song_remove:"Tag entfernen",tag_song_added:"\u201E{name}\u201C getaggt",tag_song_removed:"Tag von \u201E{name}\u201C entfernt",listen_in:"Hineinh\xF6ren",listen_stop:"Anhalten",listen_failed:"Hineinh\xF6ren geht bei diesem Song gerade nicht",tag_not_owner:"Das kann nur, wer den Tag angelegt hat",mix_tags_shared:"Freigegebene Tags spielen alle markierten Songs, auch au\xDFerhalb deiner Mediathek.",rotation_interrupted:"Rotation pausiert",rotation_paused_short:"Pausiert",rotation_interrupted_toast:"Warteschlange ersetzt \xB7 Rotation pausiert",rotation_resume:"Fortsetzen",rotation_resume_long:"Rotation fortsetzen",rotation_dismiss:"Pausierte Rotation verwerfen",rotation_resumed:"Rotation geht nach dem weiter, was jetzt l\xE4uft",rotation_restored:"Alte Warteschlange ist zur\xFCck",rotation_too_late:"Zu sp\xE4t: Die alte Warteschlange l\xE4sst sich nicht mehr zur\xFCckholen",rotation_nothing_to_resume:"Hier gibt es keine Rotation zum Fortsetzen",add_library_short:"Zur Mediathek",shuffle_play:"Zuf\xE4llig",shuffle_play_long:"Zuf\xE4llig abspielen",shuffle_playing:"Spielt zuf\xE4llig: {title}",discover_reload:"Neu laden",discover_empty:"Gerade gibt es nichts zu entdecken. Folge K\xFCnstlern oder bewerte ein paar Songs, dann kommen Vorschl\xE4ge.",discover_new_releases:"Neu von deinen K\xFCnstlern",discover_fresh:"Neue Titel f\xFCr dich",discover_recent:"Zuletzt geh\xF6rt",discover_similar:"\xC4hnlich wie {name}",discover_for_you:"F\xFCr dich",discover_source_followed:"K\xFCnstler, denen du folgst",discover_source_similar:"\xC4hnliche K\xFCnstler beim Anbieter",cat_artist_one:"K\xFCnstler",cat_playlist_one:"Playlist",follow:"Folgen",following:"Gefolgt",unfollow:"Nicht mehr folgen",followed:"Du folgst {name}",unfollowed:"Du folgst {name} nicht mehr",follow_unavailable:"Diesem K\xFCnstler kann Mixtape nicht folgen: Der Anbieter nennt keine Ver\xF6ffentlichungen",follow_title:"K\xFCnstlern folgen",follow_hint:"Neue Alben und Singles der K\xFCnstler, denen du folgst, stehen unter \u201EEntdecken\u201C und kommen als Benachrichtigung. Mixtape schaut einmal am Tag nach.",follow_auto:"Automatisch folgen",follow_auto_from:"ab {n} \u2665",follow_songs:"{n} Songs",follow_min_rating:"mit mindestens",stars_short:"{n} \u2605",follow_auto_hint_stars:"K\xFCnstlern mit so vielen Songs ab {stars} folgt Mixtape von selbst. Entfernst du einen, kommt er nicht wieder.",follow_off:"Aus",follow_auto_hint:"K\xFCnstlern mit so vielen Herzen folgt Mixtape von selbst. Entfernst du einen, kommt er nicht wieder.",follow_none:"Du folgst noch niemandem. \xD6ffne einen K\xFCnstler in der Mediathek und tippe auf \u201EFolgen\u201C.",follow_automatic:"automatisch",follow_new:"{n} neu",follow_checked:"Zuletzt gepr\xFCft: {when}",follow_never_checked:"Noch nicht gepr\xFCft",follow_check:"Jetzt pr\xFCfen",follow_found:"{n} neue Ver\xF6ffentlichungen gefunden",follow_nothing_new:"Nichts Neues",unfollow_question:"{name} nicht mehr folgen?",unfollow_question_auto:"{name} nicht mehr folgen? Mixtape folgt dann auch nicht mehr automatisch.",token_title:"Music Assistant",token_valid_until:"Token g\xFCltig bis",token_soon:"Noch {n} Tage. Home Assistant zeigt unter Reparaturen eine Meldung, \xFCber die du den neuen Token eintr\xE4gst.",token_expired:"Der Token ist abgelaufen. Home Assistant fragt nach einem neuen.",this_phone:"Dieses Handy",app_offline:"Offline \xB7 gespeicherte Daten",app_offline_pending:"Offline \xB7 {n} \xC4nderungen warten",app_title:"App",app_signed_in:"Angemeldet als",app_server:"Home Assistant",app_device:"Ger\xE4t",app_buffer:"Puffer in Minuten",app_buffer_hint:"So viel Musik h\xE4lt das Handy vorr\xE4tig, wenn es allein spielt. Damit springt es sofort und spielt auch ohne Netz weiter. Titel von Diensten liegen nur im Arbeitsspeicher.",app_buffer_stored:"Im Vorrat: {n} Minuten.",app_pause_connection:"Verbindung in der Pause",app_pause_minutes:"{n} Minuten",app_pause_always:"Immer",app_pause_connection_hint:"So lange bleibt das Handy nach einer Pause mit dem Musikserver verbunden und spielt sofort weiter. K\xFCrzer spart Akku.",app_sign_out:"Abmelden",app_sign_out_question:"Abmelden? Home Assistant und Music Assistant sperren den Zugang dieses Handys. Danach meldest du dich neu an.",kind_original:"Original",kind_remaster:"Remaster",kind_edit:"Edit",kind_extended:"Extended",kind_remix:"Remix",kind_live:"Live",kind_acoustic:"Akustik",kind_instrumental:"Instrumental",kind_demo:"Demo",kind_language:"Sprachfassung",kind_other:"Fassung",n_versions:"{n} Fassungen",versions_show:"Fassungen zeigen",versions_hide:"Fassungen ausblenden",dont_play:"Nicht spielen",title_info:"Info",play_as:"Abspielen als \u2026",queue_as:"Einreihen als \u2026",swap_version:"Andere Fassung",choose_version:"Welche Fassung?",always_this:"Immer diese",always_this_hint:"Dann spielt sie ohne Nachfrage.",version_play:"Abspielen",version_swap:"Tauschen",version_swapped:"In der Warteschlange: {title}",versions_none_playable:"Keine Fassung l\xE4sst sich spielen.",title_rating:"Bewertung des Titels",title_rating_hint:"Gilt f\xFCr alle Fassungen ohne eigene Bewertung.",title_rated:"Titel: {n} Sterne",title_rated_star:"Titel: 1 Stern",title_rating_cleared:"Bewertung des Titels entfernt",title_favorite_on:"Titel als Favorit markiert",title_favorite_off:"Titel ist kein Favorit mehr",inherits_stars:"Erbt {n} Sterne vom Titel",inherits_star:"Erbt 1 Stern vom Titel",inherits_heart:"Erbt das Herz vom Titel",versions_heading:"Fassungen",versions_separate:"Bei deiner Einstellung eigene Titel",preferred:"Bevorzugt",prefer:"Bevorzugen",prefer_reset:"Nicht mehr bevorzugen",split:"Herausl\xF6sen",reset_rule:"Zur\xFCcksetzen",title_details:"Details",source_gone:"nicht mehr da",title_own:"Eigener Titel, herausgel\xF6st",prefer_done:"{title} wird bevorzugt",prefer_always_done:"{title} spielt immer",prefer_reset_done:"Keine Fassung mehr bevorzugt",blocked_done:"{title} wird nicht mehr gespielt",unblocked_done:"{title} wird wieder gespielt",split_done:"{title} ist jetzt ein eigener Titel",reset_done:"Eigene Regel f\xFCr {title} vergessen",grouping:"Fassungen zusammenfassen",grouping_none:"Keine",grouping_edits:"Nur Edits",grouping_all:"Alle Fassungen",grouping_hint_none:"Jede Fassung ist ein eigener Titel.",grouping_hint_edits:"Remaster und Edits geh\xF6ren zum Original, Remixe und Live-Aufnahmen bleiben eigene Titel.",grouping_hint_all:"Alle Fassungen eines Songs bilden einen Titel. Rotation spielt davon jeweils eine.",open_items:"Offene Zuordnungen",open_items_hint:"Fragen aus Abgleich und Importen: vermutlich gleiche Aufnahmen, Widerspr\xFCche, unsichere und fehlende Songs. Bis du entscheidest, gilt der Wert in Mixtape.",open_items_none:"Keine offenen Fragen.",open_same_recording:"Dieselbe Aufnahme?",open_gap:"{n} s Unterschied",open_gap_none:"gleich lang",open_merge:"Gleiche Aufnahme",open_apart:"Verschieden",open_later:"Sp\xE4ter",open_merged:"Zusammengelegt",open_kept_apart:"Bleiben getrennt",open_put_off:"Auf sp\xE4ter verschoben",open_ignored:"Wird nicht mehr gefragt",open_later_mark:"sp\xE4ter",open_song_gone:"Song nicht mehr bekannt",lib_heading:"Mediathek",lib_import:"Importieren",lib_import_hint:"Bewertungen, Wiedergaben und Songs aus anderen Programmen und Diensten \xFCbernehmen",lib_export_hint:"Die Mediathek als Datei sichern oder mitnehmen",lib_auto:"Regelm\xE4\xDFiger Export",lib_auto_on:"Jede Nacht, wenn sich etwas ge\xE4ndert hat",lib_auto_off:"Aus",exp_format:"Format",exp_f_oml:"OML vollst\xE4ndig",exp_f_csv:"CSV Songs",exp_f_csv_plays:"CSV H\xF6rverlauf",exp_f_playlists:"Tags als Playlists",exp_hint_oml:"Alles, was Mixtape wei\xDF, in einer offenen Datei. Mixtape kann sie wieder importieren.",exp_hint_csv:"Eine Zeile pro Song, f\xFCr Tabellen und Dienste wie Soundiiz.",exp_hint_csv_plays:"Eine Zeile pro Wiedergabe.",exp_hint_playlists:"Jeder Tag wird eine Playlist, alle zusammen in einer ZIP-Datei.",exp_playlist_format:"Playlist-Format",exp_scope:"Umfang",exp_scope_library:"Nur Mediathek",exp_scope_known:"Auch fr\xFChere Songs",exp_ratings:"Bewertungen",exp_tags:"Tags",exp_plays:"Wiedergaben",exp_plays_none:"keine",exp_plays_sum:"Summe",exp_plays_all:"alle",exp_presets:"Presets",exp_followed:"Gefolgte K\xFCnstler",exp_rules:"Eigene Zuordnungen",exp_settings:"Einstellungen",exp_everyone:"Alle Profile",exp_packed:"Gepackt (.gz)",exp_lacks:"Nicht in der CSV-Datei: {list}. F\xFCr alles OML w\xE4hlen.",exp_omit_single_plays:"einzelne Wiedergaben",exp_omit_tag_details:"Tag-Farben und Freigaben",exp_omit_playlists:"Playlists",exp_omit_presets:"Presets",exp_omit_profiles:"Profile",exp_omit_settings:"Einstellungen",exp_omit_history:"Verlauf",exp_go:"Exportieren",exp_working:"Wird geschrieben \u2026",exp_done:"Fertig: {size}",exp_songs:"{n} Songs",exp_plays_n:"{n} Wiedergaben",exp_on_ha:"Auf dem HA: {path}",exp_download:"Herunterladen",auto_enabled:"Jede Nacht exportieren",auto_hint:"Mixtape schreibt nachts eine gepackte OML-Datei mit allen Wiedergaben, wenn sich etwas ge\xE4ndert hat.",auto_keep:"Anzahl behalten",auto_monthly:"Monatsst\xE4nde",auto_monthly_hint:"Dazu die erste Datei jedes Monats, ein Jahr lang.",auto_everyone_hint:"Aus: nur das Hauptprofil.",auto_folder:"Ordner",auto_folder_hint:"Leer lassen f\xFCr den Standardordner. Ein anderer Ordner, z. B. ein eingebundenes NAS, muss f\xFCr Home Assistant freigegeben sein (allowlist_external_dirs).",auto_folder_not_allowed:"Dorthin darf Home Assistant nicht schreiben. Der Ordner braucht einen vollen Pfad und muss unter allowlist_external_dirs stehen oder im Konfigurationsordner liegen.",auto_last:"Zuletzt",auto_never:"noch nie",auto_files:"{n} Dateien im Ordner",auto_run:"Jetzt exportieren",auto_ran:"Gespeichert: {name}",auto_saved:"Gespeichert",imp_src_apple_file:"Apple Music am Mac oder iTunes am PC",imp_src_apple_file_desc:"XML-Datei der Mediathek: Sterne, Herzen, Wiedergaben, Hinzuf\xFCgedatum. In Apple Music: Ablage > Mediathek > Mediathek exportieren \u2026",imp_src_csv:"CSV oder Textliste",imp_src_csv_desc:"Z. B. von Soundiiz, TuneMyMusic oder Exportify: Songs, teils Bewertungen. Die Spalten erkennt Mixtape, sonst ordnest du sie zu.",imp_src_spotify:"Spotify-Datenkopie",imp_src_spotify_desc:"\u201EErweiterter Wiedergabeverlauf\u201C: alle Wiedergaben. Anfordern auf spotify.com > Konto > Datenschutz, dann die ZIP-Datei oder die JSON-Dateien w\xE4hlen.",imp_src_listens:"ListenBrainz oder .scrobbler.log",imp_src_listens_desc:"Export von ListenBrainz oder das Protokoll eines tragbaren Players: Wiedergaben.",imp_src_oml:"OML-Datei",imp_src_oml_desc:"Aus Mixtape oder einem anderen Programm: alles, was die Datei enth\xE4lt.",imp_src_apple_app:"Aus der Apple-Music-App (iPhone/iPad)",imp_src_apple_app_desc:"Nur in der Mixtape-App auf einem iPhone oder iPad m\xF6glich.",imp_src_apple_online:"Apple Music online",imp_src_spotify_online:"Spotify online",imp_src_later_desc:"Kommt sp\xE4ter.",imp_src_sync:"Dauerhaft abgleichen",imp_src_sync_desc:"Mit der Mixtape-Mediathek, kommt sp\xE4ter.",imp_conflicts:"Bei Widerspruch",imp_conflicts_newer:"Neuere gewinnt",imp_conflicts_ask:"Immer fragen",imp_conflicts_hint:"Hat ein Song in Mixtape schon eine andere Bewertung, gewinnt die neuere, wenn die Datei ein Datum nennt. Sonst fragt Mixtape.",imp_rule_plays:"Wiedergaben \xFCbernehmen",imp_rule_tags:"Tags \xFCbernehmen",imp_rule_blocked:"\u201ENicht spielen\u201C \xFCbernehmen",imp_history_only:"Wiedergaben, die Mixtape schon kennt, z\xE4hlt es nicht doppelt.",imp_oml_profiles:"Hat die Datei mehrere Profile, w\xE4hlst du danach, welches.",imp_pick:"Datei w\xE4hlen",imp_pick_many:"Dateien w\xE4hlen",imp_uploading:"Wird hochgeladen \u2026 {p} %",imp_uploading_plain:"Wird hochgeladen \u2026",imp_reading:"Datei wird gelesen und zugeordnet \u2026",imp_too_large:"Die Datei ist zu gro\xDF (h\xF6chstens 300 MB).",imp_no_file:"Keine Datei angekommen.",imp_map_title:"Spalten zuordnen",imp_map_hint:"Mixtape hat Titel und K\xFCnstler nicht erkannt. W\xE4hle, welche Spalte was enth\xE4lt. Titel und K\xFCnstler sind n\xF6tig.",imp_map_rows:"{n} Zeilen",imp_map_go:"Weiter",imp_field_title:"Titel",imp_field_artist:"K\xFCnstler",imp_field_album:"Album",imp_field_version:"Fassung",imp_field_duration:"Dauer",imp_field_isrc:"ISRC",imp_field_spotify:"Spotify-ID",imp_field_apple_music:"Apple-Music-ID",imp_field_url:"Link",imp_field_added:"Hinzugef\xFCgt",imp_field_rating:"Bewertung",imp_field_loved:"Herz",imp_field_plays:"Wiedergaben",imp_field_skips:"\xDCbersprungen",imp_field_last_played:"Zuletzt gespielt",imp_field_played_at:"Gespielt am",imp_field_ms_played:"Geh\xF6rt (ms)",imp_field_playlist:"Playlist",imp_field_tags:"Tags",imp_field_musicbrainz:"MusicBrainz-ID",imp_format_oml:"OML-Datei",imp_format_itunes_xml:"Apple-Music-Mediathek (XML)",imp_format_csv:"Tabelle oder Liste",imp_format_spotify_history:"Spotify-Wiedergabeverlauf",imp_format_listenbrainz:"ListenBrainz-Export",imp_format_scrobbler_log:".scrobbler.log",imp_source_profile:"Profil aus der Datei",imp_st_entries:"{n} Eintr\xE4ge in der Datei",imp_st_found:"{n} Songs erkannt",imp_st_unsure:"{n} unsicher",imp_st_missing:"{n} nicht gefunden",imp_st_outside:"{n} nicht in der Mediathek",imp_st_into_library:"{n} kommen in die Mediathek",imp_st_ratings:"{n} Bewertungen neu",imp_st_hearts:"davon {n} mit Herz",imp_st_conflicts:"{n} Widerspr\xFCche",imp_st_plays:"{n} Wiedergaben neu",imp_st_plays_known:"{n} schon bekannt",imp_st_counts:"{n} Wiedergabezahlen",imp_st_added:"{n} Hinzuf\xFCgedaten",imp_st_blocked:"{n} \xD7 \u201ENicht spielen\u201C",imp_st_tags:"{n} Songs mit Tags",imp_st_playlists:"{n} Playlists in der Datei",imp_st_search:"Nicht gefundene Songs sucht Mixtape danach bei deinen Diensten.",imp_st_found_later:"{n} sp\xE4ter gefunden",imp_st_questions:"{n} Fragen kommen danach in die Offenen Zuordnungen.",imp_st_nothing:"Nichts Neues in dieser Datei.",imp_warn_local_time:"Die Datei nennt keine Zeitzone. Die Zeiten gelten als Ortszeit.",imp_apply:"Importieren",imp_discard:"Verwerfen",imp_applying:"Wird importiert \u2026",imp_done:"Import fertig",imp_done_questions:"Import fertig, {n} Fragen offen",imp_show_questions:"Fragen ansehen",imp_undone:"Import zur\xFCckgenommen",imp_discarded:"Vorschau verworfen",imp_history:"Bisherige Importe",imp_state_preview:"nur Vorschau",imp_state_applied:"importiert",imp_state_undone:"zur\xFCckgenommen",imp_job_questions:"{n} Fragen offen",imp_undo:"Zur\xFCcknehmen",imp_undo_question:"Den ganzen Import zur\xFCcknehmen? Bewertungen, Wiedergaben, Daten und Tags daraus verschwinden wieder.",open_from_sync:"Abgleich",open_from_import:"Import vom {date}",open_filter_clear:"Alle zeigen",open_conflict:"Bewertung weicht ab",open_in_mixtape:"In Mixtape",open_in_file:"In der Datei",open_theirs:"Aus der Datei",open_ours:"Mixtape behalten",open_took_theirs:"Wert aus der Datei \xFCbernommen",open_kept_ours:"Wert in Mixtape bleibt",open_match:"Derselbe Song?",open_match_yes:"Ja, derselbe",open_match_no:"Nein",open_matched:"Zugeordnet",open_missing:"Nicht gefunden",open_missing_hint:"Mixtape kennt diesen Song nicht.",open_missing_searched:"Auch bei deinen Diensten nicht gefunden.",open_youtube:"Auf YouTube suchen",open_done:"Erledigt",open_add:"Nicht in der Mediathek",open_add_go:"Zur Mediathek",open_added:"In der Mediathek",open_not_wanted:"Nicht n\xF6tig",open_more:"{n} weitere zeigen",open_file_plays:"{n}\xD7 gespielt",imp_job_question_one:"1 Frage offen",imp_done_question_one:"Import fertig, 1 Frage offen",imp_st_question_one:"1 Frage kommt danach in die Offenen Zuordnungen.",auto_file_one:"1 Datei im Ordner",imp_map_none:"nicht verwenden",open_no_rating:"keine",corr_edit:"Bearbeiten",corr_hint:"Korrekturen gelten f\xFCr alle im Haushalt.",corr_title:"Titel",corr_artists:"K\xFCnstler",corr_album:"Album",corr_genres:"Genres",corr_list_hint:"Mehrere mit \u201E;\u201C trennen.",corr_released:"Jahr oder Erscheinungsdatum",corr_released_placeholder:"JJJJ oder JJJJ-MM-TT",corr_released_bad:"Als JJJJ, JJJJ-MM oder JJJJ-MM-TT eingeben.",corr_kind:"Fassungsart",corr_marked:"korrigiert",corr_source:"Quelle: {value}",corr_source_empty:"leer",corr_source_kind:"Von Mixtape erkannt",corr_reset:"Zur\xFCcksetzen",corr_saved:"Korrektur gespeichert",lm_question:"Wer f\xFChrt deine Mediathek?",lm_active:"Aktiv",lm_switch_to_mixtape:"Zu Mixtape wechseln",lm_switch_to_ma:"Zu Music Assistant wechseln",lm_ma:"Music Assistant",lm_mixtape:"Mixtape",lm_hint_ma:"Music Assistant f\xFChrt die Mediathek und gleicht sie mit deinen Diensten ab.",lm_hint_mixtape:"Mixtape f\xFChrt die Mediathek. Deine Dienste werden nach deiner Einstellung abgeglichen.",lm_to_mixtape:"Wie soll Mixtape beginnen?",lm_take:"\xDCbernehmen",lm_take_hint:"{n} Songs bleiben in der Mediathek.",lm_empty:"Leer beginnen",lm_empty_hint:"{n} Songs kommen unter Fr\xFChere Songs in \u201EAus der alten Mediathek\u201C.",lm_resume:"Fortsetzen",lm_resume_hint:"Mixtape-Stand von fr\xFCher, {n} Songs.",lm_to_mixtape_note:"Mixtape gibt \xC4nderungen danach so an deine Dienste weiter, wie du es bei den Konten einstellst.",lm_to_ma:"Music Assistant \xFCbernimmt wieder",lm_counts:"In Mixtape {songs} Songs, bei deinen Diensten {there}.",lm_counts_same:"Mixtape und deine Dienste haben dieselben Songs.",lm_only_mixtape:"{n} Songs nur in Mixtape",lm_om_add:"\xDCber Music Assistant hinzuf\xFCgen",lm_om_add_hint:"Sie kommen zu deinem Konto bei {name}.",lm_om_keep:"Unter Fr\xFChere Songs behalten",lm_om_keep_hint:"Als \u201EAus der Mixtape-Mediathek\u201C.",lm_om_discard:"Verwerfen",lm_om_discard_hint:"Sie gelten als aus der Mediathek entfernt.",lm_only_backend:"{n} Songs nur bei deinen Diensten",lm_ob_show:"Wieder zeigen",lm_ob_show_hint:"Sie tauchen wieder in der Mediathek auf.",lm_ob_remove:"Auch bei Music Assistant entfernen",lm_ob_remove_hint:"Sie verschwinden auch bei deinen Diensten.",lm_saved_note:"Der Mixtape-Stand bleibt gespeichert und l\xE4sst sich sp\xE4ter fortsetzen.",lm_switched_mixtape:"Mixtape f\xFChrt jetzt die Mediathek",lm_switched_ma:"Music Assistant f\xFChrt jetzt die Mediathek",lm_accounts:"Konten",lm_account_songs:"{provider} \xB7 {n} Songs",al_extra_one:"1 Song steht bei {where}, aber nicht in deiner Mediathek.",al_extra:"{n} Songs stehen bei {where}, aber nicht in deiner Mediathek.",al_none:"Deine Titel stimmen mit Music Assistant \xFCberein.",al_confirm_catalog:"Alben und Interpreten ohne Song in deiner Mediathek bei Music Assistant entfernen?",al_started_catalog:"Music Assistant wird angeglichen",al_hint:"Mixtape f\xFChrt deine Mediathek. Was dort nicht steht, kann es bei Music Assistant entfernen, auch Alben und Interpreten ohne Song in deiner Mediathek. Was Music Assistant selbst \xFCbernommen hat (etwa ganze Alben), verschwindet damit. Bei Apple Music kann Music Assistant nichts l\xF6schen: Was wirklich in deiner Apple-Mediathek steht, holt es zur\xFCck. Mixtape l\xE4sst diese Songs drau\xDFen und listet sie unter \u201ENoch bei \u2026\u201C.",al_left_one:"1 Song hast du entfernt, er steht aber noch bei {where}.",al_left:"{n} Songs hast du entfernt, sie stehen aber noch bei {where}.",al_left_hint:"In deiner Mediathek bleiben sie drau\xDFen. Music Assistant kann bei {where} nicht l\xF6schen. Wenn auch {where} aufger\xE4umt sein soll, l\xF6sche sie dort in der App.",al_left_show:"Liste zeigen",al_left_hide:"Liste ausblenden",lm_cannot_remove:"Hinzuf\xFCgen und Herzen erreichen {name}, L\xF6schen nicht: Music Assistant kann dort nichts l\xF6schen.",al_confirm:"{n} Songs bei Music Assistant entfernen? Bewertungen und Wiedergaben in Mixtape bleiben erhalten.",al_remove:"Bei Music Assistant entfernen",al_removing:"{n} Songs werden bei Music Assistant entfernt \u2026",al_started:"{n} Songs werden bei Music Assistant entfernt",al_warn_albums:"Music Assistant \xFCbernimmt bei {name} zu jedem Album alle Titel, auch wenn nur einer in deiner Mediathek steht. Schalte in Music Assistant unter Einstellungen \u2192 Musikanbieter \u2192 {name} die Option \u201EAlbumtitel importieren\u201C aus.",al_warn_playlists:"Music Assistant \xFCbernimmt bei {name} alle Titel dieser Playlists in die Mediathek: {playlists}. Leere in Music Assistant unter Einstellungen \u2192 Musikanbieter \u2192 {name} das Feld \u201EWiedergabelisten-Titel importieren\u201C, wenn du das nicht willst.",lm_direction:"Abgleich",lm_default:"Vorgabe ({value})",lm_dir_read:"Nur lesen",lm_dir_both:"Beidseitig",lm_dir_mirror:"Nur spiegeln",lm_dir_catalog:"Katalog",lm_dir_hint_read:"Mixtape \xFCbernimmt, was beim Dienst dazukommt, und sagt ihm nichts.",lm_dir_hint_both:"\xC4nderungen gehen in beide Richtungen.",lm_dir_hint_mirror:"Der Dienst bekommt den Stand von Mixtape. Mixtape \xFCbernimmt nichts von ihm.",lm_dir_hint_catalog:"Wie ein Streamingdienst: Alles l\xE4sst sich finden und abspielen, in die Mediathek kommt nur, was jemand hinzuf\xFCgt. Mixtape \xE4ndert dort nichts. Passt eine Datei zu einem Song, den du schon hast, wird sie eine weitere Quelle davon.",lm_on_removed:"Wenn der Dienst einen Song entfernt",lm_rem_report:"Melden",lm_rem_remove:"Auch in Mixtape entfernen",lm_rem_readd:"Wieder eintragen",lm_failed_pushes:"{n} \xC4nderungen konnten nicht an Music Assistant \xFCbertragen werden.",lm_failed_push_one:"1 \xC4nderung konnte nicht an Music Assistant \xFCbertragen werden.",former_filter_old_library:"Aus der alten Mediathek",former_filter_mixtape_library:"Aus der Mixtape-Mediathek",former_reason_old_library:"aus der alten Mediathek",former_reason_mixtape_library:"aus der Mixtape-Mediathek",former_reason_account:"vom Dienst entfernt",open_account_removed:"Beim Dienst entfernt",open_account_removed_text:"Bei {name} entfernt, in Mixtape noch vorhanden.",open_remove:"Entfernen",open_keep:"Behalten",open_readd:"Wieder eintragen",open_removed:"Aus der Mediathek entfernt",open_kept:"Bleibt in der Mediathek",open_readded:"Wird beim Dienst wieder eingetragen",open_from_accounts:"Von deinen Diensten",open_account_service:"deinem Dienst",lm_to_mixtape_share:"Andere Profile spielen dann nur noch von deinen Diensten, wenn du sie freigibst.",lm_share_title:"D\xFCrfen andere Profile weiter von deinen Diensten spielen?",lm_share_everyone:"Ja, alle wie bisher",lm_share_everyone_hint:"Alle Profile im Haushalt spielen weiter von deinen Konten.",lm_share_some:"Nur ausgew\xE4hlte",lm_share_some_hint:"Nur die Profile, die du hier markierst.",lm_share_none:"Niemand",lm_share_none_hint:"Andere Profile spielen nur noch von eigenen oder freigegebenen Konten.",lm_share_later:"\xC4ndern kannst du das jederzeit unter Freigaben.",former_purge_question_in:"{n} Songs aus \u201E{category}\u201C endg\xFCltig l\xF6schen?",former_purge_question_one_in:"Einen Song aus \u201E{category}\u201C endg\xFCltig l\xF6schen?",src_heading:"Wiedergabe",src_order:"Woher Songs spielen",src_order_hint:"Mixtape spielt einen Song vom ersten Dienst in dieser Liste, der ihn hat.",src_reset:"Zur\xFCcksetzen",src_up:"Nach oben",src_down:"Nach unten",src_own:"Dein Konto",src_from:"Von {names}",src_none:"Noch kein Dienst, von dem Mixtape spielen kann.",share_heading:"Freigabe",share_hint:"Solange Music Assistant deine Mediathek f\xFChrt, spielen alle Profile wie bisher \xFCber Music Assistant.",share_question:"Andere Profile d\xFCrfen von diesem Konto spielen",share_none:"Niemand",share_all:"Alle",share_some:"Ausgew\xE4hlte",share_no_profiles:"Es gibt noch keine anderen Profile.",unav_title:"Nicht verf\xFCgbare Titel",unav_hint:"Songs der Mediathek, die kein Dienst abspielen kann, und was einzelnen Diensten fehlt.",unav_filter:"Welche Songs",unav_nowhere:"Nirgends verf\xFCgbar",unav_missing:"Fehlt bei {service}",unav_nowhere_note:"Sie bleiben in der Mediathek. Rotation \xFCberspringt sie.",unav_at:"bei {services}",unav_at_none:"bei keinem Dienst",unav_none_nowhere:"Jeder Song der Mediathek kann spielen.",unav_none_missing:"{service} hat alle Songs der Mediathek.",own_files:"Eigene Dateien",queue_unavailable:"Nicht verf\xFCgbar, \xFCbersprungen",pl_automatic:"Automatische Playlists der Dienste",pl_mirrored:"Wird mit Music Assistant abgeglichen",pl_mirror:"Mit Music Assistant abgleichen",pl_mirror_hint:"Bei jedem Abgleich bekommt Music Assistant die Fassung von Mixtape.",pl_share:"F\xFCr alle freigeben",pl_share_hint:"Alle Profile sehen und spielen diese Playlist. \xC4ndern d\xFCrfen sie sie nur, wenn du es erlaubst.",pl_share_on:"{name} ist f\xFCr alle freigegeben",pl_share_off:"{name} ist nicht mehr freigegeben",pl_others_edit:"Andere d\xFCrfen bearbeiten",pl_others_edit_on:"Alle d\xFCrfen {name} bearbeiten",pl_others_edit_off:"Nur du bearbeitest {name}",pl_shared_all:"F\xFCr alle freigegeben",pl_shared_by:"Von {name} freigegeben",pl_mirror_on:"\u201E{name}\u201C wird mit Music Assistant abgeglichen",pl_mirror_off:"\u201E{name}\u201C wird nicht mehr mit Music Assistant abgeglichen",pl_renamed:"Umbenannt in \u201E{name}\u201C",pl_delete_question:"\u201E{name}\u201C in Mixtape l\xF6schen? Eine Kopie bei Music Assistant bleibt dort.",pl_deleted:"\u201E{name}\u201C gel\xF6scht",pl_remove_song:"Aus Playlist entfernen",pl_removed_song:"\u201E{title}\u201C aus der Playlist entfernt",pl_unavailable:"nicht verf\xFCgbar",open_catalog_match:"Derselbe Song?",open_catalog_found:"Bei {service} gefunden",open_catalog_mirror:"F\xFCr den Abgleich mit {service}.",open_catalog_unavailable:"Damit der Song wieder spielbar wird.",open_catalog_yes:"Ist derselbe Song",open_catalog_no:"Ist ein anderer",open_from_catalog:"Gefunden bei anderen Diensten",elsewhere_title:"Nicht in deinen Diensten",elsewhere_youtube:"Auf YouTube Music suchen",elsewhere_source:"Daten von MusicBrainz",lights:"Lichtshow",lights_settings_hint:"Bereiche, Effektmodi und Hue Bridge",lights_page_hint:"Gilt f\xFCr alle. Gestartet wird die Lichtshow im Player, mit dem Lampensymbol.",lights_admin_only:"Bereiche und Effektmodi \xE4ndern nur Admins. Die Lichtshow selbst startest du im Player, mit dem Lampensymbol.",lights_hint:"W\xE4hle, welche Leuchten zur Musik geh\xF6ren.",lights_no_lamps:"In Home Assistant gibt es keine Leuchten.",lights_state_connecting:"Verbindet \u2026",lights_state_waiting:"Wartet auf Musik",lights_state_starting:"Startet \u2026",lights_state_running:"L\xE4uft",lights_off:"Ausschalten",lights_last:"Wie zuletzt",lights_areas:"Bereiche",lights_single:"Einzelne Leuchten",lights_add:"Leuchte hinzuf\xFCgen",lights_search:"Leuchte suchen",lights_none_found:"Keine Leuchte gefunden",lights_save_area:"Als Bereich speichern",lights_area_name:"Name des Bereichs",lights_area_saved:"Bereich \u201E{name}\u201C gespeichert",lights_mode:"Effektmodus",lights_only_mood:"nur Stimmung",lights_some_mood:"{n} von {all} nur Stimmung",lights_elsewhere:"geh\xF6rt zur Lichtshow auf {name}",lights_out:"Von Hand ge\xE4ndert",lights_again:"Wieder aufnehmen",lights_strength:"St\xE4rke",lights_brightness:"Helligkeit",lights_calmer:"Ruhiger",lights_stronger:"St\xE4rker",lights_darker:"Dunkler",lights_brighter:"Heller",lights_pair_first:"Schnelle Effekte im Takt gibt es, sobald die Hue Bridge gekoppelt ist: Einstellungen, Lichtshow.",lights_pair_first_admin:"Schnelle Effekte im Takt gibt es, sobald ein Admin die Hue Bridge gekoppelt hat.",lights_busy:"Die Hue Bridge wird gerade von \u201E{name}\u201C benutzt. Bis dahin gibt es nur Stimmung.",lights_take_over:"\xDCbernehmen",lights_take_over_sure:"Das beendet die andere Lichtsteuerung.",lights_problem_join:"Mixtape kann auf diesem Player nicht mith\xF6ren. Er braucht Sendspin oder eine Gruppe damit. {detail}",lights_problem_unpaired:"Die Hue Bridge kennt Mixtape nicht mehr. Koppele sie in den Einstellungen neu.",lights_problem_unreachable:"Die Hue Bridge antwortet nicht.",lights_problem:"Die Lichtshow hat ein Problem: {detail}",lights_song:"F\xFCr diesen Song",lights_song_normal:"wie berechnet",lights_song_up:"st\xE4rker ({n} von 2)",lights_song_down:"ruhiger ({n} von 2)",lights_mode_calm:"Stimmung",lights_mode_gentle:"Dezent",lights_mode_balanced:"Ausgewogen",lights_mode_party:"Party",lights_mode_calm_hint:"Langsame Wechsel, kein Pulsieren",lights_mode_gentle_hint:"Schwingt weich mit",lights_mode_balanced_hint:"Pulsiert deutlich auf den Schl\xE4gen",lights_mode_party_hint:"Voller Kontrast, harte Akzente",lights_mode_changed:"angepasst",lights_mode_own:"eigener Modus",lights_mode_copy:"Als eigenen speichern",lights_mode_name:"Name des Modus",lights_mode_reset:"Zur\xFCcksetzen",lights_areas_hint:"R\xE4ume und Gruppen aus Home Assistant sind schon da. Eigene Bereiche k\xF6nnen Leuchten aus mehreren R\xE4umen haben.",lights_area_new:"Eigener Bereich",lights_area_edit:"Bearbeiten",lights_delete_sure:"Wirklich l\xF6schen?",lights_kind_room:"Raum",lights_kind_group:"Gruppe",lights_kind_own:"Eigener Bereich",lights_lamp_one:"1 Leuchte",lights_lamps:"{n} Leuchten",lights_hidden:"ausgeblendet",lights_visible:"Im Player anzeigen",lights_default_mode:"Modus als Vorgabe",lights_offset:"Versatz",lights_offset_none:"im Takt",lights_offset_early:"{n} ms fr\xFCher",lights_offset_late:"{n} ms sp\xE4ter",lights_earlier:"Fr\xFCher",lights_later:"Sp\xE4ter",lights_offset_hint:"Zum Einstellen eine Lichtshow in diesem Bereich laufen lassen: Die \xC4nderung ist sofort zu sehen.",lights_modes:"Effektmodi",lights_modes_hint:"\xC4nderungen gelten sofort, auch in einer laufenden Lichtshow.",lights_max_stage:"H\xF6chste Stufe",lights_stage_0:"Ruhe",lights_stage_1:"Sanft",lights_stage_2:"Lebendig",lights_stage_3:"Kr\xE4ftig",lights_stage_4:"Vollgas",lights_colors:"Farben",lights_colors_cover:"vom Cover",lights_colors_stage:"nach Stufe",lights_colors_palette:"eigene Palette",lights_colors_white:"nur Wei\xDFt\xF6ne",lights_color_n:"Farbe {n}",lights_color_add:"Farbe hinzuf\xFCgen",lights_color_remove:"Letzte Farbe entfernen",lights_reacts:"Reagiert auf",lights_beats:"Schl\xE4ge",lights_bass:"Bass",lights_loudness:"Lautst\xE4rke",lights_highs:"H\xF6hen",lights_movement:"Bewegung",lights_pulse:"Pulsieren",lights_soft:"Weichheit",lights_unison:"Alle zusammen",lights_bright_min:"Dunkelste Helligkeit",lights_bright_max:"Hellste Helligkeit",lights_white:"Wei\xDFer Akzent auf harten Schl\xE4gen",lights_breath:"Luft holen",lights_breath_hint:"Kurz dunkler vor einem gro\xDFen Sprung",lights_peaks:"H\xF6hepunkte betonen",lights_always:"F\xFCr jede Lichtshow",lights_include_off:"Ausgeschaltete Leuchten mitnehmen",lights_include_off_hint:"Am Ende gehen sie wieder aus.",lights_pause:"Licht von vorher bei Pause",lights_pause_hint:"Die Effekte enden sofort.",lights_at_once:"sofort",lights_seconds:"nach {n} s",lights_flash_note:"Zum Schutz vor Anf\xE4llen blitzt keine Leuchte \xF6fter als dreimal pro Sekunde. Das l\xE4sst sich nicht \xE4ndern.",lights_bridge:"Hue Bridge",lights_bridge_hint:"Gekoppelt folgen bis zu {n} Hue-Farbleuchten der Musik im Takt. Mixtape legt daf\xFCr auf der Bridge einen eigenen Bereich an.",lights_press:"Dr\xFCcke jetzt den Knopf auf der Bridge \u2026",lights_press_late:"Der Knopf wurde nicht gedr\xFCckt. Versuch es noch einmal.",lights_paired:"Gekoppelt",lights_unpaired:"Nicht gekoppelt, nur langsame Effekte",lights_pair:"Koppeln",lights_unpair:"Trennen"},Xi={nothing_playing:"Nothing is playing",no_player:"No player chosen",player_missing:"Player not found",not_ready:"Mixtape is not set up or still starting",not_connected:"No connection to Music Assistant",play:"Play",pause:"Pause",next:"Next track",previous:"Previous track",rotation:"Rotation",rotation_start:"Start Rotation",stage_fold:"Fold the player",stage_unfold:"Unfold the player",rotation_stop:"Stop Rotation",rotation_on:"Rotation is running",rotation_off:"Rotation is off",rotation_custom:"Own settings",volume:"Volume",mute:"Mute",open_player:"Open the large player",close:"Close",up_next:"Up next",queue:"Queue",tab_short_queue:"Queue",mix:"Mix",settings:"Settings",tab_short_settings:"Settings",more_actions:"More actions",lyrics:"Lyrics",lyrics_none:"No lyrics found.",party_view:"Party view",party_panel:"Party settings",party_look:"View",party_look_cover:"Cover",party_look_stage:"Stage",party_look_poster:"Poster",party_code:"QR code",size_small:"Small",size_medium:"Medium",size_large:"Large",party_lyrics:"Lyrics",party_nameless:"No name",party_ends_after:"Ends unused after",party_idle_less:"End sooner",party_idle_more:"End later",party_requests:"Requests",party_from_mix:"Then from the mix",party_new_request:"New request",party_karaoke:"Karaoke",party_request:"Request",party_boost:"Boosted",party_invite:"Scan and request songs",party_join:"Scan and join in",party_first:"Request the first song.",party_closed:"No party is on. People allowed to can start one.",party_no_player:"No party is on. To start one, open the party view on a player.",party_begin:"Start a party?",party_begin_hint:"Guests then scan the code and request songs on {player}.",party_filler:"When there are no requests, play",party_filler_none:"Nothing, requests only",party_rotation_on:"The running rotation plays on, requests go first.",party_start:"Start party",party_starting:"Starting \u2026",party_end:"End party",party_end_question:"End the party?",party_end_hint:"Guests can then no longer request songs. The music plays on.",party_missing:"The Party plugin is switched off in Music Assistant.",party_none:"The party needs Music Assistant's Party plugin.",party_settings:"Party",party_settings_hint:"Guest access, view and automatic end",party_page_hint:"For everybody. A running party takes changes on within a few seconds.",party_denied:"An admin decided that you may not start or change the party.",party_name:"Name of the party",party_text:"Text beside the code",party_can_add:"Request songs",party_can_boost:"Boost songs",party_can_skip:"Skip songs",party_guests:"Guests may",party_idle:"Ends unused after",party_idle_hint:"Requests, boosts and an open party view while music plays count as use. Applies to parties started in Mixtape.",party_idle_never:"Never",hour_one:"1 hour",rights:"Permissions",rights_hint:"Who may do what",rights_page_hint:"Admins may always do everything.",rights_party:"Start, end and set up the party",lyrics_from_lrclib:"Lyrics from LRCLIB",sleep_timer:"Sleep timer",sleep_off:"Off",sleep_minutes:"{n} min",sleep_left:"Stops in {time}",sleep_set:"Stops in {n} minutes",sleep_cleared:"Sleep timer off",radio:"More like this",radio_started:"Playing more like \u201C{title}\u201D",add_library:"Add to library",added_library:"\u201C{title}\u201D is in the library",add_playlist:"Add to playlist",added_playlist:"Added to \u201C{name}\u201D",no_playlists:"No playlist that can be changed.",play_on:"Play on another device",why:"Why this song?",why_rank:"Rank {rank} of {songs}",why_interval:"Comes up {when}",why_relative:"{n}\xD7 as often as an average song of the selection",why_rating:"Rating",why_age:"Age",why_skips:"Skipped",why_factor:"\xD7{n}",why_age_days:"{n} old",why_excluded:"With these settings this song does not come up.",why_plays:"{done} heard to the end, {skipped} skipped",ma_shuffle:"Music Assistant shuffle",repeat_off:"Repeat: off",repeat_all:"Repeat: all",repeat_one:"Repeat: one track",suggestions:"Keep listening",resume:"Resume",recent:"Recently played",cat_recent:"Discover",group:"Add to group",ungroup:"Remove from group",leave_group:"Leave group",listen_along:"Listen along",in_group:"In your group",grouped_with:"Listens along with \u201C{name}\u201D",stats:"Statistics",stats_songs:"songs",stats_rated:"rated",stats_favorites:"favorites",stats_plays:"plays",stats_hours:"hours heard",stats_days:"Plays in the last 14 days",stats_today:"today",stats_days_ago:"{n} days ago",stats_yesterday:"yesterday",stats_day_plays:"{n} plays",stats_ratings:"Spread of the ratings",stats_top_month:"Most played in the last 30 days",stats_top_ever:"Most played overall",stats_forgotten:"Not heard for a long time",stats_forgotten_hint:"Favorites and songs with 4 stars or more whose last play is the longest ago",stats_empty:"No plays logged yet.",stats_times:"{n}\xD7",refresh:"Refresh",source:"Source",source_library:"Whole library",rating_round:"Rating round",rating_round_hint:"Plays only songs that have no rating yet",only_unrated:"Only unrated songs",skip_learning:"Learn from skips",skip_learning_hint:"Songs that are skipped often come up less. Off by default.",curve:"How often by age",curve_hover:"{age} old: {n}\xD7 as often as the most often",age_now:"new",export:"Export",link_to:"Link",link_search:"Search a track in the library",linked:"Linked \u201C{title}\u201D",ed_lyrics_online:"Also load lyrics from LRCLIB",ed_pause_view:"After pausing",ed_pause_overlay:"Suggestions over the cover",ed_pause_none:"Show nothing",ed_effects:"Look",ed_effects_full:"Full effects",ed_effects_lite:"Lite mode for weak displays",library:"Library",search_placeholder:"Search library and catalog",clear:"Clear",cat_playlist:"Playlists",cat_album:"Albums",cat_artist:"Artists",cat_track:"Tracks",only_favorites:"Favorites only",sort_by:"Sort by",sort_name:"Name",sort_added:"Added",sort_released:"Released",sort_rating:"Rating",sort_reverse:"Reverse order",empty_list:"Nothing found.",loading:"Loading \u2026",load_more:"Load more",back:"Back",play_all:"Play",add_end:"Add to end",added_end:"\u201C{title}\u201D is at the end",playing_now:"Playing \u201C{title}\u201D",playing_from:"From \u201C{title}\u201D on: {n} songs",playing_after:"After this song, from \u201C{title}\u201D on: {n} songs",replace_question:"Something is playing. Replace the queue?",replace:"Replace",rather_next:"Rather play next",after_this:"After this song",waiting_question:"{n} songs wait in the queue. Replace them or start Rotation after them?",start_after:"Start after them",in_library:"In the library",need_player:"Choose a player first.",count_tracks:"{n} tracks",devices:"Devices",dev_here:"Playing here",dev_saved:"Saved groups",dev_others:"Other devices",where_label:"Playing on {name}. Open devices",control:"Control",controlling:"Controlled here",bring_here:"Bring here",brought_here:"Brought the music from \u201C{name}\u201D",state_playing:"Playing",state_paused:"Paused",state_idle:"Ready",state_off:"Not reachable",no_devices:"No Music Assistant players found.",queue_empty:"The queue is empty.",queue_yours:"Queued by you",queue_auto:"Automatic",queue_more:"and {n} more",play_now:"Play now",play_from:"Play from here",play_next:"Play next",remove:"Remove",removed:"Removed \u201C{title}\u201D",moved_next:"\u201C{title}\u201D plays next",undo:"Undo",removed_mark:"Removed",drag_row:"Drag to move",move_up:"Move up",move_down:"Move down",failed:"That did not work: {detail}",rate:"Rate",favorite:"Favorite",rated_stars:"{n} stars",rated_star:"1 star",rated_none:"Rating cleared",favorite_on:"Marked as favorite",favorite_off:"Favorite removed",presets:"Presets",weighting:"Weighting",rating_strength:"Rating counts",rating_strength_low:"hardly",rating_strength_high:"a lot",steepness:"Age counts",steepness_low:"more older",steepness_high:"more new",date:"Age counted from",date_added:"Added",date_released:"Released",weight_favorite:"Favorites",weight_other:"Without a heart",weight_new:"Never heard to the end",details:"Fine tuning",peak:"Most often",peak_now:"the newest",curvature:"Curve",curvature_low:"levels out",curvature_high:"drops faster",unrated_stars:"Unrated counts as",filters:"Filters",added_last:"Added in the last",all:"all",months:"{n} months",month:"1 month",years:"{n} years",year:"1 year",min_rating:"At least",any:"any",include_unrated:"Play unrated songs",released_from:"Released from",released_to:"Released until",year_hint:"Year",genres:"Genres",options:"Repeats",repeat_hours:"Do not repeat a song for",off:"off",hours:"{n} hours",days:"{n} days",week:"1 week",artist_gap:"tracks between songs of one artist",preview:"How often a song comes up",preview_songs:"{n} songs in the selection, at about {p} songs a day",preview_empty:"No song is left with these filters.",group_month:"Up to 1 month old",group_months:"1 to 12 months old",group_years:"1 to 5 years old",group_decade:"Older than 5 years",group_count:"{n} songs",every_day_n:"about {n}\xD7 a day",every_day:"about daily",every_days:"every ~{n} days",every_weeks:"every ~{n} weeks",every_months:"every ~{n} months",every_year:"~once a year",every_years:"every ~{n} years",save_preset:"Save as preset",update_preset:"Update \u201C{name}\u201D",delete_preset:"Delete preset",delete_confirm:"Really delete \u201C{name}\u201D?",preset_name:"Name of the preset",save:"Save",cancel:"Cancel",delete:"Delete",saved:"Preset saved",rating_mode:"Rating style",mode_heart:"Heart",mode_stars:"Stars",threshold:"Favorite from",threshold_60:"3 stars",threshold_80:"4 stars",threshold_100:"5 stars",half_stars:"Half stars",changes:"All ratings are kept. {n} songs get heart and stars brought into line, also at the music provider.",changes_none:"All ratings are kept. Nothing changes.",apply:"Apply",applied:"Settings saved",view_history:"History",stats_overview:"Overview",set_group_insights:"Looking back",set_group_music:"Music",set_group_admin:"Administration",set_stats_hint:"Songs, plays and top lists",set_history_hint:"See changes and take them back",set_rating:"Rating",set_rating_from:"Favorite from {value}",set_lib_ma:"Music Assistant leads",set_lib_mixtape:"Mixtape leads",set_transfer:"Import and export",set_transfer_hint:"Bring in from other apps or keep as a file",set_transfer_auto:"Regular export is on",set_open_waiting:"Waiting for your decision",set_open_none:"Nothing open",set_tags_none:"No tags yet",set_tags_one:"One tag",set_tags_count:"{n} tags",set_follow_hint:"New albums and singles of your artists",set_former_hint:"Removed and rated songs outside the library",set_profiles_hint:"People, profiles and whom players play for",set_profile_own:"Own library",set_discover:"Discover",set_discover_hint:"Which rows show",disc_page_hint:"Which rows Discover shows in the library.",set_display:"Display",disp_page_hint:"Applies to this device only and comes before the card's options.",disp_lite:"Lite mode",disp_lite_hint:"Fewer effects, for weak displays",disp_accent:"Accent colour from the cover",disp_lyrics_online:"Lyrics from the web",disp_lyrics_online_hint:"When Music Assistant has none, Mixtape asks LRCLIB.",disp_pause:"Suggestions after a pause",disp_pause_hint:"Over the cover when the music has paused for a while",disp_own:"This device differs from the card's options.",disp_reset:"As in the card",disp_card:"As in the card",disp_lite_on:"Lite mode on",disp_own_short:"Own choice",set_notify:"Notifications",set_notify_hint:"New releases and changes to your profile",notify_page_hint:"Applies to your profile.",notify_releases:"New from your artists",notify_releases_hint:"New albums and singles of the artists you follow",notify_changes:"Changes to your profile",notify_changes_hint:"When somebody else changes something in your profile",notify_target:"Send to",notify_target_ha:"Home Assistant",notify_target_ha_hint:"Shows among Home Assistant's notifications, which every user sees.",notify_target_phone_hint:"Arrives as a notification on this phone. When it cannot be reached, it goes to Home Assistant.",hist_keep:"Keep entries for",hist_keep_month:"1 month",hist_keep_months:"{n} months",disc_fam_new_releases:"New from your artists",disc_fam_new_releases_hint:"New albums and singles of the artists you follow",disc_fam_provider:"Picks of your service",disc_fam_provider_hint:"What the provider puts together for you, such as Apple Music's stations. Main profile only.",disc_fam_similar:"Similar artists",disc_fam_similar_hint:"Artists like the ones you love that are not in your library yet",disc_fam_fresh_tracks:"Fresh tracks for you",disc_fam_fresh_tracks_hint:"A mix of the best songs of these similar artists",disc_fam_recent:"Recently played",disc_fam_recent_hint:"Albums and playlists played last",hist_keep_year:"1 year",hist_keep_years:"{n} years",pref_library_tap:"Tapping a song",pref_tap_actions:"Shows its actions",pref_tap_play:"Plays it now",pref_tap_from:"Plays the list from there",pref_tap_next:"Plays it next",pref_tap_end:"Adds it at the end",pref_confirm_replace:"Ask before replacing what plays",pref_start_tab:"Large player opens with",pref_start_last:"Last open tab",pref_script:"Cyrillic names",pref_script_original:"As the service writes them",pref_script_latin:"German spelling",pref_script_both:"Both",pref_script_hint:"\u201C\u041A\u0430\u0442\u044F \u041B\u0435\u043B\u044C\u201D as \u201CKatja Lel\u201D. Search finds songs under either name.",set_group_care:"Library care",set_group_general:"General",set_unav_hint:"Songs no service can play",set_controls_hint:"Asking, swiping, device list",set_controls_profile:"Applies to your profile on every device.",set_device_hint:"Mixtape starts with it here",set_device_auto:"Automatic",set_versions_open:"Whether two entries are the same recording, Mixtape asks under \u201COpen questions\u201D.",range_today:"Today",range_week:"7 days",range_month:"30 days",range_all:"All",filter_kind:"Kind",filter_origin:"Origin",all_kinds:"All kinds",all_origins:"Any origin",all_profiles:"All profiles",kind_rating:"Rating",kind_library:"Library",kind_preset:"Preset",kind_setting:"Rating style",kind_playlist:"Playlist",kind_link:"Link",kind_profile:"Profile",kind_undo:"Taken back",origin_card:"Card",origin_voice:"Voice",origin_action:"Action",origin_automation:"Automation",origin_sync:"Music Assistant",origin_system:"Mixtape",origin_undo:"Taking back",origin_legacy:"Before the log",history_empty:"No changes in this time",today:"Today",yesterday:"Yesterday",unrated:"unrated",on:"on",undone_mark:"taken back",show_parts:"Show {n} single ones",undo_change:"Take back",undo_shown:"Take back everything shown",undo_entry:"{n} changes taken back",undo_will:"{n} changes will be taken back.",undo_nothing:"There is nothing to take back here.",undo_conflicts:"{n} of them were changed again since and stay as they are now, unless you choose \u201CAll the same\u201D.",undo_impossible:"{n} cannot be taken back, such as links.",undo_outside:"What reached Music Assistant is set back there too.",undo_without_changed:"Without the changed ones",undo_anyway:"All the same",undo_conflicts_pick:"{n} of them were changed again since. They stay as they are now, unless you tick them.",undo_conflict_unnamed:"Unnamed",undo_from_here:"Everything from here",undo_from_here_title:"Take back everything from {time}",undo_moment:"Take back from a moment",undo_moment_pick:"Moment",undo_all_profiles:"Affects every profile, not only yours.",filter_person:"Person",all_people:"Anyone",undone_done:"{n} changes taken back",undone_failed:"{n} taken back, {failed} failed at Music Assistant",songs_in:"{n} songs into the library",songs_out:"{n} songs out of the library",library_in:"Into the library",library_out:"Out of the library",library_copied:"Library of {name} taken over",preset_created:"Created",preset_deleted:"Deleted",preset_changed:"Changed",playlist_added:"{n} songs added",linked_with:"Linked with {title}",same_recordings:"{n} identical recordings merged",same_recordings_detail:"Single and album, same length",user_assigned:"User given to a profile",profile_created:"Profile created",profile_deleted:"Profile deleted",rating_profile_hint:"Applies to your profile {name}.",plays_for:"Playing for {name}",profile:"Profile",profile_hint_main:"Your library and your hearts are those of Music Assistant.",profile_hint_own:"Your library lives in Mixtape. What you add or heart does not reach the provider's account.",profile_name:"Name",profile_saved:"Saved",copy_library:"Take over a library",copy_library_hint:"Brings the songs of another profile into your library, without ratings and hearts.",copy_from:"From",copy_all:"All songs",copy_favorites:"Only favorites",copied:"{n} songs taken over",profiles_admin:"Manage profiles",people:"People",people_hint:"Whoever signs in to Home Assistant acts as the chosen profile. That way a user for a shared screen counts as you.",own_new_profile:"Own profile (new)",not_used_yet:"Not used yet",profiles_list:"Profiles",main_badge:"Main profile",delete_profile_question:"Delete \u201C{name}\u201D with its library, ratings, presets and plays?",deleted_profile:"Profile \u201C{name}\u201D deleted",player_defaults:"Players",player_defaults_hint:"Whom a player plays for while nobody has started music on it.",ed_entity:"Music Assistant player",ed_entity_help:"Leave empty to pick the player through View Assist or the first one that plays.",ed_size:"Size",ed_size_auto:"Automatic, by the space",ed_size_icon:"Icon only",ed_size_mini:"Mini",ed_size_compact:"Compact",ed_size_medium:"Medium",ed_size_large:"Large",ed_view_assist_sensor:"View Assist sensor",ed_fallback_entity:"Fallback player",ed_show_next:"Show \u201CUp next\u201D",ed_show_volume:"Show volume",ed_swipe:"Swipe for next and previous",ed_accent_from_cover:"Accent colour from the cover",card_description:"Player for Music Assistant with ratings and Rotation",remove_library:"Remove from library",remove_library_sure:"Really remove from the library?",go_album:"Go to album",go_artist:"Go to artist",go_missing:"\u201C{name}\u201D not found",block_song:"Don't play again",remove_library_question:"Remove \u201C{title}\u201D from the library? It also leaves your music service, if Music Assistant can delete there. Mixtape keeps its rating, date added and plays.",removed_library:"\u201C{title}\u201D is no longer in the library",back_in_library:"\u201C{title}\u201D is back in the library",prefs:"Controls",pref_confirm_remove:"Ask before removing from the library",pref_swipe_right:"Full swipe right in the library",group_tag:"Group",group_volume:"Whole group",edit_members:"Edit members",group_changed:"changed",group_adopt:"Keep for {name}",group_reset_button:"Reset",group_adopted:"\u201C{name}\u201D keeps the new members",group_reset:"\u201C{name}\u201D is back as kept",group_rejoin:"Bring back",plays_elsewhere:"plays something else now",group_lost_one:"{name} cannot be reached and is not playing along",group_lost:"{n} devices cannot be reached and are not playing along",sleep_set_group:"The group stops in {n} minutes",rotation_started_on:"Rotation runs on {name}",rotation_stopped:"Rotation stopped",group_options:"Save, rename or delete the group",group_restore_hint:"Tap: bring the group together \xB7 Hold: rename or delete",pref_room_headings:"Room names in the device list",group_save:"Save group",group_name:"Name of the group",group_saved:"Group \u201C{name}\u201D saved",group_deleted:"Group \u201C{name}\u201D deleted",group_restore:"Bring the group together",group_restored:"Group \u201C{name}\u201D brought together",no_room:"No room",rename:"Rename",dissolve_group:"Dissolve group",devices_gone:"Not reachable ({n})",unmute:"Unmute",this_device:"This device",new_playlist:"New playlist \u2026",playlist_name:"Playlist name",create:"Create",added_new_playlist:"\u201C{title}\u201D is in the new playlist \u201C{name}\u201D",lyrics_offset_later:"Lyrics {n} s later",lyrics_offset_earlier:"Lyrics {n} s earlier",lyrics_offset_none:"Lyrics without offset",lyrics_later:"Lyrics later",lyrics_earlier:"Lyrics earlier",radio_like:"Songs like \u201C{title}\u201D",radio_source:"Source",radio_library:"Only my library",radio_catalog:"Everything",radio_now:"Play now",radio_queued:"{n} similar songs queued",radio_playing:"{n} similar songs playing now",radio_none:"No similar songs found",radio_removed:"The similar songs are removed again",card_updated:"Mixtape was updated.",reload:"Reload",later:"Later",in_your_library:"In your library",in_catalog:"In the {provider} catalog",in_catalog_any:"In the provider's catalog",rate_song:"Rate \u201C{title}\u201D",why_short:"Why?",tags:"Tags",tag_new:"New tag",tag_name:"Tag name",tag_color:"Colour",color_red:"Red",color_orange:"Orange",color_yellow:"Yellow",color_green:"Green",color_teal:"Teal",color_blue:"Blue",color_purple:"Purple",color_pink:"Pink",color_brown:"Brown",color_grey:"Grey",tags_none_yet:"No tags yet. Make the first one, for example \u201CParty\u201D or \u201CCalm\u201D.",tags_no_songs:"There is no song here that can be tagged.",tags_hint:"Words of your own, with a colour. Give them in the rating window, in the menu or to many songs at once, and choose by them in the mix.",tag_exists:"There already is a tag \u201C{name}\u201D",tag_given:"\u201C{name}\u201D given to {n} songs",tag_taken:"\u201C{name}\u201D taken from {n} songs",tag_saved:"\u201C{name}\u201D saved",tag_created:"\u201C{name}\u201D made",tag_deleted:"\u201C{name}\u201D deleted",tag_delete_question:"Delete \u201C{name}\u201D? {n} songs lose the tag. The history can take this back.",tag_delete_question_empty:"Delete \u201C{name}\u201D?",n_songs:"{n} songs",tags_menu:"Tags \u2026",tags_all_songs:"Tags for all songs",tags_for:"Tags for {title}",tags_n_songs:"Tags for {n} songs",cat_tag:"Tags",select:"Select",selected_n:"{n} selected",select_all:"All",select_none:"None",done:"Done",select_hint:"Tap songs to select them.",mix_tags:"Tags",mix_tags_hint:"Tap: with the tag, again: without it, a third time: either.",mix_tags_none:"No tags yet. Make them in the settings or in the rating window.",mix_tags_match:"Songs with",mix_tags_any:"any of them",mix_tags_all:"all of them",mix_tag_with:"with {name}",mix_tag_without:"without {name}",former:"Former songs",former_hint:"Songs outside your library that Mixtape knows something about: removed ones and rated ones. The list never empties by itself.",former_search:"Search former songs",former_filter:"Which songs",former_filter_all:"All",former_filter_removed:"Removed",former_filter_never:"Never in the library",former_sort:"Sort by",former_sort_removed:"Last removed",former_sort_added:"Added",former_sort_rating:"Rating",former_sort_plays:"Plays",former_sort_title:"Title",former_rated:"Only rated ones",former_none:"No former songs.",former_none_found:"Nothing found.",former_count:"{n} songs",former_added:"added {date}",former_removed:"removed {date}",former_never:"never in the library",former_play:"{n} play",former_plays:"{n} plays",former_listen:"Listen",former_restore:"Add back",former_restored:"\u201C{title}\u201D is back in the library",former_restore_failed:"\u201C{title}\u201D could not be added back",former_delete:"Delete for good",former_delete_question:"Delete \u201C{title}\u201D for good? Rating, dates, plays and tags are lost. This cannot be taken back.",former_deleted:"\u201C{title}\u201D deleted for good",former_link_hint:"Link the song to the matching track of the library. Rating, dates and plays move over to it.",former_purge:"Empty",former_purge_hint:"Deletes former songs for good, with everything Mixtape knows about them.",former_purge_30:"Removed over 30 days ago",former_purge_182:"Removed over 6 months ago",former_purge_365:"Removed over a year ago",former_purge_all:"All",former_purge_nothing:"There are no such songs.",former_purge_question:"Delete {n} songs for good?",former_purge_question_one:"Delete one song for good?",former_purge_loses:"{rated} ratings and {plays} plays are lost with them. This cannot be taken back.",former_purged:"{n} songs deleted for good",kind_tag:"Tag",kind_purge:"Deleted for good",tag_entry_created:"Tag made",tag_entry_deleted:"Tag deleted",tag_entry_songs:"Tags of {n} songs",purge_entry:"{n} songs deleted for good",not_undoable:"Cannot be taken back",tag_share:"Share with everybody",tag_share_hint:"Every profile can mark songs with it, catalog songs too. A mix with this tag plays every marked song, also outside one's own library.",tag_shared:"Shared",tag_shared_hint:"Shared: you can mark songs with it. Renaming and recolouring are kept to whoever made it.",tag_open:"Everybody may edit",tag_open_hint:"Every profile can rename the tag and change its colour. Sharing and deleting stay with you.",tag_open_hint_other:"Shared and open to everybody: name and colour apply to all. Sharing and deleting stay with whoever made it.",tag_of:"by {name}",tag_songs_add:"Find a song to add",tag_songs_nothing:"Nothing found.",tag_songs_with:"With this tag",tag_songs_none:"No songs with this tag yet.",tag_song_add:"Add the tag",tag_song_has:"Has the tag already",tag_song_remove:"Remove the tag",tag_song_added:"\u201C{name}\u201D tagged",tag_song_removed:"Tag removed from \u201C{name}\u201D",listen_in:"Listen in",listen_stop:"Stop",listen_failed:"Listening in does not work for this song right now",tag_not_owner:"Only whoever made the tag can do that",mix_tags_shared:"Shared tags play every marked song, also outside your library.",rotation_interrupted:"Rotation paused",rotation_paused_short:"Paused",rotation_interrupted_toast:"Queue replaced \xB7 Rotation paused",rotation_resume:"Resume",rotation_resume_long:"Resume Rotation",rotation_dismiss:"Discard the paused Rotation",rotation_resumed:"Rotation goes on after what plays now",rotation_restored:"The old queue is back",rotation_too_late:"Too late: the old queue cannot come back any more",rotation_nothing_to_resume:"There is no Rotation to resume here",add_library_short:"Add to library",shuffle_play:"Shuffle",shuffle_play_long:"Play shuffled",shuffle_playing:"Playing shuffled: {title}",discover_reload:"Reload",discover_empty:"Nothing to discover right now. Follow artists or rate a few songs, and suggestions will come.",discover_new_releases:"New from your artists",discover_fresh:"Fresh tracks for you",discover_recent:"Recently played",discover_similar:"Similar to {name}",discover_for_you:"For you",discover_source_followed:"Artists you follow",discover_source_similar:"Similar artists at the provider",cat_artist_one:"Artist",cat_playlist_one:"Playlist",follow:"Follow",following:"Following",unfollow:"Unfollow",followed:"You follow {name}",unfollowed:"You no longer follow {name}",follow_unavailable:"Mixtape cannot follow this artist: the provider lists no releases",follow_title:"Following artists",follow_hint:"New albums and singles of the artists you follow show under \u201CDiscover\u201D and come as a notification. Mixtape looks once a day.",follow_auto:"Follow automatically",follow_auto_from:"from {n} \u2665",follow_songs:"{n} songs",follow_min_rating:"rated at least",stars_short:"{n} \u2605",follow_auto_hint_stars:"Mixtape follows artists with this many songs rated {stars} or more by itself. One you remove does not come back.",follow_off:"Off",follow_auto_hint:"Mixtape follows artists with this many hearts by itself. One you remove does not come back.",follow_none:"You follow nobody yet. Open an artist in the library and tap \u201CFollow\u201D.",follow_automatic:"automatic",follow_new:"{n} new",follow_checked:"Last checked: {when}",follow_never_checked:"Not checked yet",follow_check:"Check now",follow_found:"Found {n} new releases",follow_nothing_new:"Nothing new",unfollow_question:"Stop following {name}?",unfollow_question_auto:"Stop following {name}? Mixtape then stops following them automatically too.",token_title:"Music Assistant",token_valid_until:"Token valid until",token_soon:"{n} days left. Home Assistant shows a notice under Repairs where you enter the new token.",token_expired:"The token has run out. Home Assistant asks for a new one.",this_phone:"This phone",app_offline:"Offline \xB7 kept data",app_offline_pending:"Offline \xB7 {n} changes waiting",app_title:"App",app_signed_in:"Signed in as",app_server:"Home Assistant",app_device:"Device",app_buffer:"Buffer in minutes",app_buffer_hint:"How much music the phone keeps ahead when it plays alone, so it skips at once and plays on without a network. Tracks of streaming services stay in memory only.",app_buffer_stored:"Kept ahead: {n} minutes.",app_pause_connection:"Connection while paused",app_pause_minutes:"{n} minutes",app_pause_always:"Always",app_pause_connection_hint:"How long the phone stays connected to the music server after a pause, so it plays on at once. Shorter saves battery.",app_sign_out:"Sign out",app_sign_out_question:"Sign out? Home Assistant and Music Assistant block this phone's access. Afterwards you sign in again.",kind_original:"Original",kind_remaster:"Remaster",kind_edit:"Edit",kind_extended:"Extended",kind_remix:"Remix",kind_live:"Live",kind_acoustic:"Acoustic",kind_instrumental:"Instrumental",kind_demo:"Demo",kind_language:"Language version",kind_other:"Version",n_versions:"{n} versions",versions_show:"Show versions",versions_hide:"Hide versions",dont_play:"Don't play",title_info:"Info",play_as:"Play as \u2026",queue_as:"Queue as \u2026",swap_version:"Other version",choose_version:"Which version?",always_this:"Always this one",always_this_hint:"It then plays without asking.",version_play:"Play",version_swap:"Swap",version_swapped:"In the queue: {title}",versions_none_playable:"No version can be played.",title_rating:"Title rating",title_rating_hint:"Applies to all versions without a rating of their own.",title_rated:"Title: {n} stars",title_rated_star:"Title: 1 star",title_rating_cleared:"Title rating cleared",title_favorite_on:"Title marked as favorite",title_favorite_off:"Title is no favorite any more",inherits_stars:"Inherits {n} stars from the title",inherits_star:"Inherits 1 star from the title",inherits_heart:"Inherits the heart from the title",versions_heading:"Versions",versions_separate:"Separate titles at your setting",preferred:"Preferred",prefer:"Prefer",prefer_reset:"Stop preferring",split:"Take out",reset_rule:"Reset",title_details:"Details",source_gone:"gone",title_own:"A title of its own, taken out",prefer_done:"{title} is preferred",prefer_always_done:"{title} always plays",prefer_reset_done:"No version preferred any more",blocked_done:"{title} won't be played",unblocked_done:"{title} plays again",split_done:"{title} is now a title of its own",reset_done:"Own rule for {title} forgotten",grouping:"Group versions",grouping_none:"None",grouping_edits:"Edits only",grouping_all:"All versions",grouping_hint_none:"Every version is a title of its own.",grouping_hint_edits:"Remasters and edits belong to the original; remixes and live recordings stay titles of their own.",grouping_hint_all:"All versions of a song form one title. Rotation plays one of them at a time.",open_items:"Open questions",open_items_hint:"Questions from syncing and imports: probable duplicates, conflicts, unsure and missing songs. Until you decide, Mixtape's value stays.",open_items_none:"No open questions.",open_same_recording:"The same recording?",open_gap:"{n} s apart",open_gap_none:"same length",open_merge:"Same recording",open_apart:"Different",open_later:"Later",open_merged:"Merged",open_kept_apart:"Kept apart",open_put_off:"Put off for later",open_ignored:"Won't be asked again",open_later_mark:"later",open_song_gone:"Song no longer known",lib_heading:"Library",lib_import:"Import",lib_import_hint:"Bring in ratings, plays and songs from other apps and services",lib_export_hint:"Save the library as a file or take it elsewhere",lib_auto:"Regular export",lib_auto_on:"Every night when something changed",lib_auto_off:"Off",exp_format:"Format",exp_f_oml:"OML, complete",exp_f_csv:"CSV songs",exp_f_csv_plays:"CSV listening history",exp_f_playlists:"Tags as playlists",exp_hint_oml:"Everything Mixtape knows, in one open file. Mixtape can import it again.",exp_hint_csv:"One row per song, for spreadsheets and services like Soundiiz.",exp_hint_csv_plays:"One row per play.",exp_hint_playlists:"Every tag becomes a playlist, all together in one zip file.",exp_playlist_format:"Playlist format",exp_scope:"Scope",exp_scope_library:"Library only",exp_scope_known:"Former songs too",exp_ratings:"Ratings",exp_tags:"Tags",exp_plays:"Plays",exp_plays_none:"none",exp_plays_sum:"totals",exp_plays_all:"all",exp_presets:"Presets",exp_followed:"Followed artists",exp_rules:"Own title choices",exp_settings:"Settings",exp_everyone:"All profiles",exp_packed:"Packed (.gz)",exp_lacks:"Not in the CSV file: {list}. Choose OML for everything.",exp_omit_single_plays:"single plays",exp_omit_tag_details:"tag colours and sharing",exp_omit_playlists:"playlists",exp_omit_presets:"presets",exp_omit_profiles:"profiles",exp_omit_settings:"settings",exp_omit_history:"history",exp_go:"Export",exp_working:"Writing \u2026",exp_done:"Done: {size}",exp_songs:"{n} songs",exp_plays_n:"{n} plays",exp_on_ha:"On HA: {path}",exp_download:"Download",auto_enabled:"Export every night",auto_hint:"At night Mixtape writes a packed OML file with every play when something changed.",auto_keep:"Files to keep",auto_monthly:"Monthly copies",auto_monthly_hint:"Plus the first file of every month, for a year.",auto_everyone_hint:"Off: the main profile only.",auto_folder:"Folder",auto_folder_hint:"Leave empty for the default folder. Another folder, e.g. a mounted NAS share, must be allowed for Home Assistant (allowlist_external_dirs).",auto_folder_not_allowed:"Home Assistant may not write there. The folder needs a full path and must be listed in allowlist_external_dirs or lie in the configuration folder.",auto_last:"Last run",auto_never:"never yet",auto_files:"{n} files in the folder",auto_run:"Export now",auto_ran:"Saved: {name}",auto_saved:"Saved",imp_src_apple_file:"Apple Music on a Mac or iTunes on a PC",imp_src_apple_file_desc:"The library's XML file: stars, loves, plays, date added. In Apple Music: File > Library > Export Library \u2026",imp_src_csv:"CSV or text list",imp_src_csv_desc:"E.g. from Soundiiz, TuneMyMusic or Exportify: songs, some with ratings. Mixtape recognises the columns, or you assign them.",imp_src_spotify:"Spotify data download",imp_src_spotify_desc:"\u201CExtended streaming history\u201D: every play. Request it at spotify.com > Account > Privacy, then pick the zip or the JSON files.",imp_src_listens:"ListenBrainz or .scrobbler.log",imp_src_listens_desc:"A ListenBrainz export or a portable player's log: plays.",imp_src_oml:"OML file",imp_src_oml_desc:"From Mixtape or another app: everything the file holds.",imp_src_apple_app:"From the Apple Music app (iPhone/iPad)",imp_src_apple_app_desc:"Only possible in the Mixtape app on an iPhone or iPad.",imp_src_apple_online:"Apple Music online",imp_src_spotify_online:"Spotify online",imp_src_later_desc:"Coming later.",imp_src_sync:"Keep in sync",imp_src_sync_desc:"With the Mixtape library, coming later.",imp_conflicts:"On a conflict",imp_conflicts_newer:"Newer wins",imp_conflicts_ask:"Always ask",imp_conflicts_hint:"If a song already has another rating in Mixtape, the newer one wins when the file has a date. Otherwise Mixtape asks.",imp_rule_plays:"Take over plays",imp_rule_tags:"Take over tags",imp_rule_blocked:"Take over \u201CDon't play\u201D",imp_history_only:"Plays Mixtape knows already are not counted twice.",imp_oml_profiles:"If the file has several profiles, you choose one afterwards.",imp_pick:"Choose file",imp_pick_many:"Choose files",imp_uploading:"Uploading \u2026 {p} %",imp_uploading_plain:"Uploading \u2026",imp_reading:"Reading and matching the file \u2026",imp_too_large:"The file is too large (300 MB at most).",imp_no_file:"No file arrived.",imp_map_title:"Assign columns",imp_map_hint:"Mixtape did not recognise title and artist. Choose which column holds what. Title and artist are needed.",imp_map_rows:"{n} rows",imp_map_go:"Continue",imp_field_title:"Title",imp_field_artist:"Artist",imp_field_album:"Album",imp_field_version:"Version",imp_field_duration:"Duration",imp_field_isrc:"ISRC",imp_field_spotify:"Spotify ID",imp_field_apple_music:"Apple Music ID",imp_field_url:"Link",imp_field_added:"Date added",imp_field_rating:"Rating",imp_field_loved:"Loved",imp_field_plays:"Plays",imp_field_skips:"Skips",imp_field_last_played:"Last played",imp_field_played_at:"Played at",imp_field_ms_played:"Listened (ms)",imp_field_playlist:"Playlist",imp_field_tags:"Tags",imp_field_musicbrainz:"MusicBrainz ID",imp_format_oml:"OML file",imp_format_itunes_xml:"Apple Music library (XML)",imp_format_csv:"Table or list",imp_format_spotify_history:"Spotify streaming history",imp_format_listenbrainz:"ListenBrainz export",imp_format_scrobbler_log:".scrobbler.log",imp_source_profile:"Profile from the file",imp_st_entries:"{n} entries in the file",imp_st_found:"{n} songs recognised",imp_st_unsure:"{n} unsure",imp_st_missing:"{n} not found",imp_st_outside:"{n} not in the library",imp_st_into_library:"{n} go into the library",imp_st_ratings:"{n} new ratings",imp_st_hearts:"{n} of them loved",imp_st_conflicts:"{n} conflicts",imp_st_plays:"{n} new plays",imp_st_plays_known:"{n} known already",imp_st_counts:"{n} play counts",imp_st_added:"{n} dates added",imp_st_blocked:"{n} \xD7 \u201CDon't play\u201D",imp_st_tags:"{n} songs with tags",imp_st_playlists:"{n} playlists in the file",imp_st_search:"Mixtape then looks for songs it did not find at your services.",imp_st_found_later:"{n} found later",imp_st_questions:"{n} questions go to the open questions afterwards.",imp_st_nothing:"Nothing new in this file.",imp_warn_local_time:"The file names no time zone. Times are taken as local time.",imp_apply:"Import",imp_discard:"Discard",imp_applying:"Importing \u2026",imp_done:"Import done",imp_done_questions:"Import done, {n} questions open",imp_show_questions:"See questions",imp_undone:"Import taken back",imp_discarded:"Preview discarded",imp_history:"Earlier imports",imp_state_preview:"preview only",imp_state_applied:"imported",imp_state_undone:"taken back",imp_job_questions:"{n} questions open",imp_undo:"Take back",imp_undo_question:"Take back the whole import? Its ratings, plays, dates and tags disappear again.",open_from_sync:"Sync",open_from_import:"Import of {date}",open_filter_clear:"Show all",open_conflict:"Rating differs",open_in_mixtape:"In Mixtape",open_in_file:"In the file",open_theirs:"Take the file's",open_ours:"Keep Mixtape's",open_took_theirs:"Took the file's value",open_kept_ours:"Mixtape's value stays",open_match:"The same song?",open_match_yes:"Yes, the same",open_match_no:"No",open_matched:"Matched",open_missing:"Not found",open_missing_hint:"Mixtape does not know this song.",open_missing_searched:"Not found at your services either.",open_youtube:"Search on YouTube",open_done:"Done",open_add:"Not in the library",open_add_go:"Add to library",open_added:"In the library",open_not_wanted:"Not wanted",open_more:"Show {n} more",open_file_plays:"played {n}\xD7",imp_job_question_one:"1 question open",imp_done_question_one:"Import done, 1 question open",imp_st_question_one:"1 question goes to the open questions afterwards.",auto_file_one:"1 file in the folder",imp_map_none:"not used",open_no_rating:"none",corr_edit:"Edit",corr_hint:"Corrections apply to everybody in the household.",corr_title:"Title",corr_artists:"Artists",corr_album:"Album",corr_genres:"Genres",corr_list_hint:"Separate several with \u201C;\u201D.",corr_released:"Year or release date",corr_released_placeholder:"YYYY or YYYY-MM-DD",corr_released_bad:"Enter as YYYY, YYYY-MM or YYYY-MM-DD.",corr_kind:"Version type",corr_marked:"corrected",corr_source:"Source: {value}",corr_source_empty:"empty",corr_source_kind:"Recognised by Mixtape",corr_reset:"Reset",corr_saved:"Correction saved",lm_question:"Who leads your library?",lm_active:"Active",lm_switch_to_mixtape:"Switch to Mixtape",lm_switch_to_ma:"Switch to Music Assistant",lm_ma:"Music Assistant",lm_mixtape:"Mixtape",lm_hint_ma:"Music Assistant leads the library and compares it with your services.",lm_hint_mixtape:"Mixtape leads the library. Your services are compared as you set below.",lm_to_mixtape:"How should Mixtape begin?",lm_take:"Take over",lm_take_hint:"{n} songs stay in the library.",lm_empty:"Start empty",lm_empty_hint:"{n} songs go to former songs, under \u201CFrom the old library\u201D.",lm_resume:"Resume",lm_resume_hint:"Mixtape's earlier library, {n} songs.",lm_to_mixtape_note:"Mixtape then passes changes on to your services as you set for each account.",lm_to_ma:"Music Assistant takes over again",lm_counts:"{songs} songs in Mixtape, {there} at your services.",lm_counts_same:"Mixtape and your services hold the same songs.",lm_only_mixtape:"{n} songs only in Mixtape",lm_om_add:"Add through Music Assistant",lm_om_add_hint:"They go to your account at {name}.",lm_om_keep:"Keep under former songs",lm_om_keep_hint:"As \u201CFrom the Mixtape library\u201D.",lm_om_discard:"Discard",lm_om_discard_hint:"They count as removed from the library.",lm_only_backend:"{n} songs only at your services",lm_ob_show:"Show again",lm_ob_show_hint:"They come back into the library.",lm_ob_remove:"Remove at Music Assistant too",lm_ob_remove_hint:"They leave your services as well.",lm_saved_note:"Mixtape's library stays saved and can be resumed later.",lm_switched_mixtape:"Mixtape now leads the library",lm_switched_ma:"Music Assistant now leads the library",lm_accounts:"Accounts",lm_account_songs:"{provider} \xB7 {n} songs",al_extra_one:"1 song is at {where} but not in your library.",al_extra:"{n} songs are at {where} but not in your library.",al_none:"Your songs match Music Assistant.",al_confirm_catalog:"Remove albums and artists without a song in your library at Music Assistant?",al_started_catalog:"Music Assistant is being aligned",al_hint:"Mixtape leads your library. What is not in it can be removed at Music Assistant, albums and artists without a song in your library too. What Music Assistant took in by itself (such as whole albums) goes away. Music Assistant cannot delete anything at Apple Music: what really is in your Apple library comes back. Mixtape keeps those songs out and lists them under \u201CStill at \u2026\u201D.",al_left_one:"You removed 1 song, but it is still at {where}.",al_left:"You removed {n} songs, but they are still at {where}.",al_left_hint:"They stay out of your library. Music Assistant cannot delete at {where}. If {where} should be tidy too, delete them there in its app.",al_left_show:"Show list",al_left_hide:"Hide list",lm_cannot_remove:"Adding and hearts reach {name}, removing does not: Music Assistant cannot delete there.",al_confirm:"Remove {n} songs at Music Assistant? Ratings and plays in Mixtape are kept.",al_remove:"Remove at Music Assistant",al_removing:"{n} songs are being removed at Music Assistant \u2026",al_started:"{n} songs are being removed at Music Assistant",al_warn_albums:"Music Assistant takes every track of each album into {name}, even if only one is in your library. In Music Assistant, turn off \u201CImport album tracks\u201D under Settings \u2192 Music providers \u2192 {name}.",al_warn_playlists:"Music Assistant takes all tracks of these playlists into the library of {name}: {playlists}. If you do not want that, clear \u201CImport playlist tracks\u201D under Settings \u2192 Music providers \u2192 {name} in Music Assistant.",lm_direction:"Sync",lm_default:"Default ({value})",lm_dir_read:"Read only",lm_dir_both:"Both ways",lm_dir_mirror:"Mirror only",lm_dir_catalog:"Catalog",lm_dir_hint_read:"Mixtape takes what the service gains and tells it nothing.",lm_dir_hint_both:"Changes go both ways.",lm_dir_hint_mirror:"The service gets Mixtape's library. Mixtape takes nothing from it.",lm_dir_hint_catalog:"Like a streaming service: everything can be found and played, a library holds only what somebody adds. Mixtape changes nothing there. A file that fits a song you have becomes one more source of it.",lm_on_removed:"When the service removes a song",lm_rem_report:"Ask",lm_rem_remove:"Remove in Mixtape too",lm_rem_readd:"Add it back",lm_failed_pushes:"{n} changes could not be passed on to Music Assistant.",lm_failed_push_one:"1 change could not be passed on to Music Assistant.",former_filter_old_library:"From the old library",former_filter_mixtape_library:"From the Mixtape library",former_reason_old_library:"from the old library",former_reason_mixtape_library:"from the Mixtape library",former_reason_account:"removed by the service",open_account_removed:"Removed at the service",open_account_removed_text:"Removed at {name}, still in Mixtape.",open_remove:"Remove",open_keep:"Keep",open_readd:"Add it back",open_removed:"Removed from the library",open_kept:"Stays in the library",open_readded:"Will be added back at the service",open_from_accounts:"From your services",open_account_service:"your service",lm_to_mixtape_share:"Other profiles then play from your services only if you share them.",lm_share_title:"May other profiles go on playing from your services?",lm_share_everyone:"Yes, everyone as before",lm_share_everyone_hint:"All profiles of the household go on playing from your accounts.",lm_share_some:"Only some",lm_share_some_hint:"Only the profiles you mark here.",lm_share_none:"Nobody",lm_share_none_hint:"Other profiles play only from their own or shared accounts.",lm_share_later:"You can change this any time under Sharing.",former_purge_question_in:"Delete {n} songs from \u201C{category}\u201D for good?",former_purge_question_one_in:"Delete one song from \u201C{category}\u201D for good?",src_heading:"Playback",src_order:"Where songs play from",src_order_hint:"Mixtape plays a song from the first service in this list that has it.",src_reset:"Reset",src_up:"Move up",src_down:"Move down",src_own:"Your account",src_from:"From {names}",src_none:"No service Mixtape can play from yet.",share_heading:"Sharing",share_hint:"While Music Assistant leads your library, every profile plays through Music Assistant as before.",share_question:"Other profiles may play from this account",share_none:"Nobody",share_all:"Everyone",share_some:"Selected",share_no_profiles:"There are no other profiles yet.",unav_title:"Unavailable songs",unav_hint:"Songs of the library no service can play, and what single services lack.",unav_filter:"Which songs",unav_nowhere:"Available nowhere",unav_missing:"Missing at {service}",unav_nowhere_note:"They stay in the library. Rotation passes over them.",unav_at:"at {services}",unav_at_none:"at no service",unav_none_nowhere:"Every song of the library can play.",unav_none_missing:"{service} has every song of the library.",own_files:"Own files",queue_unavailable:"Unavailable, passed over",pl_automatic:"Automatic playlists of the services",pl_mirrored:"Mirrored to Music Assistant",pl_mirror:"Mirror to Music Assistant",pl_mirror_hint:"At each sync Music Assistant gets Mixtape's version.",pl_share:"Share with everyone",pl_share_hint:"Every profile sees and plays this playlist. They change it only when you allow it.",pl_share_on:"{name} is shared with everyone",pl_share_off:"{name} is no longer shared",pl_others_edit:"Others may edit",pl_others_edit_on:"Everyone may edit {name}",pl_others_edit_off:"Only you edit {name}",pl_shared_all:"Shared with everyone",pl_shared_by:"Shared by {name}",pl_mirror_on:"\u201C{name}\u201D is mirrored to Music Assistant",pl_mirror_off:"\u201C{name}\u201D is no longer mirrored to Music Assistant",pl_renamed:"Renamed to \u201C{name}\u201D",pl_delete_question:"Delete \u201C{name}\u201D in Mixtape? A copy at Music Assistant stays there.",pl_deleted:"\u201C{name}\u201D deleted",pl_remove_song:"Remove from playlist",pl_removed_song:"Removed \u201C{title}\u201D from the playlist",pl_unavailable:"unavailable",open_catalog_match:"The same song?",open_catalog_found:"Found at {service}",open_catalog_mirror:"For mirroring to {service}.",open_catalog_unavailable:"So the song can play again.",open_catalog_yes:"Same song",open_catalog_no:"A different one",open_from_catalog:"Found at other services",elsewhere_title:"Not on your services",elsewhere_youtube:"Search on YouTube Music",elsewhere_source:"Data from MusicBrainz",lights:"Light show",lights_settings_hint:"Areas, modes and the Hue bridge",lights_page_hint:"For everybody. The show is started in the player, with the lamp symbol.",lights_admin_only:"Only admins change areas and modes. You start the show itself in the player, with the lamp symbol.",lights_hint:"Choose the lights that go with the music.",lights_no_lamps:"Home Assistant knows no lights.",lights_state_connecting:"Connecting \u2026",lights_state_waiting:"Waiting for music",lights_state_starting:"Starting \u2026",lights_state_running:"Running",lights_off:"Turn off",lights_last:"Like last time",lights_areas:"Areas",lights_single:"Single lights",lights_add:"Add a light",lights_search:"Find a light",lights_none_found:"No light found",lights_save_area:"Save as area",lights_area_name:"Name of the area",lights_area_saved:"Area \u201C{name}\u201D saved",lights_mode:"Mode",lights_only_mood:"mood only",lights_some_mood:"{n} of {all} mood only",lights_elsewhere:"belongs to the show on {name}",lights_out:"Changed by hand",lights_again:"Take back in",lights_strength:"Strength",lights_brightness:"Brightness",lights_calmer:"Calmer",lights_stronger:"Stronger",lights_darker:"Darker",lights_brighter:"Brighter",lights_pair_first:"Quick effects on the beat need the Hue bridge to be paired: Settings, Light show.",lights_pair_first_admin:"Quick effects on the beat need an admin to pair the Hue bridge.",lights_busy:"The Hue bridge is in use by \u201C{name}\u201D. Until it is free there is only mood light.",lights_take_over:"Take over",lights_take_over_sure:"This ends what the other one does with the lights.",lights_problem_join:"Mixtape cannot listen in on this player. It needs Sendspin, or a group with it. {detail}",lights_problem_unpaired:"The Hue bridge no longer knows Mixtape. Pair it again in the settings.",lights_problem_unreachable:"The Hue bridge does not answer.",lights_problem:"The light show has a problem: {detail}",lights_song:"For this song",lights_song_normal:"as worked out",lights_song_up:"stronger ({n} of 2)",lights_song_down:"calmer ({n} of 2)",lights_mode_calm:"Mood",lights_mode_gentle:"Gentle",lights_mode_balanced:"Balanced",lights_mode_party:"Party",lights_mode_calm_hint:"Slow changes, no pulsing",lights_mode_gentle_hint:"Sways softly along",lights_mode_balanced_hint:"Pulses clearly on the beats",lights_mode_party_hint:"Full contrast, hard accents",lights_mode_changed:"changed",lights_mode_own:"own mode",lights_mode_copy:"Save as my own",lights_mode_name:"Name of the mode",lights_mode_reset:"Reset",lights_areas_hint:"Rooms and groups of Home Assistant are already there. Your own areas can have lights of several rooms.",lights_area_new:"Own area",lights_area_edit:"Edit",lights_delete_sure:"Really delete?",lights_kind_room:"Room",lights_kind_group:"Group",lights_kind_own:"Own area",lights_lamp_one:"1 light",lights_lamps:"{n} lights",lights_hidden:"hidden",lights_visible:"Show in the player",lights_default_mode:"Mode to start with",lights_offset:"Offset",lights_offset_none:"on the beat",lights_offset_early:"{n} ms earlier",lights_offset_late:"{n} ms later",lights_earlier:"Earlier",lights_later:"Later",lights_offset_hint:"To set it, let a show run in this area: you see the change at once.",lights_modes:"Modes",lights_modes_hint:"Changes hold at once, in a running show too.",lights_max_stage:"Highest stage",lights_stage_0:"Quiet",lights_stage_1:"Soft",lights_stage_2:"Lively",lights_stage_3:"Strong",lights_stage_4:"Full power",lights_colors:"Colors",lights_colors_cover:"of the cover",lights_colors_stage:"by stage",lights_colors_palette:"own palette",lights_colors_white:"white only",lights_color_n:"Color {n}",lights_color_add:"Add a color",lights_color_remove:"Remove the last color",lights_reacts:"Reacts to",lights_beats:"Beats",lights_bass:"Bass",lights_loudness:"Loudness",lights_highs:"Highs",lights_movement:"Movement",lights_pulse:"Pulsing",lights_soft:"Softness",lights_unison:"All together",lights_bright_min:"Darkest brightness",lights_bright_max:"Brightest brightness",lights_white:"White accent on hard hits",lights_breath:"Hold the breath",lights_breath_hint:"A little darker right before a big jump",lights_peaks:"Emphasize climaxes",lights_always:"For every show",lights_include_off:"Include lights that are off",lights_include_off_hint:"They go off again at the end.",lights_pause:"Previous light on pause",lights_pause_hint:"The effects end at once.",lights_at_once:"at once",lights_seconds:"after {n} s",lights_flash_note:"To protect against seizures no light flashes more than three times a second. This cannot be changed.",lights_bridge:"Hue bridge",lights_bridge_hint:"Once paired, up to {n} Hue color lights follow the beat. Mixtape makes an area of its own on the bridge for that.",lights_press:"Press the button on the bridge now \u2026",lights_press_late:"The button was not pressed. Try again.",lights_paired:"Paired",lights_unpaired:"Not paired, slow effects only",lights_pair:"Pair",lights_unpair:"Unpair"};function os(d,o){return!o||!Number.isFinite(o)||o<=0?null:o<.75?d("every_day_n",{n:Math.round(1/o)}):o<1.5?d("every_day"):o<10?d("every_days",{n:Math.round(o)}):o<45?d("every_weeks",{n:Math.round(o/7)}):o<320?d("every_months",{n:Math.round(o/30.44)}):o<550?d("every_year"):d("every_years",{n:Math.round(o/365.25)})}var Ua={apple_music:"Apple Music",spotify:"Spotify",deezer:"Deezer",tidal:"Tidal",qobuz:"Qobuz",ytmusic:"YouTube Music",soundcloud:"SoundCloud"};function ie(d,o){let e=o.split("--")[0];return e.startsWith("filesystem_")?d("own_files"):Ua[e]??o}function x(d){let o=(d?.language??navigator.language??"en").toLowerCase().startsWith("de")?Ga:Xi;return(e,t)=>{let s=o[e]??Xi[e]??e;if(t)for(let[i,n]of Object.entries(t))s=s.replace(`{${i}}`,String(n));return s}}var Za={bulb:"M12,2A7,7 0 0,0 5,9C5,11.38 6.19,13.47 8,14.74V17A1,1 0 0,0 9,18H15A1,1 0 0,0 16,17V14.74C17.81,13.47 19,11.38 19,9A7,7 0 0,0 12,2M9,21A1,1 0 0,0 10,22H14A1,1 0 0,0 15,21V20H9V21Z",party:"M7.5,7L5.5,5H18.5L16.5,7M11,13V19H6V21H18V19H13V13L21,5V3H3V5L11,13Z",play:"M8,5.14V19.14L19,12.14L8,5.14Z",pause:"M14,19H18V5H14M6,19H10V5H6V19Z",next:"M16,18H18V6H16M6,18L14.5,12L6,6V18Z",stop:"M18,18H6V6H18V18Z",prev:"M6,18V6H8V18H6M9.5,12L18,6V18L9.5,12Z",shuffle:"M17,3L22.25,7.5L17,12L22.25,16.5L17,21V18H14.26L11.44,15.18L13.56,13.06L15.5,15H17V12L17,9H15.5L6.5,18H2V15H5.26L14.26,6H17V3M2,6H6.5L9.32,8.82L7.2,10.94L5.26,9H2V6Z",heart:"M12,21.35L10.55,20.03C5.4,15.36 2,12.27 2,8.5C2,5.41 4.42,3 7.5,3C9.24,3 10.91,3.81 12,5.08C13.09,3.81 14.76,3 16.5,3C19.58,3 22,5.41 22,8.5C22,12.27 18.6,15.36 13.45,20.03L12,21.35Z",heartOutline:"M12.1,18.55L12,18.65L11.89,18.55C7.14,14.24 4,11.39 4,8.5C4,6.5 5.5,5 7.5,5C9.04,5 10.54,6 11.07,7.36H12.93C13.46,6 14.96,5 16.5,5C18.5,5 20,6.5 20,8.5C20,11.39 16.86,14.24 12.1,18.55M16.5,3C14.76,3 13.09,3.81 12,5.08C10.91,3.81 9.24,3 7.5,3C4.42,3 2,5.41 2,8.5C2,12.27 5.4,15.36 10.55,20.03L12,21.35L13.45,20.03C18.6,15.36 22,12.27 22,8.5C22,5.41 19.58,3 16.5,3Z",star:"M12,17.27L18.18,21L16.54,13.97L22,9.24L14.81,8.62L12,2L9.19,8.62L2,9.24L7.45,13.97L5.82,21L12,17.27Z",starOutline:"M12,15.39L8.24,17.66L9.23,13.38L5.91,10.5L10.29,10.13L12,6.09L13.71,10.13L18.09,10.5L14.77,13.38L15.76,17.66M22,9.24L14.81,8.63L12,2L9.19,8.63L2,9.24L7.45,13.97L5.82,21L12,17.27L18.18,21L16.54,13.97L22,9.24Z",starHalf:"M12,15.4V6.1L13.71,10.13L18.09,10.5L14.77,13.39L15.76,17.67M22,9.24L14.81,8.63L12,2L9.19,8.63L2,9.24L7.45,13.97L5.82,21L12,17.27L18.18,21L16.54,13.97L22,9.24Z",queue:"M15,6H3V8H15V6M15,10H3V12H15V10M3,16H11V14H3V16M17,6V14.18C16.69,14.07 16.35,14 16,14A3,3 0 0,0 13,17A3,3 0 0,0 16,20A3,3 0 0,0 19,17V8H22V6H17Z",close:"M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",expand:"M10,21V19H6.41L10.91,14.5L9.5,13.09L5,17.59V14H3V21H10M14.5,10.91L19,6.41V10H21V3H14V5H17.59L13.09,9.5L14.5,10.91Z",volume:"M14,3.23V5.29C16.89,6.15 19,8.83 19,12C19,15.17 16.89,17.84 14,18.7V20.77C18,19.86 21,16.28 21,12C21,7.72 18,4.14 14,3.23M16.5,12C16.5,10.23 15.5,8.71 14,7.97V16C15.5,15.29 16.5,13.76 16.5,12M3,9V15H7L12,20V4L7,9H3Z",volumeOff:"M12,4L9.91,6.09L12,8.18M4.27,3L3,4.27L7.73,9H3V15H7L12,20V13.27L16.25,17.53C15.58,18.04 14.83,18.46 14,18.7V20.77C15.38,20.45 16.63,19.82 17.68,18.96L19.73,21L21,19.73L12,10.73M19,12C19,12.94 18.8,13.82 18.46,14.64L19.97,16.15C20.62,14.91 21,13.5 21,12C21,7.72 18,4.14 14,3.23V5.29C16.89,6.15 19,8.83 19,12M16.5,12C16.5,10.23 15.5,8.71 14,7.97V10.18L16.45,12.63C16.5,12.43 16.5,12.21 16.5,12Z",playFrom:"M3 3V13L11 8L3 3M13 5V7H21V5H13M13 10V12H21V10H13M3 15V17H21V15H3M3 20V22H21V20H3Z",playNext:"M3 10H14V12H3V10M3 6H14V8H3V6M3 14H10V16H3V14M16 13V21L22 17L16 13Z",music:"M12 3V13.55C11.41 13.21 10.73 13 10 13C7.79 13 6 14.79 6 17S7.79 21 10 21 14 19.21 14 17V7H18V3H12Z",tune:"M3,17V19H9V17H3M3,5V7H13V5H3M13,21V19H21V17H13V15H11V21H13M7,9V11H3V13H7V15H9V9H7M21,13V11H11V13H21M15,9H17V7H21V5H17V3H15V9Z",trash:"M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z",check:"M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z",alert:"M12,2L1,21H23M12,6L19.53,19H4.47M11,10V14H13V10M11,16V18H13V16",search:"M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z",back:"M15.41,16.58L10.83,12L15.41,7.41L14,6L8,12L14,18L15.41,16.58Z",addEnd:"M3 16H10V14H3M18 14V10H16V14H12V16H16V20H18V16H22V14M14 6H3V8H14M14 10H3V12H14V10Z",more:"M12,16A2,2 0 0,1 14,18A2,2 0 0,1 12,20A2,2 0 0,1 10,18A2,2 0 0,1 12,16M12,10A2,2 0 0,1 14,12A2,2 0 0,1 12,14A2,2 0 0,1 10,12A2,2 0 0,1 12,10M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8A2,2 0 0,1 10,6A2,2 0 0,1 12,4Z",quote:"M9 22C8.4 22 8 21.6 8 21V18H4C2.9 18 2 17.1 2 16V4C2 2.9 2.9 2 4 2H20C21.1 2 22 2.9 22 4V16C22 17.1 21.1 18 20 18H13.9L10.2 21.7C10 21.9 9.8 22 9.5 22H9M10 16V19.1L13.1 16H20V4H4V16H10M16.3 6L14.9 9H17V13H13V8.8L14.3 6H16.3M10.3 6L8.9 9H11V13H7V8.8L8.3 6H10.3Z",sleep:"M18.73,18C15.4,21.69 9.71,22 6,18.64C2.33,15.31 2.04,9.62 5.37,5.93C6.9,4.25 9,3.2 11.27,3C7.96,6.7 8.27,12.39 12,15.71C13.63,17.19 15.78,18 18,18C18.25,18 18.5,18 18.73,18Z",radio:"M19,1L17.74,3.75L15,5L17.74,6.26L19,9L20.25,6.26L23,5L20.25,3.75M9,4L6.5,9.5L1,12L6.5,14.5L9,20L11.5,14.5L17,12L11.5,9.5M19,15L17.74,17.74L15,19L17.74,20.25L19,23L20.25,20.25L23,19L20.25,17.74",libAdd:"M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M13,7H11V11H7V13H11V17H13V13H17V11H13V7Z",help:"M10,19H13V22H10V19M12,2C17.35,2.22 19.68,7.62 16.5,11.67C15.67,12.67 14.33,13.33 13.67,14.17C13,15 13,16 13,17H10C10,15.33 10,13.92 10.67,12.92C11.33,11.92 12.67,11.33 13.5,10.67C15.92,8.43 15.32,5.26 12,5A3,3 0 0,0 9,8H6A6,6 0 0,1 12,2Z",speakers:"M14,10A3,3 0 0,0 11,13A3,3 0 0,0 14,16A3,3 0 0,0 17,13A3,3 0 0,0 14,10M14,18A5,5 0 0,1 9,13A5,5 0 0,1 14,8A5,5 0 0,1 19,13A5,5 0 0,1 14,18M14,2A2,2 0 0,1 16,4A2,2 0 0,1 14,6A2,2 0 0,1 12,4A2,2 0 0,1 14,2M19,0H9A2,2 0 0,0 7,2V18A2,2 0 0,0 9,20H19A2,2 0 0,0 21,18V2A2,2 0 0,0 19,0M5,22H17V24H5A2,2 0 0,1 3,22V4H5",repeat:"M17,17H7V14L3,18L7,22V19H19V13H17M7,7H17V10L21,6L17,2V5H5V11H7V7Z",repeatOnce:"M13,15V9H12L10,10V11H11.5V15M17,17H7V14L3,18L7,22V19H19V13H17M7,7H17V10L21,6L17,2V5H5V11H7V7Z",chart:"M22,21H2V3H4V19H6V10H10V19H12V6H16V19H18V14H22V21Z",undo:"M12.5,8C9.85,8 7.45,9 5.6,10.6L2,7V16H11L7.38,12.38C8.77,11.22 10.54,10.5 12.5,10.5C16.04,10.5 19.05,12.81 20.1,16L22.47,15.22C21.08,11.03 17.15,8 12.5,8Z",account:"M12,4A4,4 0 0,1 16,8A4,4 0 0,1 12,12A4,4 0 0,1 8,8A4,4 0 0,1 12,4M12,14C16.42,14 20,15.79 20,18V20H4V18C4,15.79 7.58,14 12,14Z",link:"M3.9,12C3.9,10.29 5.29,8.9 7,8.9H11V7H7A5,5 0 0,0 2,12A5,5 0 0,0 7,17H11V15.1H7C5.29,15.1 3.9,13.71 3.9,12M8,13H16V11H8V13M17,7H13V8.9H17C18.71,8.9 20.1,10.29 20.1,12C20.1,13.71 18.71,15.1 17,15.1H13V17H17A5,5 0 0,0 22,12A5,5 0 0,0 17,7Z",download:"M5,20H19V18H5M19,9H15V3H9V9H5L12,16L19,9Z",chevron:"M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z",minus:"M19,13H5V11H19V13Z",plus:"M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",libRemove:"M2,6V8H14V6H2M2,10V12H11V10H2M14.17,10.76L12.76,12.17L15.59,15L12.76,17.83L14.17,19.24L17,16.41L19.83,19.24L21.24,17.83L18.41,15L21.24,12.17L19.83,10.76L17,13.59L14.17,10.76M2,14V16H11V14H2Z",playlistAdd:"M3,16H10V14H3M18,14V10H16V14H12V16H16V20H18V16H22V14M14,6H3V8H14M14,10H3V12H14V10Z",drag:"M21,11H3V9H21V11M21,13H3V15H21V13Z",devSpeaker:"M12,12A3,3 0 0,0 9,15A3,3 0 0,0 12,18A3,3 0 0,0 15,15A3,3 0 0,0 12,12M12,20A5,5 0 0,1 7,15A5,5 0 0,1 12,10A5,5 0 0,1 17,15A5,5 0 0,1 12,20M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8C10.89,8 10,7.1 10,6C10,4.89 10.89,4 12,4M17,2H7C5.89,2 5,2.89 5,4V20A2,2 0 0,0 7,22H17A2,2 0 0,0 19,20V4C19,2.89 18.1,2 17,2Z",devTv:"M21,17H3V5H21M21,3H3A2,2 0 0,0 1,5V17A2,2 0 0,0 3,19H8V21H16V19H21A2,2 0 0,0 23,17V5A2,2 0 0,0 21,3Z",devWeb:"M16.36,14C16.44,13.34 16.5,12.68 16.5,12C16.5,11.32 16.44,10.66 16.36,10H19.74C19.9,10.64 20,11.31 20,12C20,12.69 19.9,13.36 19.74,14M14.59,19.56C15.19,18.45 15.65,17.25 15.97,16H18.92C17.96,17.65 16.43,18.93 14.59,19.56M14.34,14H9.66C9.56,13.34 9.5,12.68 9.5,12C9.5,11.32 9.56,10.65 9.66,10H14.34C14.43,10.65 14.5,11.32 14.5,12C14.5,12.68 14.43,13.34 14.34,14M12,19.96C11.17,18.76 10.5,17.43 10.09,16H13.91C13.5,17.43 12.83,18.76 12,19.96M8,8H5.08C6.03,6.34 7.57,5.06 9.4,4.44C8.8,5.55 8.35,6.75 8,8M5.08,16H8C8.35,17.25 8.8,18.45 9.4,19.56C7.57,18.93 6.03,17.65 5.08,16M4.26,14C4.1,13.36 4,12.69 4,12C4,11.31 4.1,10.64 4.26,10H7.64C7.56,10.66 7.5,11.32 7.5,12C7.5,12.68 7.56,13.34 7.64,14M12,4.03C12.83,5.23 13.5,6.57 13.91,8H10.09C10.5,6.57 11.17,5.23 12,4.03M18.92,8H15.97C15.65,6.75 15.19,5.55 14.59,4.44C16.43,5.07 17.96,6.34 18.92,8M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z",devReceiver:"M20,7H4A2,2 0 0,0 2,9V15A2,2 0 0,0 4,17H5V18C5,18.6 5.4,19 6,19H8C8.6,19 9,18.6 9,18V17H15V18C15,18.6 15.4,19 16,19H18C18.6,19 19,18.6 19,18V17H20A2,2 0 0,0 22,15V9A2,2 0 0,0 20,7M14,12H4V10H14V12M18,13A2,2 0 0,1 16,11A2,2 0 0,1 18,9A2,2 0 0,1 20,11A2,2 0 0,1 18,13M6,15H4V14H6V15M10,15H8V14H10V15M14,15H12V14H14V15Z",devGroup:"M14,10A3,3 0 0,0 11,13A3,3 0 0,0 14,16A3,3 0 0,0 17,13A3,3 0 0,0 14,10M14,18A5,5 0 0,1 9,13A5,5 0 0,1 14,8A5,5 0 0,1 19,13A5,5 0 0,1 14,18M14,2A2,2 0 0,1 16,4A2,2 0 0,1 14,6A2,2 0 0,1 12,4A2,2 0 0,1 14,2M19,0H9A2,2 0 0,0 7,2V18A2,2 0 0,0 9,20H19A2,2 0 0,0 21,18V2A2,2 0 0,0 19,0M5,22H17V24H5A2,2 0 0,1 3,22V4H5",devLaptop:"M4,6H20V16H4M20,18A2,2 0 0,0 22,16V6C22,4.89 21.1,4 20,4H4C2.89,4 2,4.89 2,6V16A2,2 0 0,0 4,18H0V20H24V18H20Z",devLights:"M15 14V16A1 1 0 0 1 14 17H10A1 1 0 0 1 9 16V14A5 5 0 1 1 15 14M14 18H10V19A1 1 0 0 0 11 20H13A1 1 0 0 0 14 19M7 19V18H5V19A1 1 0 0 0 6 20H7.17A2.93 2.93 0 0 1 7 19M5 10A6.79 6.79 0 0 1 5.68 7A4 4 0 0 0 4 14.45V16A1 1 0 0 0 5 17H7V14.88A6.92 6.92 0 0 1 5 10M17 18V19A2.93 2.93 0 0 1 16.83 20H18A1 1 0 0 0 19 19V18M18.32 7A6.79 6.79 0 0 1 19 10A6.92 6.92 0 0 1 17 14.88V17H19A1 1 0 0 0 20 16V14.45A4 4 0 0 0 18.32 7Z",devSmart:"M16.5 3H21.5C22.3 3 23 3.7 23 4.5V7.5C23 8.3 22.3 9 21.5 9H18L15 12V4.5C15 3.7 15.7 3 16.5 3M3 3C1.9 3 1 3.9 1 5V19C1 20.1 1.9 21 3 21H11C12.1 21 13 20.1 13 19V5C13 3.9 12.1 3 11 3H3M7 5C8.1 5 9 5.9 9 7S8.1 9 7 9 5 8.1 5 7 5.9 5 7 5M7 11C9.2 11 11 12.8 11 15S9.2 19 7 19 3 17.2 3 15 4.8 11 7 11M7 13C5.9 13 5 13.9 5 15S5.9 17 7 17 9 16.1 9 15 8.1 13 7 13",devTablet:"M19,18H5V6H19M21,4H3C1.89,4 1,4.89 1,6V18A2,2 0 0,0 3,20H21A2,2 0 0,0 23,18V6C23,4.89 22.1,4 21,4Z",save:"M15,9H5V5H15M12,19A3,3 0 0,1 9,16A3,3 0 0,1 12,13A3,3 0 0,1 15,16A3,3 0 0,1 12,19M17,3H5C3.89,3 3,3.9 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V7L17,3Z",linkOff:"M17,7H13V8.9H17C18.71,8.9 20.1,10.29 20.1,12C20.1,13.43 19.12,14.63 17.79,15L19.25,16.44C20.88,15.61 22,13.95 22,12A5,5 0 0,0 17,7M16,11H13.81L15.81,13H16V11M2,4.27L5.11,7.38C3.29,8.12 2,9.91 2,12A5,5 0 0,0 7,17H11V15.1H7C5.29,15.1 3.9,13.71 3.9,12C3.9,10.41 5.11,9.1 6.66,8.93L8.73,11H8V13H10.73L13,15.27V17H14.73L18.74,21L20,19.74L3.27,3L2,4.27Z",headphones:"M12,1C7,1 3,5 3,10V17A3,3 0 0,0 6,20H9V12H5V10A7,7 0 0,1 12,3A7,7 0 0,1 19,10V12H15V20H18A3,3 0 0,0 21,17V10C21,5 16.97,1 12,1Z",bringHere:"M20,5.41L18.59,4L7,15.59V9H5V19H15V17H8.41L20,5.41Z",remoteTv:"M9,2C7.89,2 7,2.89 7,4V20C7,21.11 7.89,22 9,22H15C16.11,22 17,21.11 17,20V4C17,2.89 16.11,2 15,2H13V4H11V2H9M11,6H13V8H15V10H13V12H11V10H9V8H11V6M9,14H11V16H9V14M13,14H15V16H13V14M9,18H11V20H9V18M13,18H15V20H13V18Z",remote:"M12,0C8.96,0 6.21,1.23 4.22,3.22L5.63,4.63C7.26,3 9.5,2 12,2C14.5,2 16.74,3 18.36,4.64L19.77,3.23C17.79,1.23 15.04,0 12,0M7.05,6.05L8.46,7.46C9.37,6.56 10.62,6 12,6C13.38,6 14.63,6.56 15.54,7.46L16.95,6.05C15.68,4.78 13.93,4 12,4C10.07,4 8.32,4.78 7.05,6.05M12,15A2,2 0 0,1 10,13A2,2 0 0,1 12,11A2,2 0 0,1 14,13A2,2 0 0,1 12,15M15,9H9A1,1 0 0,0 8,10V22A1,1 0 0,0 9,23H15A1,1 0 0,0 16,22V10A1,1 0 0,0 15,9Z",phone:"M17,19H7V5H17M17,1H7C5.89,1 5,1.89 5,3V21A2,2 0 0,0 7,23H17A2,2 0 0,0 19,21V3C19,1.89 18.1,1 17,1Z",settings:"M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z",sort:"M3,13H15V11H3M3,6V8H21V6M3,18H9V16H3V18Z",arrowUp:"M13,20H11V8L5.5,13.5L4.08,12.08L12,4.16L19.92,12.08L18.5,13.5L13,8V20Z",arrowDown:"M11,4H13V16L18.5,10.5L19.92,11.92L12,19.84L4.08,11.92L5.5,10.5L11,16V4Z",tag:"M5.5,7A1.5,1.5 0 0,1 4,5.5A1.5,1.5 0 0,1 5.5,4A1.5,1.5 0 0,1 7,5.5A1.5,1.5 0 0,1 5.5,7M21.41,11.58L12.41,2.58C12.05,2.22 11.55,2 11,2H4C2.89,2 2,2.89 2,4V11C2,11.55 2.22,12.05 2.59,12.41L11.58,21.41C11.95,21.77 12.45,22 13,22C13.55,22 14.05,21.77 14.41,21.41L21.41,14.41C21.78,14.05 22,13.55 22,13C22,12.44 21.77,11.94 21.41,11.58Z",select:"M3,5H9V11H3V5M5,7V9H7V7H5M11,7H21V9H11V7M11,15H21V17H11V15M5,20L1.5,16.5L2.91,15.09L5,17.17L9.59,12.59L11,14L5,20Z",people:"M16,17V19H2V17C2,17 2,13 9,13C16,13 16,17 16,17M12.5,7.5A3.5,3.5 0 1,0 9,11A3.5,3.5 0 0,0 12.5,7.5M15.94,13A5.32,5.32 0 0,1 18,17V19H22V17C22,17 22,13.37 15.94,13M15,4A3.39,3.39 0 0,0 13.07,4.59A5,5 0 0,1 13.07,10.41A3.39,3.39 0 0,0 15,11A3.5,3.5 0 0,0 15,4Z",pencil:"M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z",refresh:"M17.65,6.35C16.2,4.9 14.21,4 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20C15.73,20 18.84,17.45 19.73,14H17.65C16.83,16.33 14.61,18 12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6C13.66,6 15.14,6.69 16.22,7.78L13,11H20V4L17.65,6.35Z",bell:"M10 21H14C14 22.1 13.1 23 12 23S10 22.1 10 21M21 19V20H3V19L5 17V11C5 7.9 7 5.2 10 4.3V4C10 2.9 10.9 2 12 2S14 2.9 14 4V4.3C17 5.2 19 7.9 19 11V17L21 19M17 11C17 8.2 14.8 6 12 6S7 8.2 7 11V18H17V11Z",person:"M12,4A4,4 0 0,1 16,8A4,4 0 0,1 12,12A4,4 0 0,1 8,8A4,4 0 0,1 12,4M12,14C16.42,14 20,15.79 20,18V20H4V18C4,15.79 7.58,14 12,14Z",info:"M11,9H13V7H11M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M11,17H13V11H11V17Z",block:"M12 2C17.5 2 22 6.5 22 12S17.5 22 12 22 2 17.5 2 12 6.5 2 12 2M12 4C10.1 4 8.4 4.6 7.1 5.7L18.3 16.9C19.3 15.5 20 13.8 20 12C20 7.6 16.4 4 12 4M16.9 18.3L5.7 7.1C4.6 8.4 4 10.1 4 12C4 16.4 7.6 20 12 20C13.9 20 15.6 19.4 16.9 18.3Z",swap:"M21,9L17,5V8H10V10H17V13M7,11L3,15L7,19V16H14V14H7V11Z",split:"M14,4L16.29,6.29L13.41,9.17L14.83,10.59L17.71,7.71L20,10V4M10,4H4V10L6.29,7.71L11,12.41V20H13V11.59L7.71,6.29",merge:"M17,20.41L18.41,19L15,15.59L13.59,17M7.5,8H11V13.59L5.59,19L7,20.41L13,14.41V8H16.5L12,3.5",upload:"M9,16V10H5L12,3L19,10H15V16H9M5,20V18H19V20H5Z",clock:"M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z",pin:"M16,12V4H17V2H7V4H8V12L6,14V16H11.2V22H12.8V16H18V14L16,12Z"},u=(d,o="")=>Fi`<svg class="ic ${o}" viewBox="0 0 24 24" aria-hidden="true"><path d=${Za[d]}></path></svg>`;var J=d=>{if(!Number.isFinite(d)||d<0)return"0:00";d=Math.floor(d);let o=Math.floor(d/3600),e=Math.floor(d%3600/60),t=String(d%60).padStart(2,"0");return o?`${o}:${String(e).padStart(2,"0")}:${t}`:`${e}:${t}`};function en(d,o){let e=o.steepness;if(e===0)return 1;let t=Math.max(o.peak_days*86400,604800),s=Math.abs(Math.log2(Math.max(d,604800)/t)),i=o.curvature,n=s;if(Math.abs(i)>=1e-9){let a=1.25**i;n=(a**s-1)/Math.log(a)}return 2**Math.max(-1e3,Math.min(1e3,-e*n))}function Je(d,o){let e=o.toLowerCase().startsWith("de"),t=(s,i,n)=>`${s.toLocaleString(o)} ${s===1?i:n}`;return d<14?t(Math.max(1,Math.round(d)),e?"Tag":"day",e?"Tage":"days"):d<60?t(Math.round(d/7),e?"Woche":"week",e?"Wochen":"weeks"):d<548?t(Math.round(d/30.44),e?"Monat":"month",e?"Monate":"months"):t(Math.round(d/365.25),e?"Jahr":"year",e?"Jahre":"years")}var ls=(d,o,e)=>Math.max(o,Math.min(e,d));function fe(d){try{return window.localStorage.getItem(d)}catch{return null}}function Ve(d,o){try{window.localStorage.setItem(d,o)}catch{}}async function ds(d){try{let o=new Image;o.crossOrigin="anonymous",o.decoding="async",o.src=d,await o.decode();let e=24,t=document.createElement("canvas");t.width=t.height=e;let s=t.getContext("2d",{willReadFrequently:!0});if(!s)return null;s.drawImage(o,0,0,e,e);let{data:i}=s.getImageData(0,0,e,e),n=Array.from({length:12},()=>({weight:0,h:0,s:0}));for(let _=0;_<i.length;_+=4){let[m,v,b]=Ya(i[_],i[_+1],i[_+2]),f=v*Math.max(0,1-Math.abs(b-.5)*1.8);if(f<.08)continue;let $=n[Math.min(11,Math.floor(m*12))];$.weight+=f,$.h+=m*f,$.s+=v*f}let a=n.reduce((_,m)=>m.weight>_.weight?m:_);if(a.weight<4)return null;let l=Math.round(a.h/a.weight*360),c=Math.round(ls(a.s/a.weight,.45,.85)*100);return`hsl(${l} ${c}% 64%)`}catch{return null}}function Ya(d,o,e){d/=255,o/=255,e/=255;let t=Math.max(d,o,e),s=Math.min(d,o,e),i=(t+s)/2;if(t===s)return[0,0,i];let n=t-s,a=i>.5?n/(2-t-s):n/(t+s),l;return t===d?l=(o-e)/n+(o<e?6:0):t===o?l=(e-d)/n+2:l=(d-o)/n+4,[l/6,a,i]}function Mt(d,o,e,t,s=Date.now()){let i=d;return e&&Number.isFinite(o)&&(i+=(s-o)/1e3),t?ls(i,0,t):Math.max(0,i)}var De=class{constructor(o){this._tick=o;this._pace=0}run(o,e=1e3){o&&(this._timer===void 0||this._pace!==e)?(window.clearInterval(this._timer),this._pace=e,this._timer=window.setInterval(this._tick,e)):o||this.stop()}stop(){window.clearInterval(this._timer),this._timer=void 0}},Se=class extends T{constructor(){super(...arguments);this.position=0;this.reportedAt=Number.NaN;this.duration=0;this.playing=!1;this.label="";this._seek=null;this._now=Date.now();this._ticker=new De(()=>this._now=Date.now())}static{this.styles=E`
    :host {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .time {
      flex: none;
      min-width: 34px;
      font-size: 11.5px;
      font-variant-numeric: tabular-nums;
      color: var(--mx-sub, rgba(255, 255, 255, 0.72));
    }
    .time:last-child {
      text-align: right;
    }
    .bar {
      flex: 1;
      height: 28px;
      display: flex;
      align-items: center;
      cursor: pointer;
      touch-action: none;
    }
    .track {
      width: 100%;
      height: 4px;
      border-radius: 2px;
      background: rgba(255, 255, 255, 0.26);
      overflow: hidden;
    }
    .fill {
      height: 100%;
      background: var(--mx-accent, #fff);
      border-radius: 2px;
    }
  `}disconnectedCallback(){super.disconnectedCallback(),this._ticker.stop(),window.clearTimeout(this._release)}updated(){this._ticker.run(this.isConnected&&this.playing)}render(){let e=this.duration,t=this._seek??Mt(this.position,this.reportedAt,this.playing,e,this._now);return r`<span class="time">${J(t)}</span>
      <div
        class="bar"
        role="slider"
        aria-label=${this.label}
        aria-valuemin="0"
        aria-valuemax=${e}
        aria-valuenow=${Math.round(t)}
        @pointerdown=${this._start}
        @pointermove=${this._move}
        @pointerup=${this._end}
        @pointercancel=${()=>this._seek=null}
      >
        <div class="track"><div class="fill" style="width:${e?t/e*100:0}%"></div></div>
      </div>
      <span class="time">${e?J(e):""}</span>`}_fraction(e){let t=e.currentTarget.getBoundingClientRect();return ls((e.clientX-t.left)/t.width,0,1)}_start(e){this.duration&&(window.clearTimeout(this._release),e.currentTarget.setPointerCapture(e.pointerId),this._seek=this._fraction(e)*this.duration)}_move(e){this._seek!==null&&(this._seek=this._fraction(e)*this.duration)}_end(){this._seek!==null&&(this.dispatchEvent(new CustomEvent("mx-seek",{detail:{position:Math.round(this._seek)},bubbles:!0,composed:!0})),window.clearTimeout(this._release),this._release=window.setTimeout(()=>this._seek=null,1200))}};h([w({type:Number})],Se.prototype,"position",2),h([w({type:Number})],Se.prototype,"reportedAt",2),h([w({type:Number})],Se.prototype,"duration",2),h([w({type:Boolean})],Se.prototype,"playing",2),h([w()],Se.prototype,"label",2),h([g()],Se.prototype,"_seek",2),h([g()],Se.prototype,"_now",2);var Lt=class extends T{constructor(){super(...arguments);this.until=0;this._now=Date.now();this._ticker=new De(()=>this._now=Date.now())}disconnectedCallback(){super.disconnectedCallback(),this._ticker.stop()}updated(){this._ticker.run(this.isConnected&&this.until*1e3>this._now)}render(){return J(Math.max(0,this.until-this._now/1e3))}};h([w({type:Number})],Lt.prototype,"until",2),h([g()],Lt.prototype,"_now",2);customElements.get("cloudless-mixtape-progress")||customElements.define("cloudless-mixtape-progress",Se);customElements.get("cloudless-mixtape-countdown")||customElements.define("cloudless-mixtape-countdown",Lt);var Bs=class extends HTMLElement{constructor(){super(...arguments);this._slide=null;this._down=e=>{let t=this._input;if(!(!t||t.disabled)&&(this._quiet(),this._slide={id:e.pointerId,x:e.clientX,y:e.clientY,start:Number(t.value),mode:"wait"},e.pointerType==="mouse")){let s=t.getBoundingClientRect(),[i,n]=this._range(t),a=Math.min(1,Math.max(0,(e.clientX-s.left)/(s.width||1)));this._set(t,i+a*(n-i)),this._slide.start=Number(t.value),this._slide.mode="drag",this.setPointerCapture(e.pointerId),t.focus({preventScroll:!0})}};this._move=e=>{let t=this._slide,s=this._input;if(!t||!s||t.id!==e.pointerId||t.mode==="scroll")return;let i=e.clientX-t.x,n=e.clientY-t.y;if(t.mode==="wait"){if(Math.abs(n)>8&&Math.abs(n)>=Math.abs(i)){t.mode="scroll";return}if(Math.abs(i)<10||Math.abs(i)<Math.abs(n)*1.5)return;t.mode="drag",t.x=e.clientX,this.setPointerCapture(e.pointerId),navigator.vibrate?.(5);return}let[a,l]=this._range(s),c=s.getBoundingClientRect().width||1;this._set(s,t.start+(e.clientX-t.x)/c*(l-a))};this._up=e=>{let t=this._slide,s=this._input;!t||t.id!==e.pointerId||(this._slide=null,!(t.mode!=="drag"||!s)&&s.dispatchEvent(new Event("change",{bubbles:!0})))};this._cancel=e=>{let t=this._slide,s=this._input;!t||t.id!==e.pointerId||(this._slide=null,t.mode==="drag"&&s&&this._set(s,t.start))}}connectedCallback(){this.style.touchAction="pan-y",this.style.display||(this.style.display="flex"),this.style.alignItems="center",this.style.cursor="pointer",this._quiet(),this.addEventListener("pointerdown",this._down),this.addEventListener("pointermove",this._move),this.addEventListener("pointerup",this._up),this.addEventListener("pointercancel",this._cancel)}disconnectedCallback(){this.removeEventListener("pointerdown",this._down),this.removeEventListener("pointermove",this._move),this.removeEventListener("pointerup",this._up),this.removeEventListener("pointercancel",this._cancel)}get _input(){return this.querySelector('input[type="range"]')}_quiet(){let e=this._input;e&&(e.style.pointerEvents="none",e.style.flex=e.style.flex||"1",e.style.minWidth="0")}_range(e){let t=Number(e.min||0),s=Number(e.max||100);return[t,s>t?s:t+1]}_set(e,t){let s=e.value,[i,n]=this._range(e);e.value=String(Math.min(n,Math.max(i,t))),e.value!==s&&e.dispatchEvent(new Event("input",{bubbles:!0}))}};customElements.get("cloudless-mixtape-steady")||customElements.define("cloudless-mixtape-steady",Bs);var z=E`
  * {
    box-sizing: border-box;
  }
  [hidden] {
    display: none !important;
  }
  button {
    font: inherit;
    color: inherit;
    background: none;
    border: 0;
    padding: 0;
    margin: 0;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  button:focus-visible,
  input:focus-visible,
  select:focus-visible {
    outline: 2px solid var(--mx-accent);
    outline-offset: 2px;
  }
  button:disabled {
    opacity: 0.45;
    cursor: default;
  }
  .ic {
    width: 24px;
    height: 24px;
    fill: currentColor;
    display: block;
    flex: none;
  }
  .pill {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: 36px;
    padding: 0 14px;
    border-radius: 999px;
    font-size: 13.5px;
    font-weight: 600;
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid var(--mx-line);
    white-space: nowrap;
    max-width: 100%;
    transition:
      background-color 0.2s,
      color 0.2s,
      transform 0.12s;
  }
  .pill span {
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .pill:active:not(:disabled) {
    transform: scale(0.96);
  }
  .pill .ic {
    width: 18px;
    height: 18px;
  }
  .pill.on,
  .pill.primary {
    background: var(--mx-accent);
    color: var(--mx-on-accent);
    border-color: transparent;
  }
  .pill.quiet {
    background: none;
  }
  .pill.danger {
    color: #ff8a80;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  h3 {
    margin: 0;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--mx-sub);
  }
  .group {
    display: grid;
    gap: 12px;
    padding: 14px 0;
    border-top: 1px solid var(--mx-line);
  }
  .group:first-child {
    border-top: 0;
    padding-top: 0;
  }
  .field {
    display: grid;
    gap: 4px;
  }
  .field > .head {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    font-size: 14px;
  }
  .field .ends {
    display: flex;
    justify-content: space-between;
    font-size: 11.5px;
    color: var(--mx-sub);
  }
  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: 36px;
    font-size: 14px;
  }
  .row > label,
  .row > span:first-child {
    min-width: 0;
  }
  .sub {
    color: var(--mx-sub);
    font-size: 13px;
  }
  input[type="range"] {
    -webkit-appearance: none;
    appearance: none;
    width: 100%;
    height: 28px;
    margin: 0;
    background: none;
    cursor: pointer;
  }
  input[type="range"]::-webkit-slider-runnable-track {
    height: 4px;
    border-radius: 2px;
    background: rgba(255, 255, 255, 0.24);
  }
  input[type="range"]::-moz-range-track {
    height: 4px;
    border-radius: 2px;
    background: rgba(255, 255, 255, 0.24);
  }
  input[type="range"]::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: 18px;
    height: 18px;
    margin-top: -7px;
    border-radius: 50%;
    background: var(--mx-accent);
    border: 0;
  }
  input[type="range"]::-moz-range-thumb {
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: var(--mx-accent);
    border: 0;
  }
  select,
  input[type="number"],
  input[type="search"],
  input[type="text"] {
    font: inherit;
    font-size: 14px;
    color: inherit;
    height: 36px;
    padding: 0 10px;
    border-radius: 10px;
    border: 1px solid var(--mx-line);
    background: rgba(255, 255, 255, 0.08);
    min-width: 0;
    color-scheme: dark;
  }
  input[type="number"] {
    width: 84px;
  }
  input[type="text"] {
    flex: 1;
  }
  select option {
    background: #1b1b22;
    color: #fff;
  }
  .segmented {
    display: inline-flex;
    padding: 3px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid var(--mx-line);
  }
  .segmented button {
    min-height: 30px;
    padding: 0 14px;
    border-radius: 999px;
    font-size: 13.5px;
    font-weight: 600;
  }
  .segmented button.on {
    background: var(--mx-accent);
    color: var(--mx-on-accent);
  }
  .switch {
    flex: none;
    width: 44px;
    height: 26px;
    border-radius: 13px;
    background: rgba(255, 255, 255, 0.2);
    position: relative;
    transition: background-color 0.2s;
  }
  .switch::after {
    content: "";
    position: absolute;
    top: 3px;
    left: 3px;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: #fff;
    transition: transform 0.2s;
  }
  .switch.on {
    background: var(--mx-accent);
  }
  .switch.on::after {
    transform: translateX(18px);
  }
  details > summary {
    list-style: none;
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
  }
  details > summary::-webkit-details-marker {
    display: none;
  }
  details > summary .ic {
    width: 20px;
    height: 20px;
    color: var(--mx-sub);
    transition: transform 0.2s;
  }
  details[open] > summary .ic {
    transform: rotate(180deg);
  }
  details > .body {
    display: grid;
    gap: 12px;
    padding-top: 12px;
  }
`;try{CSS.registerProperty?.({name:"--mx-accent",syntax:"<color>",inherits:!0,initialValue:"hsl(252 85% 76%)"})}catch{}function W(d){return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches||getComputedStyle(d).getPropertyValue("--mx-motion").trim()==="0"?0:1}function Xe(d){let o=new Map;return d?.querySelectorAll("[data-flip]").forEach(e=>{o.set(e.dataset.flip,e.getBoundingClientRect().top)}),o}function ps(d,o,e){!d||!o.size||!W(e)||d.querySelectorAll("[data-flip]").forEach(t=>{let s=o.get(t.dataset.flip);if(s===void 0)return;let i=s-t.getBoundingClientRect().top;Math.abs(i)<1||Math.abs(i)>2e3||t.animate([{transform:`translateY(${i}px)`},{transform:"none"}],{duration:280,easing:"cubic-bezier(0.2, 0.8, 0.2, 1)"})})}var cs="cubic-bezier(0.2, 0.8, 0.2, 1)",sn="cubic-bezier(0.4, 0, 0.2, 1)",ct=class extends T{constructor(){super(...arguments);this.open=!1;this.content=null;this._shown=!1;this._animation=null}createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),this.style.display=this._shown?"block":"none"}willUpdate(e){e.has("open")&&this.open&&(this._shown=!0)}render(){return this._shown&&this.content?this.content():p}updated(e){if(this.style.display=this._shown?"block":"none",!e.has("open"))return;let t=e.get("open");this.open?this._grow():t&&this._shrink()}_grow(){this._animation?.cancel(),W(this)&&(this.style.height="0px",this.style.overflow="hidden",requestAnimationFrame(()=>{if(!this.open)return;let e=this.scrollHeight;this.style.height="";let t=this.animate([{height:"0px",opacity:0},{height:`${e}px`,opacity:1}],{duration:Math.min(360,230+e*.5),easing:cs});this._animation=t,t.onfinish=t.oncancel=()=>{this._animation===t&&(this.style.overflow="")}}))}_shrink(){if(this._animation?.cancel(),!W(this)){this._shown=!1;return}let e=this.offsetHeight;this.style.overflow="hidden";let t=this.animate([{height:`${e}px`,opacity:1},{height:"0px",opacity:0}],{duration:Math.min(300,190+e*.4),easing:sn,fill:"forwards"});this._animation=t,t.onfinish=()=>{this._animation===t&&(this.open||(this._shown=!1),this.updateComplete.then(()=>{t.cancel(),this.style.overflow=""}))}}};h([w({type:Boolean})],ct.prototype,"open",2),h([w({attribute:!1})],ct.prototype,"content",2),h([g()],ct.prototype,"_shown",2);customElements.get("cloudless-mixtape-fold")||customElements.define("cloudless-mixtape-fold",ct);var tn=new WeakSet;function nn(d,o){d?.querySelectorAll("details").forEach(e=>{if(tn.has(e))return;tn.add(e);let t=e.querySelector(":scope > summary");t?.addEventListener("click",s=>{if(!W(o))return;s.preventDefault();let i=t.offsetHeight,n=e.offsetHeight;if(e.getAnimations().forEach(a=>a.cancel()),e.style.overflow="hidden",e.open){let a=e.animate([{height:`${n}px`},{height:`${i}px`}],{duration:Math.min(280,150+(n-i)*.35),easing:sn});a.onfinish=()=>{e.open=!1,e.style.overflow=""}}else{e.open=!0;let a=e.scrollHeight,l=e.animate([{height:`${n}px`},{height:`${a}px`}],{duration:Math.min(340,180+(a-n)*.4),easing:cs});l.onfinish=()=>e.style.overflow=""}})})}function Pt(d){!d||!W(d)||d.animate([{boxShadow:"inset 0 0 0 999px color-mix(in srgb, var(--mx-accent, #a99bf7) 32%, transparent)"},{boxShadow:"inset 0 0 0 999px transparent"}],{duration:900,easing:"ease-out"})}function an(d){!d||!W(d)||d.animate([{transform:"scale(1)"},{transform:"scale(1.14)",color:"var(--mx-accent, #a99bf7)"},{transform:"scale(1)"}],{duration:520,easing:cs})}function rn(d,o){if(!d||!W(d)||!o)return;let e=d.offsetHeight;Math.abs(e-o)<2||d.animate([{height:`${o}px`,overflow:"hidden"},{height:`${e}px`,overflow:"hidden"}],{duration:Math.min(320,160+Math.abs(e-o)*.4),easing:cs})}var I=E`
  :host {
    --mx-t: var(--mx-motion, 1);
    --mx-ease: cubic-bezier(0.2, 0.8, 0.2, 1);
  }
  @media (prefers-reduced-motion: reduce) {
    :host {
      --mx-motion: 0;
    }
  }
  /* A row that just arrived; --i staggers the first rows of a fresh list */
  .mx-row-in {
    animation: mx-row-in calc(var(--mx-t) * 0.32s) var(--mx-ease) both;
    animation-delay: calc(var(--mx-t) * min(var(--i, 0), 14) * 22ms);
  }
  /* A page that replaces another; --mx-dir is 1 forwards and -1 back */
  .mx-pane-in {
    animation: mx-pane-in calc(var(--mx-t) * 0.28s) var(--mx-ease) both;
  }
  .mx-drop-in {
    animation: mx-drop-in calc(var(--mx-t) * 0.2s) var(--mx-ease) both;
  }
  .mx-fade-in {
    animation: mx-fade-in calc(var(--mx-t) * 0.3s) ease both;
  }
  .skeleton {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 6px 8px;
  }
  .skeleton i,
  .skeleton b {
    display: block;
    border-radius: 6px;
    background: linear-gradient(90deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0.13) 50%, rgba(255, 255, 255, 0.06) 100%);
    background-size: 200% 100%;
    animation: mx-shimmer calc(var(--mx-t) * 1.3s + (1 - var(--mx-t)) * 1000s) linear infinite;
  }
  .skeleton i {
    flex: none;
    width: 44px;
    height: 44px;
    border-radius: 8px;
  }
  .skeleton span {
    flex: 1;
    display: grid;
    gap: 7px;
  }
  .skeleton b {
    height: 11px;
    width: 62%;
  }
  .skeleton b + b {
    width: 38%;
    opacity: 0.7;
  }
  @keyframes mx-row-in {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
  }
  @keyframes mx-pane-in {
    from {
      opacity: 0;
      transform: translateX(calc(var(--mx-dir, 1) * 22px));
    }
  }
  @keyframes mx-drop-in {
    from {
      opacity: 0;
      transform: translateY(-6px);
    }
  }
  @keyframes mx-fade-in {
    from {
      opacity: 0;
    }
  }
  @keyframes mx-shimmer {
    from {
      background-position: 100% 0;
    }
    to {
      background-position: -100% 0;
    }
  }
`;var ln="cloudless_mixtape_prefs",Ct="cloudless-mixtape-prefs",dn=["confirm_library_remove","library_swipe_right","room_headings","radio_source","library_tap","confirm_replace","start_tab","script"],et=null,hs=null,on=null,pn={confirm_library_remove:!0,library_swipe_right:"end",radio_source:"catalog",stage_folded:!1,device_player:null,room_headings:!1,library_tap:"actions",confirm_replace:!0,start_tab:"queue",script:"original",display:{}};function K(){return{...us(),...et??{}}}function us(){try{return cn(JSON.parse(fe(ln)??"{}"))}catch{return{...pn}}}function cn(d){let o={...pn};typeof d?.confirm_library_remove=="boolean"&&(o.confirm_library_remove=d.confirm_library_remove),(d?.library_swipe_right==="next"||d?.library_swipe_right==="end")&&(o.library_swipe_right=d.library_swipe_right),(d?.radio_source==="library"||d?.radio_source==="catalog")&&(o.radio_source=d.radio_source),typeof d?.stage_folded=="boolean"&&(o.stage_folded=d.stage_folded),typeof d?.device_player=="string"&&d.device_player&&(o.device_player=d.device_player),typeof d?.room_headings=="boolean"&&(o.room_headings=d.room_headings),["actions","play","from","next","end"].includes(d?.library_tap)&&(o.library_tap=d.library_tap),typeof d?.confirm_replace=="boolean"&&(o.confirm_replace=d.confirm_replace),["queue","library","mix","last"].includes(d?.start_tab)&&(o.start_tab=d.start_tab),["original","latin","both"].includes(d?.script)&&(o.script=d.script);let e=d?.display;return e&&typeof e=="object"&&(o.display={},(e.effects==="full"||e.effects==="lite")&&(o.display.effects=e.effects),typeof e.accent_from_cover=="boolean"&&(o.display.accent_from_cover=e.accent_from_cover),typeof e.lyrics_online=="boolean"&&(o.display.lyrics_online=e.lyrics_online),(e.pause_view==="overlay"||e.pause_view==="none")&&(o.display.pause_view=e.pause_view)),o}function he(d){return{...d,...K().display}}function js(d){return Object.fromEntries(dn.map(o=>[o,d[o]]))}function le(d,o){if(Ve(ln,JSON.stringify({...us(),[d]:o})),hs&&dn.includes(d)){let e={[d]:o};et={...et??{},...e},hs(e).catch(()=>{})}window.dispatchEvent(new CustomEvent(Ct))}function hn(d,o,e){if(o===void 0||d===void 0){hs=null,et!==null&&(et=null,window.dispatchEvent(new CustomEvent(Ct)));return}hs=e;let t;o===null?(t=js(us()),on!==d&&(on=d,e(t).catch(()=>{}))):t=js(cn({...js(us()),...o})),JSON.stringify(t)!==JSON.stringify(et)&&(et=t,window.dispatchEvent(new CustomEvent(Ct)))}function Oe(d){return window.addEventListener(Ct,d),()=>window.removeEventListener(Ct,d)}var Qa=92,un=8,Ja=36,Ks=400,Xa=6e3,er=450,tr=2500,_n=(()=>{let d=[];for(let e=0;e<=32;e+=1){let t=e/32,s=1-Math.exp(-6.2*t)*Math.cos(9.5*t);d.push(s.toFixed(4))}let o=`linear(${d.join(", ")})`;try{if(CSS.supports("transition-timing-function",o))return o}catch{}return"cubic-bezier(0.34, 1.36, 0.64, 1)"})(),te=null,_s=!1;function Gs(d){_s=d}function mn(d,o){let e=Math.abs(d);if(e<=o)return d;let t=e-o,s=Math.max(o*.35,40);return Math.sign(d)*(o+s*(1-1/(t/s+1)))}var ne=class extends T{constructor(){super(...arguments);this.start=[];this.end=[];this.disabled=!1;this.removed=!1;this.removedText="";this.undoText="";this.undoable=!1;this.longPress=!1;this._offset=0;this._dragging=!1;this._armed=!1;this._flying=!1;this._gone=!1;this._gesture=null;this._guardUntil=0;this._onOutside=e=>{e.composedPath().includes(this)||this.close()};this._onScroll=e=>{e.composedPath().includes(this)||this.close()};this._down=e=>{this.disabled||this.removed||this._gone||_s||e.pointerType==="mouse"&&e.button!==0||e.composedPath().some(s=>s instanceof Element&&(s.hasAttribute("data-noswipe")||s.classList.contains("bg")))||(te&&te!==this&&te.close(),this._gesture={x:e.clientX,y:e.clientY,base:this._offset,id:e.pointerId,decided:!1,horizontal:!1,type:e.pointerType},window.clearTimeout(this._pressTimer),this.longPress&&e.pointerType!=="mouse"&&this._offset===0&&(this._pressTimer=window.setTimeout(()=>{let s=this._gesture;!s||s.decided||s.id!==e.pointerId||(this._gesture=null,this._guardUntil=Date.now()+Ks*2,navigator.vibrate?.(12),this.dispatchEvent(new CustomEvent("mx-longpress",{detail:{pointerId:s.id,x:s.x,y:s.y,row:this},bubbles:!0,composed:!0})))},er)))};this._move=e=>{let t=this._gesture;if(!t||e.pointerId!==t.id)return;if(_s){this._gesture=null;return}let s=e.clientX-t.x,i=e.clientY-t.y;if(!t.decided){if(Math.abs(s)<un&&Math.abs(i)<un)return;if(t.decided=!0,window.clearTimeout(this._pressTimer),t.horizontal=Math.abs(s)>Math.abs(i)*1.2,!t.horizontal){this._gesture=null;return}try{this.setPointerCapture(e.pointerId)}catch{}this._dragging=!0}let n=this.clientWidth||1,a=t.base+s;a>0&&!this.start.length||a<0&&!this.end.length?a=mn(a,0)*.35:a=mn(a,n*.9);let l=Math.abs(a)>=this._commitAt()&&(a>0?this.start.length:this.end.length)>0;l&&!this._armed&&navigator.vibrate?.(10),this._armed=l,this._offset=a};this._up=e=>{let t=this._gesture;if(window.clearTimeout(this._pressTimer),!t||e.pointerId!==t.id)return;if(this._gesture=null,!t.horizontal){this._offset!==0&&(this._guardUntil=Date.now()+Ks,this.close());return}this._guardUntil=Date.now()+Ks,this._dragging=!1;let s=this._offset,i=s>0?this.start:this.end;if(this._armed&&i.length){this._run(i[0]);return}this._armed=!1,Math.abs(s)>=Ja&&i.length?(this._offset=Math.sign(s)*this._openWidth(i),te&&te!==this&&te.close(),te=this,this._listen()):this.close()};this._cancel=e=>{let t=this._gesture;!t||e.pointerId!==t.id||e.type==="lostpointercapture"&&(!this._dragging||e.target!==this)||(window.clearTimeout(this._pressTimer),this._gesture=null,this._dragging=!1,this._armed=!1,this.close())}}static{this.styles=E`
    :host {
      position: relative;
      display: block;
      overflow: hidden;
      overflow: clip;
      touch-action: pan-y;
      border-radius: 12px;
      -webkit-touch-callout: none;
      --mx-swipe-time: calc(var(--mx-motion, 1) * 0.5s);
      --mx-swipe-fast: calc(var(--mx-motion, 1) * 0.22s);
    }
    .fg {
      position: relative;
      z-index: 1;
      border-radius: inherit;
      background: var(--mx-swipe-bg, transparent);
      transition:
        transform var(--mx-swipe-time) var(--mx-spring),
        background-color 0.2s;
      will-change: transform;
    }
    /* The row lifts while it is held: a shadow that only fades, so nothing has to be painted again */
    .fg::before {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      box-shadow:
        0 6px 18px rgba(0, 0, 0, 0.42),
        0 0 0 1px rgba(255, 255, 255, 0.05);
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.18s;
    }
    .dragging .fg::before,
    .flying .fg::before {
      opacity: 1;
    }
    .dragging .fg,
    .dragging .bg {
      transition: none;
    }
    .flying .fg {
      transition: transform var(--mx-swipe-fast) cubic-bezier(0.5, 0, 0.75, 0);
    }
    .bg {
      position: absolute;
      top: 0;
      bottom: 0;
      display: flex;
      overflow: hidden;
      transition: width var(--mx-swipe-time) var(--mx-spring);
    }
    .flying .bg {
      transition: width var(--mx-swipe-fast) cubic-bezier(0.5, 0, 0.75, 0);
    }
    .bg.start {
      left: 0;
      flex-direction: row;
    }
    .bg.end {
      right: 0;
      flex-direction: row-reverse;
    }
    .bg button {
      all: unset;
      box-sizing: border-box;
      flex: 1 1 0;
      min-width: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 3px;
      padding: 0 6px;
      font-size: 11.5px;
      font-weight: 700;
      letter-spacing: 0.01em;
      overflow: hidden;
      cursor: pointer;
      color: #fff;
      background: var(--tone);
      animation: mx-button-in calc(var(--mx-motion, 1) * 0.28s) cubic-bezier(0.2, 0.8, 0.2, 1) both;
    }
    .bg button:nth-child(2) {
      animation-delay: calc(var(--mx-motion, 1) * 0.04s);
    }
    .bg button:nth-child(3) {
      animation-delay: calc(var(--mx-motion, 1) * 0.08s);
    }
    @keyframes mx-button-in {
      from {
        opacity: 0;
        transform: scale(0.85);
      }
    }
    .bg button:focus-visible {
      outline: 2px solid #fff;
      outline-offset: -4px;
    }
    .bg button .ic {
      width: 22px;
      height: 22px;
      fill: currentColor;
      flex: none;
    }
    .bg button span {
      max-width: 100%;
      overflow: hidden;
      text-align: center;
      line-height: 1.15;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
    }
    .accent {
      --tone: var(--mx-accent, #a99bf7);
      --ink: var(--mx-on-accent, #14141a);
    }
    .danger {
      --tone: #e5484d;
      --ink: #fff;
    }
    .muted {
      --tone: #6b6b7b;
      --ink: #fff;
    }
    .bg.accent button.accent {
      color: var(--ink);
    }

    /* While the finger moves: the main action only. Its colour fills in from the edge, its symbol follows. */
    .peek {
      background: color-mix(in srgb, var(--tone) 22%, #1d1d24);
      color: #fff;
    }
    .peek .fill {
      position: absolute;
      inset: 0;
      background: var(--tone);
      transform: scaleX(var(--p, 0));
      transition: transform calc(var(--mx-motion, 1) * 0.16s) ease-out;
    }
    .peek.start .fill {
      transform-origin: left center;
    }
    .peek.end .fill {
      transform-origin: right center;
    }
    .dragging .peek .fill {
      transition: transform 0.06s linear;
    }
    .peek.armed .fill {
      transform: scaleX(1);
      transition: transform calc(var(--mx-motion, 1) * 0.18s) ease-out;
    }
    .peek .mark {
      position: relative;
      z-index: 1;
      flex: none;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 0 18px;
      font-size: 12.5px;
      font-weight: 700;
      white-space: nowrap;
      color: #fff;
    }
    .peek.armed.accent .mark {
      color: var(--ink);
    }
    .peek.start {
      justify-content: flex-end;
    }
    .peek.end {
      justify-content: flex-end;
    }
    .peek .mark .ic {
      width: 24px;
      height: 24px;
      fill: currentColor;
      flex: none;
      transform: scale(var(--s, 0.6));
      transition: transform 0.08s linear;
    }
    .peek .mark .label {
      opacity: 0;
      transform: translateX(var(--shift, 6px));
      transition:
        opacity 0.16s,
        transform 0.16s;
    }
    .peek.end .mark .label {
      --shift: -6px;
    }
    .peek.armed .mark .label {
      opacity: 1;
      transform: none;
    }

    /* Removed, still in place for a moment */
    :host([removed]) ::slotted(*) {
      opacity: 0.4;
      filter: saturate(0.3);
      transition:
        opacity 0.25s,
        filter 0.25s;
    }
    ::slotted(*) {
      transition:
        opacity 0.25s,
        filter 0.25s;
    }
    .gone-bar {
      position: absolute;
      z-index: 2;
      top: 0;
      bottom: 0;
      right: 0;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 0 8px 0 36px;
      background: linear-gradient(to right, transparent, var(--mx-gone-bg, rgba(22, 22, 28, 0.92)) 30px);
      font-size: 12.5px;
      color: var(--mx-muted, rgba(255, 255, 255, 0.7));
      animation: mx-bar-in calc(var(--mx-motion, 1) * 0.3s) cubic-bezier(0.2, 0.8, 0.2, 1) both;
    }
    @keyframes mx-bar-in {
      from {
        opacity: 0;
        transform: translateX(24px);
      }
    }
    .gone-bar .ic {
      width: 16px;
      height: 16px;
      fill: currentColor;
    }
    .gone-bar button {
      all: unset;
      cursor: pointer;
      padding: 7px 12px;
      border-radius: 999px;
      font-weight: 700;
      color: var(--mx-on-accent, #14141a);
      background: var(--mx-accent, #a99bf7);
    }
    .gone-bar button:focus-visible {
      outline: 2px solid #fff;
      outline-offset: 2px;
    }
    :host([gone]) {
      pointer-events: none;
    }
  `}disconnectedCallback(){super.disconnectedCallback(),this._unlisten(),window.clearTimeout(this._restoreTimer),window.clearTimeout(this._pressTimer),window.clearTimeout(this._leaveTimer),te===this&&(te=null)}connectedCallback(){super.connectedCallback(),this.style.setProperty("--mx-spring",_n),this.addEventListener("pointerdown",this._down),this.addEventListener("pointermove",this._move),this.addEventListener("pointerup",this._up),this.addEventListener("pointercancel",this._cancel),this.addEventListener("lostpointercapture",this._cancel),this.addEventListener("dragstart",e=>e.preventDefault()),this.addEventListener("touchmove",e=>{_s&&e.cancelable&&e.preventDefault()},{passive:!1}),this.addEventListener("click",e=>{Date.now()<this._guardUntil&&!e.composedPath()[0]?.closest?.(".bg, .gone-bar")&&(e.stopPropagation(),e.preventDefault())},!0)}willUpdate(e){e.has("removed")&&this.removed&&(window.clearTimeout(this._leaveTimer),this._gesture=null,this._dragging=!1,this._armed=!1,this._flying=!1,this._offset=0,te===this&&(te=null),this._unlisten())}updated(e){e.has("_gone")&&this.toggleAttribute("gone",this._gone),e.has("removed")&&this.removed&&W(this)&&this.renderRoot.querySelector(".fg")?.animate([{opacity:0,transform:"translateX(-12px)"},{opacity:1,transform:"none"}],{duration:260,easing:"cubic-bezier(0.2, 0.8, 0.2, 1)"}),e.has("_armed")&&this._armed&&this._dragging&&W(this)&&this.renderRoot.querySelector(".peek .mark .ic")?.animate([{transform:"scale(1)"},{transform:"scale(1.35)"},{transform:"scale(1.12)"}],{duration:320,easing:_n})}render(){let e=this._offset,t=this.clientWidth||1,s=e>0?this.start:e<0?this.end:[],i=this._dragging||this._armed||this._flying,n=!i&&e!==0&&Math.abs(e)<=this._openWidth(s)+1,a=[this._dragging?"dragging":"",n?"open":"",this._flying?"flying":""].join(" ");return r`<div class="wrap ${a}">
      ${this._renderSide("start",this.start,e>0?Math.min(e,t):0,i)}
      ${this._renderSide("end",this.end,e<0?Math.min(-e,t):0,i)}
      <div class="fg" style="transform: translateX(${e}px)"><slot></slot></div>
      ${this.removed?r`<div class="gone-bar" role="status">
            <span>${this.removedText}</span>
            ${this.undoable?r`<button
                  @click=${l=>{l.stopPropagation(),this.dispatchEvent(new CustomEvent("mx-undo",{bubbles:!0,composed:!0}))}}
                >
                  ${this.undoText}
                </button>`:p}
          </div>`:p}
    </div>`}_renderSide(e,t,s,i){if(!t.length)return p;let n=s>0,a=t[0],l=a.tone??"accent";if(i){let c=n?Math.min(1,s/this._commitAt()):0,_=.6+.4*c;return r`<div
        class="bg peek ${e} ${l} ${n&&this._armed?"armed":""}"
        style="width:${s}px; --p:${(c*.92).toFixed(3)}; --s:${this._armed?1.12:_.toFixed(3)}"
        aria-hidden="true"
      >
        <i class="fill"></i>
        <span class="mark">
          ${e==="start"?r`<span class="label">${a.label}</span>`:p}${u(a.icon)}${e==="end"?r`<span class="label">${a.label}</span>`:p}
        </span>
      </div>`}return r`<div class="bg ${e} ${l}" style="width:${s}px" aria-hidden=${n?"false":"true"}>
      ${n?t.map(c=>r`<button
              class=${c.tone??"accent"}
              tabindex="0"
              aria-label=${c.label}
              @click=${_=>{_.stopPropagation(),this._run(c)}}
            >
              ${u(c.icon)}<span>${c.label}</span>
            </button>`):p}
    </div>`}close(){window.clearTimeout(this._leaveTimer),!(this._offset===0&&!this._armed&&!this._flying)&&(this._offset=0,this._armed=!1,this._flying=!1,te===this&&(te=null),this._unlisten())}flyOut(e=-1){let t=e>0?this.start:this.end;return!W(this)||!t.length?Promise.resolve():(te&&te!==this&&te.close(),this._dragging=!1,this._armed=!0,this._flying=!0,this._offset=e*(this.clientWidth||300),this._waitForList(),new Promise(s=>window.setTimeout(s,230)))}collapse(){this._gone||(this._fold(),window.clearTimeout(this._restoreTimer),this._restoreTimer=window.setTimeout(()=>this.restore(),Xa+240))}vanish(){if(this._gone||!this.isConnected)return Promise.resolve();let e=this._fold();return new Promise(t=>window.setTimeout(t,e+20))}restore(){window.clearTimeout(this._restoreTimer),this._gone&&(this._gone=!1,this.getAnimations().forEach(e=>e.cancel()),this._offset=0,this._armed=!1,this._flying=!1,this.animate([{opacity:0,transform:"scale(0.98)"},{opacity:1,transform:"none"}],{duration:220*W(this),easing:"ease-out"}))}_fold(){this._gone=!0;let e=this.offsetHeight,t=Math.round(Math.min(320,200+e*.8)*W(this));return t&&this.animate([{height:`${e}px`,opacity:1},{height:"0px",opacity:0,marginTop:"-2px"}],{duration:t,easing:"cubic-bezier(0.4, 0, 0.2, 1)",fill:"forwards"}),t}_waitForList(){window.clearTimeout(this._leaveTimer),this._leaveTimer=window.setTimeout(()=>{!this.removed&&!this._gone&&this.close()},tr)}_run(e){let t=this.start.includes(e)?1:-1,s=this.clientWidth||1;if(this._unlisten(),te===this&&(te=null),this._dragging=!1,this._armed=!0,this._flying=!0,this._offset=t*s,this.dispatchEvent(new CustomEvent("mx-swipe",{detail:{id:e.id,row:this}})),e.leaves){this._waitForList();return}let i=230*W(this);window.setTimeout(()=>{this._flying=!1,this._armed=!1,this._offset=0},i)}_openWidth(e){return Math.min(e.length*Qa,(this.clientWidth||300)*.7)}_commitAt(){let e=this.clientWidth||300;return Math.max(120,Math.min(e*.55,340))}_listen(){document.addEventListener("pointerdown",this._onOutside,!0),document.addEventListener("scroll",this._onScroll,!0)}_unlisten(){document.removeEventListener("pointerdown",this._onOutside,!0),document.removeEventListener("scroll",this._onScroll,!0)}};h([w({attribute:!1})],ne.prototype,"start",2),h([w({attribute:!1})],ne.prototype,"end",2),h([w({type:Boolean})],ne.prototype,"disabled",2),h([w({type:Boolean,reflect:!0})],ne.prototype,"removed",2),h([w({attribute:!1})],ne.prototype,"removedText",2),h([w({attribute:!1})],ne.prototype,"undoText",2),h([w({type:Boolean})],ne.prototype,"undoable",2),h([w({type:Boolean})],ne.prototype,"longPress",2),h([g()],ne.prototype,"_offset",2),h([g()],ne.prototype,"_dragging",2),h([g()],ne.prototype,"_armed",2),h([g()],ne.prototype,"_flying",2),h([g()],ne.prototype,"_gone",2);customElements.get("cloudless-mixtape-swipe")||customElements.define("cloudless-mixtape-swipe",ne);var sr="data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA==",ms=null,gs=class{constructor(o,e){this._host=o;this._failed=e;this.uri=null;this.loading=!1;this._audio=null;o.addController(this)}hostDisconnected(){this.stop()}toggle(o,e){let t=this.uri===e;ms?.stop(),t||this._start(o,e)}stop(){let o=this._audio;this._audio=null,ms===this&&(ms=null),o&&(o.pause(),o.removeAttribute("src"),o.load()),this.uri!==null&&(this.uri=null,this.loading=!1,this._host.requestUpdate())}async _start(o,e){let t=new Audio(sr);ms=this,this._audio=t,this.uri=e,this.loading=!0,this._host.requestUpdate(),t.play()?.catch(()=>{});try{let s=await o.callWS({type:"cloudless_mixtape/library/preview",uri:e});if(this._audio!==t||(t.src=o.hassUrl?o.hassUrl(s.url):s.url,t.onended=()=>{this._audio===t&&this.stop()},await t.play(),this._audio!==t))return;this.loading=!1,this._host.requestUpdate()}catch(s){if(this._audio!==t)return;this.stop(),this._failed(s)}}};var fs={red:"#ff6b6b",orange:"#ffa94d",yellow:"#ffd43b",green:"#69db7c",teal:"#38d9a9",blue:"#4dabf7",purple:"#b197fc",pink:"#f783ac",brown:"#c8a27a",grey:"#adb5bd"},Us=Object.keys(fs),gn=40;function me(d){return fs[d??""]??fs.grey}function Zs(d,o){if(!d?.length||!o?.length)return[];let e=new Set(d);return o.filter(t=>e.has(t.id)).sort(Rt)}function Rt(d,o){return d.name.localeCompare(o.name,void 0,{sensitivity:"base"})}function ht(d,o){let e=Zs(d,o);if(!e.length)return p;let t=e.slice(0,4);return r`<span class="tag-dots" title=${e.map(s=>s.name).join(", ")} aria-label=${e.map(s=>s.name).join(", ")}>
    ${t.map(s=>r`<i style="--tag:${me(s.color)}"></i>`)}${e.length>t.length?r`<b>+${e.length-t.length}</b>`:p}
  </span>`}function fn(d,o,e){return r`<span class="swatches" role="radiogroup" aria-label=${d("tag_color")}>
    ${Us.map(t=>r`<button
          type="button"
          class="swatch ${t===o?"on":""}"
          role="radio"
          aria-checked=${t===o?"true":"false"}
          aria-label=${d(`color_${t}`)}
          title=${d(`color_${t}`)}
          style="--tag:${fs[t]}"
          @click=${()=>e(t)}
        ></button>`)}
  </span>`}var He=E`
  .tag-dots {
    flex: none;
    display: inline-flex;
    align-items: center;
    gap: 3px;
  }
  .tag-dots i {
    display: block;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--tag);
    box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.35);
  }
  .tag-dots b {
    font-size: 11px;
    font-weight: 600;
    color: var(--mx-sub);
  }
  .tag-chip {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    min-height: 34px;
    max-width: 100%;
    padding: 0 12px 0 10px;
    border-radius: 999px;
    font-size: 13.5px;
    font-weight: 600;
    color: var(--mx-sub);
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid var(--mx-line);
    white-space: nowrap;
    transition:
      background-color 0.2s,
      border-color 0.2s,
      color 0.2s,
      transform 0.12s;
  }
  .tag-chip span {
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .tag-chip:active:not(:disabled) {
    transform: scale(0.95);
  }
  .tag-chip .dot {
    flex: none;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--tag);
    transition: transform 0.2s var(--mx-ease, ease);
  }
  .tag-chip.all {
    color: var(--mx-text);
    background: color-mix(in srgb, var(--tag) 26%, transparent);
    border-color: color-mix(in srgb, var(--tag) 70%, transparent);
  }
  .tag-chip.all .dot {
    transform: scale(1.2);
  }
  .tag-chip.some {
    color: var(--mx-text);
    border-style: dashed;
    border-color: color-mix(in srgb, var(--tag) 65%, transparent);
  }
  .tag-chip.not {
    color: var(--mx-text);
    background: rgba(255, 138, 128, 0.12);
    border-color: rgba(255, 138, 128, 0.55);
  }
  .tag-chip.not span {
    text-decoration: line-through;
    text-decoration-color: rgba(255, 138, 128, 0.9);
  }
  .tag-chip em {
    font-style: normal;
    font-size: 12px;
    font-weight: 600;
    color: var(--mx-sub);
    font-variant-numeric: tabular-nums;
  }
  .tag-chip .ic {
    width: 16px;
    height: 16px;
  }
  .tag-chip.add {
    border-style: dashed;
  }
  .tag-chip .shared-ic {
    width: 14px;
    height: 14px;
    margin: 0 -3px 0 -2px;
    opacity: 0.8;
  }
  .swatches {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .swatch {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: var(--tag);
    border: 2px solid transparent;
    box-shadow: inset 0 0 0 2px rgba(0, 0, 0, 0.25);
    transition: transform 0.15s;
  }
  .swatch.on {
    border-color: var(--mx-text);
    transform: scale(1.1);
  }
`,vn=[z,I,He,E`
    :host {
      display: block;
      color: var(--mx-text);
    }
    .chips {
      gap: 8px;
    }
    .new {
      display: grid;
      gap: 10px;
      padding-top: 10px;
    }
    .name-row {
      display: flex;
      gap: 8px;
      align-items: center;
    }
    .name-row input {
      flex: 1;
      min-width: 0;
    }
    p {
      margin: 0;
    }
  `],ue=class extends T{constructor(){super(...arguments);this.tags=[];this.target={};this._state=null;this._created=[];this._naming=!1;this._name="";this._color="blue";this._busy=!1;this._targetKey=""}static{this.styles=vn}willUpdate(e){if(!e.has("target")&&!e.has("hass"))return;let t=JSON.stringify(this.target);t===this._targetKey||!this.hass||(this._targetKey=t,this._state=this.known?{songs:1,tags:Object.fromEntries(this.known.map(s=>[String(s),1]))}:null,this._load(t))}async _load(e){try{let t=await this.hass.callWS({type:"cloudless_mixtape/tags/state",...this.target});e===this._targetKey&&t&&(this._state=t)}catch(t){e===this._targetKey&&!this._state&&(this._state={songs:0,tags:{}}),this._fail(t)}}get _all(){let e=new Map(this.tags.map(t=>[t.id,t]));for(let t of this._created)e.has(t.id)||e.set(t.id,t);return[...e.values()].sort(Rt)}render(){let e=x(this.hass),t=this._all,s=this._state,i=s?.songs??0;return r`
      <div class="chips" part="chips" role="group" aria-label=${e("tags")}>
        ${t.map(n=>{let a=s?.tags[String(n.id)]??0,l=!s||!a?"":a>=i?"all":"some";return r`<button
            class="tag-chip ${l}"
            style="--tag:${me(n.color)}"
            aria-pressed=${l==="all"?"true":l==="some"?"mixed":"false"}
            ?disabled=${!s||!i||this._busy}
            @click=${()=>this._toggle(n)}
          >
            <i class="dot"></i>${n.shared?u("people","shared-ic"):p}<span>${n.name}</span>${l==="some"?r`<em>${a}/${i}</em>`:p}
          </button>`})}
        <button class="tag-chip add ${this._naming?"all":""}" style="--tag:var(--mx-accent)" @click=${()=>this._naming=!this._naming}>
          ${u("plus")}<span>${e("tag_new")}</span>
        </button>
      </div>
      ${!t.length&&!this._naming?r`<p class="sub">${e("tags_none_yet")}</p>`:p}
      ${s&&!i?r`<p class="sub">${e("tags_no_songs")}</p>`:p}
      <cloudless-mixtape-fold
        .open=${this._naming}
        .content=${()=>r`<form class="new" @submit=${n=>this._create(n)}>
          <div class="name-row">
            <input
              type="text"
              name="name"
              maxlength=${gn}
              required
              placeholder=${e("tag_name")}
              aria-label=${e("tag_name")}
              .value=${this._name}
              @input=${n=>this._name=n.target.value}
            />
            <button class="pill primary" ?disabled=${!this._name.trim()||this._busy}>${e("create")}</button>
          </div>
          ${fn(e,this._color,n=>this._color=n)}
        </form>`}
      ></cloudless-mixtape-fold>
    `}async _create(e){e.preventDefault();let t=this._name.trim();if(!t||!this.hass)return;let s=x(this.hass);this._busy=!0;let i;try{i=await this.hass.callWS({type:"cloudless_mixtape/tags/save",name:t,color:this._color})}catch(n){this._busy=!1,n?.code==="tag_exists"?this._toast(s("tag_exists",{name:t})):this._fail(n);return}this._busy=!1,this._created=[...this._created,i],this._name="",this._naming=!1,this._state?.songs&&await this._toggle(i)}async _toggle(e,t=!1){let s=this._state;if(!s||!this.hass)return;let i=x(this.hass),n=String(e.id),a=s.tags[n]??0,l=a<s.songs;this._state={...s,tags:{...s.tags,[n]:l?s.songs:0}};let c=l?{add:[e.id],remove:[]}:{add:[],remove:[e.id]};try{await this.hass.callWS({type:"cloudless_mixtape/tags/set",...this.target,...c})}catch(m){this._state&&(this._state={...this._state,tags:{...this._state.tags,[n]:a}}),this._fail(m);return}if(this.dispatchEvent(new CustomEvent("mx-tags",{detail:{target:this.target,...c},bubbles:!0,composed:!0})),t||s.songs<2)return;let _=l&&a?void 0:()=>void this._toggle(e,!0);this._toast(i(l?"tag_given":"tag_taken",{name:e.name,n:s.songs}),_)}_fail(e){this._toast(x(this.hass)("failed",{detail:e?.message??String(e)}))}_toast(e,t){this.dispatchEvent(new CustomEvent("mx-toast",{detail:{text:e,undo:t},bubbles:!0,composed:!0}))}};h([w({attribute:!1})],ue.prototype,"hass",2),h([w({attribute:!1})],ue.prototype,"tags",2),h([w({attribute:!1})],ue.prototype,"target",2),h([w({attribute:!1})],ue.prototype,"known",2),h([g()],ue.prototype,"_state",2),h([g()],ue.prototype,"_created",2),h([g()],ue.prototype,"_naming",2),h([g()],ue.prototype,"_name",2),h([g()],ue.prototype,"_color",2),h([g()],ue.prototype,"_busy",2);var se=class extends T{constructor(){super(...arguments);this._list=null;this._open=null;this._name="";this._color="blue";this._shared=!1;this._editable=!0;this._deleting=null;this._busy=!1;this._songsOf=null;this._songs=null;this._query="";this._found=null;this._stamp=null;this._listening=new gs(this,()=>this._toast(x(this.hass)("listen_failed")))}static{this.styles=[...vn,E`
      .list {
        display: grid;
        gap: 2px;
        margin: 0 -8px;
      }
      .tag {
        border-radius: 12px;
        transition: background-color 0.2s;
      }
      .tag.open {
        background: rgba(255, 255, 255, 0.06);
      }
      .tag-line {
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
        min-height: 44px;
        padding: 0 8px;
        text-align: left;
        border-radius: 12px;
      }
      .tag-line .dot {
        flex: none;
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: var(--tag);
      }
      .tag-line .name {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 14.5px;
        font-weight: 550;
      }
      .tag-line .ic {
        width: 18px;
        height: 18px;
        color: var(--mx-sub);
      }
      .edit {
        display: grid;
        gap: 10px;
        padding: 4px 8px 12px;
      }
      .edit .chips {
        gap: 8px;
      }
      .tag-row {
        display: flex;
        align-items: center;
      }
      .tag-row .tag-line {
        flex: 1;
        min-width: 0;
      }
      .songs-link {
        flex: none;
        display: inline-flex;
        align-items: center;
        gap: 2px;
        min-height: 44px;
        padding: 0 4px 0 10px;
        border-radius: 12px;
        font-size: 13px;
        color: var(--mx-sub);
      }
      .songs-link:hover,
      .songs-link:focus-visible {
        color: var(--mx-text);
      }
      .songs-link .ic,
      .song .go {
        width: 18px;
        height: 18px;
        transform: rotate(-90deg);
      }
      .back {
        justify-self: start;
        display: inline-flex;
        align-items: center;
        gap: 2px;
        min-height: 36px;
        margin-left: -8px;
        padding-right: 10px;
        font-size: 14px;
        font-weight: 600;
        color: var(--mx-sub);
      }
      .songs-view {
        display: grid;
        gap: 10px;
      }
      .songs-head {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 16px;
        font-weight: 600;
      }
      .songs-head .dot {
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: var(--tag);
      }
      .songs-head .sub {
        font-weight: 400;
      }
      .songs-view input[type="search"] {
        width: 100%;
        box-sizing: border-box;
      }
      .song-list {
        display: grid;
        gap: 2px;
      }
      .song {
        display: flex;
        align-items: center;
        gap: 10px;
        min-height: 48px;
      }
      .song .text {
        flex: 1;
        min-width: 0;
        display: grid;
      }
      .song .text span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .song .text .by {
        font-size: 12.5px;
        color: var(--mx-sub);
      }
      .icon-btn {
        flex: none;
        width: 40px;
        height: 40px;
        display: grid;
        place-items: center;
        border-radius: 50%;
        color: var(--mx-sub);
      }
      .icon-btn:hover:not(:disabled),
      .icon-btn:focus-visible {
        color: var(--mx-text);
        background: rgba(255, 255, 255, 0.08);
      }
      .icon-btn:disabled {
        opacity: 0.4;
      }
      .icon-btn .ic {
        width: 20px;
        height: 20px;
      }
      .listen.on {
        color: var(--mx-accent);
      }
      .listen.loading .ic {
        animation: listen-wait 0.9s ease-in-out infinite alternate;
      }
      @keyframes listen-wait {
        to {
          opacity: 0.25;
        }
      }
      h4 {
        margin: 6px 0 0;
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--mx-sub);
      }
    `]}updated(){let e=JSON.stringify(this.tags??null);this.hass&&e!==this._stamp&&(this._stamp=e,this._load())}async _load(){try{let e=await this.hass.callWS({type:"cloudless_mixtape/tags"});this._list=[...e??[]].sort((t,s)=>+(t.own===!1)-+(s.own===!1)||Rt(t,s))}catch{this._list=this._list??[]}}render(){let e=x(this.hass),t=this._list;return t?this._songsOf?this._renderSongs(e,this._songsOf):r`
      <div class="list">
        ${t.map((s,i)=>this._renderTag(e,s,i))}
        <div class="tag ${this._open==="new"?"open":""}">
          <button class="tag-line" aria-expanded=${this._open==="new"?"true":"false"} @click=${()=>this._edit("new")}>
            ${u("plus")}<span class="name">${e("tag_new")}</span>
          </button>
          <cloudless-mixtape-fold .open=${this._open==="new"} .content=${()=>this._renderEdit(e,null)}></cloudless-mixtape-fold>
        </div>
      </div>
      ${t.length?p:r`<p class="sub">${e("tags_none_yet")}</p>`}
    `:r`<p class="sub">${e("loading")}</p>`}_renderTag(e,t,s){let i=this._open===t.id,n=e("n_songs",{n:(t.songs??0).toLocaleString(this.hass?.language)});return t.own===!1&&t.can_edit?r`<div class="tag mx-row-in ${i?"open":""}" style="--i:${s}">
        <div class="tag-row">
          <button class="tag-line" aria-expanded=${i?"true":"false"} @click=${()=>this._edit(t)}>
            <i class="dot" style="--tag:${me(t.color)}"></i>
            <span class="name">${t.name}</span>
            ${t.owner_name?r`<span class="sub">${e("tag_of",{name:t.owner_name})}</span>`:p} ${u("people")}
          </button>
          ${this._songsLink(n,t)}
        </div>
        <cloudless-mixtape-fold .open=${i} .content=${()=>this._renderEdit(e,t)}></cloudless-mixtape-fold>
      </div>`:t.own===!1?r`<div class="tag mx-row-in" style="--i:${s}">
        <div class="tag-row">
          <div class="tag-line" title=${e("tag_shared_hint")}>
            <i class="dot" style="--tag:${me(t.color)}"></i>
            <span class="name">${t.name}</span>
            ${t.owner_name?r`<span class="sub">${e("tag_of",{name:t.owner_name})}</span>`:p} ${u("people")}
          </div>
          ${this._songsLink(n,t)}
        </div>
      </div>`:r`<div class="tag mx-row-in ${i?"open":""}" style="--i:${s}">
      <div class="tag-row">
        <button class="tag-line" aria-expanded=${i?"true":"false"} @click=${()=>this._edit(t)}>
          <i class="dot" style="--tag:${me(t.color)}"></i>
          <span class="name">${t.name}</span>
          ${t.shared?r`<span class="sub">${e("tag_shared")}</span>`:p} ${u(t.shared?"people":"pencil")}
        </button>
        ${this._songsLink(n,t)}
      </div>
      <cloudless-mixtape-fold .open=${i} .content=${()=>this._renderEdit(e,t)}></cloudless-mixtape-fold>
    </div>`}_songsLink(e,t){return r`<button class="songs-link" @click=${()=>this._showSongs(t)}>${e}${u("chevron")}</button>`}_renderSongs(e,t){let s=this._songs,i=new Set((s??[]).map(a=>a.uri)),n=(this._found??[]).filter(a=>a.media_type==="track");return r`<div class="songs-view mx-pane-in">
      <button class="back" @click=${()=>this._showSongs(null)}>${u("back")}${e("tags")}</button>
      <div class="songs-head">
        <i class="dot" style="--tag:${me(t.color)}"></i><span>${t.name}</span>
        ${s?r`<span class="sub">${e("n_songs",{n:s.length.toLocaleString(this.hass?.language)})}</span>`:p}
      </div>
      <input
        type="search"
        placeholder=${e("tag_songs_add")}
        aria-label=${e("tag_songs_add")}
        .value=${this._query}
        @input=${a=>this._search(a.target.value)}
      />
      ${this._query.trim()?r`<div class="song-list">
            ${this._found===null?r`<p class="sub">${e("loading")}</p>`:n.length?n.map(a=>{let l=i.has(a.uri);return r`<div class="song">
                      ${this._listenButton(e,a)}
                      <span class="text"><span>${a.title}</span><span class="by">${a.artists.join(", ")}</span></span>
                      <button
                        class="icon-btn"
                        ?disabled=${l||this._busy}
                        aria-label=${e(l?"tag_song_has":"tag_song_add")}
                        title=${e(l?"tag_song_has":"tag_song_add")}
                        @click=${()=>this._tagSong(t,a,!0)}
                      >
                        ${u(l?"check":"plus")}
                      </button>
                    </div>`}):r`<p class="sub">${e("tag_songs_nothing")}</p>`}
          </div>`:p}
      ${this._query.trim()&&s?.length?r`<h4>${e("tag_songs_with")}</h4>`:p}
      <div class="song-list">
        ${s===null?r`<p class="sub">${e("loading")}</p>`:s.length?s.map(a=>r`<div class="song">
                  ${this._listenButton(e,a)}
                  <span class="text"><span>${a.title}</span><span class="by">${a.artists.join(", ")}</span></span>
                  <button class="icon-btn" ?disabled=${this._busy} aria-label=${e("tag_song_remove")} title=${e("tag_song_remove")} @click=${()=>this._tagSong(t,a,!1)}>
                    ${u("close")}
                  </button>
                </div>`):r`<p class="sub">${e("tag_songs_none")}</p>`}
      </div>
    </div>`}_listenButton(e,t){let s=this._listening.uri===t.uri,i=e(s?"listen_stop":"listen_in");return r`<button
      class="icon-btn listen ${s?"on":""} ${s&&this._listening.loading?"loading":""}"
      ?disabled=${!t.uri||t.available===!1}
      aria-label=${`${i}: ${t.title}`}
      title=${i}
      @click=${()=>this.hass&&this._listening.toggle(this.hass,t.uri)}
    >
      ${u(s?"stop":"play")}
    </button>`}async _showSongs(e){if(this._listening.stop(),this.dispatchEvent(new CustomEvent("mx-subpage",{detail:{open:!!e},bubbles:!0,composed:!0})),this._songsOf=e,this._songs=null,this._query="",this._found=null,this._open=null,!(!e||!this.hass))try{let t=await this.hass.callWS({type:"cloudless_mixtape/library/open",media_type:"tag",item_id:String(e.id),provider:"mixtape"});this._songsOf===e&&(this._songs=t.tracks??[])}catch(t){this._songsOf===e&&(this._songs=[]),this._toast(x(this.hass)("failed",{detail:t?.message??String(t)}))}}_search(e){this._query=e,this._found=null,window.clearTimeout(this._searchTimer),e.trim()&&(this._searchTimer=window.setTimeout(async()=>{try{let t=await this.hass.callWS({type:"cloudless_mixtape/library/search",query:e.trim(),limit:8});this._query===e&&(this._found=t.track??[])}catch{this._query===e&&(this._found=[])}},300))}async _tagSong(e,t,s){if(!this.hass)return;let i=x(this.hass);this._busy=!0;try{if(await this.hass.callWS({type:"cloudless_mixtape/tags/set",...t.song_id?{song_ids:[t.song_id]}:{uris:[t.uri]},...s?{add:[e.id]}:{remove:[e.id]}}),this._songsOf!==e)return;let n=this._songs??[];this._songs=s?[t,...n.filter(a=>a.uri!==t.uri)]:n.filter(a=>a.uri!==t.uri),this._toast(i(s?"tag_song_added":"tag_song_removed",{name:t.title}))}catch(n){this._toast(i("failed",{detail:n?.message??String(n)}))}finally{this._busy=!1}}_renderEdit(e,t){let s=!!t&&this._deleting?.id===t.id,i=!t||t.own!==!1,n=!t||this._name.trim()!==t.name||this._color!==t.color||this._shared!==!!t.shared||this._editable!==(t.editable??!0);return r`<form class="edit" @submit=${a=>this._save(a,t)}>
      <div class="name-row">
        <input
          type="text"
          maxlength=${gn}
          required
          placeholder=${e("tag_name")}
          aria-label=${e("tag_name")}
          .value=${this._name}
          @input=${a=>this._name=a.target.value}
        />
      </div>
      ${fn(e,this._color,a=>this._color=a)}
      ${i?this._renderSharing(e):r`<p class="sub">${e("tag_open_hint_other")}</p>`}
      <div class="chips">
        <button class="pill primary" ?disabled=${this._busy||!this._name.trim()||!n}>${e(t?"save":"create")}</button>
        ${t&&i?r`<button type="button" class="pill danger" ?disabled=${this._busy} @click=${()=>this._deleting=s?null:t}>
              ${u("trash")}<span>${e("delete")}</span>
            </button>`:p}
        <button type="button" class="pill quiet" @click=${()=>this._open=null}>${e("cancel")}</button>
      </div>
      <cloudless-mixtape-fold
        .open=${s}
        .content=${()=>r`<div class="edit">
          <p>${e(t?.songs?"tag_delete_question":"tag_delete_question_empty",{name:t?.name??"",n:t?.songs??0})}</p>
          <div class="chips">
            <button type="button" class="pill danger" ?disabled=${this._busy} @click=${()=>t&&this._delete(t)}>
              ${u("trash")}<span>${e("delete")}</span>
            </button>
            <button type="button" class="pill quiet" @click=${()=>this._deleting=null}>${e("cancel")}</button>
          </div>
        </div>`}
      ></cloudless-mixtape-fold>
    </form>`}_renderSharing(e){return r`<div class="row">
        <span>${e("tag_share")}</span>
        <button
          type="button"
          class="switch ${this._shared?"on":""}"
          role="switch"
          aria-checked=${this._shared?"true":"false"}
          aria-label=${e("tag_share")}
          @click=${()=>this._shared=!this._shared}
        ></button>
      </div>
      <p class="sub">${e("tag_share_hint")}</p>
      <cloudless-mixtape-fold
        .open=${this._shared}
        .content=${()=>r`<div class="row">
            <span>${e("tag_open")}</span>
            <button
              type="button"
              class="switch ${this._editable?"on":""}"
              role="switch"
              aria-checked=${this._editable?"true":"false"}
              aria-label=${e("tag_open")}
              @click=${()=>this._editable=!this._editable}
            ></button>
          </div>
          <p class="sub">${e("tag_open_hint")}</p>`}
      ></cloudless-mixtape-fold>`}_edit(e){let t=e==="new"?"new":e.id;if(this._deleting=null,this._open===t){this._open=null;return}this._open=t,this._name=e==="new"?"":e.name,this._color=e==="new"?Us[(this._list?.length??0)%Us.length]:e.color||"grey",this._shared=e==="new"?!1:!!e.shared,this._editable=e==="new"?!0:e.editable??!0}async _save(e,t){e.preventDefault();let s=this._name.trim();if(!s||!this.hass)return;let i=x(this.hass);this._busy=!0;try{await this.hass.callWS({type:"cloudless_mixtape/tags/save",...t?{tag_id:t.id}:{},name:s,color:this._color,...!t||t.own!==!1?{shared:this._shared,editable:this._editable}:{}}),this._open=null,this._toast(i(t?"tag_saved":"tag_created",{name:s})),await this._load()}catch(n){this._toast(n?.code==="tag_exists"?i("tag_exists",{name:s}):n?.code==="not_owner"?i("tag_not_owner"):i("failed",{detail:n?.message??String(n)}))}finally{this._busy=!1}}async _delete(e){if(!this.hass)return;let t=x(this.hass);this._busy=!0;try{await this.hass.callWS({type:"cloudless_mixtape/tags/delete",tag_id:e.id}),this._deleting=null,this._open=null,this._list=(this._list??[]).filter(s=>s.id!==e.id),this._toast(t("tag_deleted",{name:e.name}))}catch(s){this._toast(s?.code==="not_owner"?t("tag_not_owner"):t("failed",{detail:s?.message??String(s)}))}finally{this._busy=!1}}_toast(e){this.dispatchEvent(new CustomEvent("mx-toast",{detail:{text:e},bubbles:!0,composed:!0}))}};h([w({attribute:!1})],se.prototype,"hass",2),h([w({attribute:!1})],se.prototype,"tags",2),h([g()],se.prototype,"_list",2),h([g()],se.prototype,"_open",2),h([g()],se.prototype,"_name",2),h([g()],se.prototype,"_color",2),h([g()],se.prototype,"_shared",2),h([g()],se.prototype,"_editable",2),h([g()],se.prototype,"_deleting",2),h([g()],se.prototype,"_busy",2),h([g()],se.prototype,"_songsOf",2),h([g()],se.prototype,"_songs",2),h([g()],se.prototype,"_query",2),h([g()],se.prototype,"_found",2);customElements.get("cloudless-mixtape-tag-picker")||customElements.define("cloudless-mixtape-tag-picker",ue);customElements.get("cloudless-mixtape-tag-manager")||customElements.define("cloudless-mixtape-tag-manager",se);function ir(d,o,e){let t=o*20,s=t-10;return d===t?e?s:null:e&&d===s?null:t}var ze=class extends T{constructor(){super(...arguments);this.mode="heart";this.rating=null;this.favorite=!1;this.halfStars=!1;this.readonly=!1;this.label=""}static{this.styles=E`
    :host {
      display: inline-flex;
      align-items: center;
      gap: var(--mx-rating-gap, 2px);
      color: inherit;
    }
    button {
      all: unset;
      box-sizing: border-box;
      display: grid;
      place-items: center;
      width: var(--mx-rating-hit, 36px);
      height: var(--mx-rating-hit, 36px);
      cursor: pointer;
      border-radius: 50%;
      -webkit-tap-highlight-color: transparent;
      transition:
        transform 0.12s ease,
        color 0.2s,
        opacity 0.2s;
    }
    button:active {
      transform: scale(0.85);
    }
    button:focus-visible {
      outline: 2px solid var(--mx-accent, #fff);
      outline-offset: -2px;
    }
    :host([readonly]) button {
      pointer-events: none;
      width: var(--mx-rating-size, 16px);
      height: var(--mx-rating-size, 16px);
    }
    .ic {
      width: var(--mx-rating-size, 24px);
      height: var(--mx-rating-size, 24px);
      fill: currentColor;
      display: block;
    }
    .on {
      color: var(--mx-accent, #ffd166);
    }
    .off {
      opacity: 0.55;
    }
  `}render(){if(this.mode!=="stars")return r`<button
        class=${this.favorite?"on":"off"}
        aria-label=${this.label}
        aria-pressed=${this.favorite?"true":"false"}
        @click=${this._heart}
      >
        ${u(this.favorite?"heart":"heartOutline")}
      </button>`;if(this.readonly&&this.rating===null)return p;let e=this.rating??-1;return[1,2,3,4,5].map(t=>{let s=e>=t*20,i=!s&&e>=t*20-10;return r`<button class=${s||i?"on":"off"} aria-label="${this.label} ${t}" @click=${a=>this._star(a,t)}>
        ${u(s?"star":i?"starHalf":"starOutline")}
      </button>`})}_heart(e){e.stopPropagation(),this.favorite||this._spring([e.currentTarget],1.4),this._fire({favorite:!this.favorite})}_star(e,t){e.stopPropagation();let s=ir(this.rating,t,this.halfStars);s!==null&&this._spring([...this.renderRoot.querySelectorAll("button")].slice(0,t),1.3),this._fire({rating:s})}_spring(e,t){W(this)&&e.forEach((s,i)=>s.querySelector("svg")?.animate([{transform:"scale(1)"},{transform:`scale(${t})`},{transform:"scale(1)"}],{duration:340,delay:i*35,easing:"cubic-bezier(0.3, 1.5, 0.5, 1)"}))}_fire(e){this.dispatchEvent(new CustomEvent("rate",{detail:e,bubbles:!0,composed:!0}))}};h([w()],ze.prototype,"mode",2),h([w({type:Number})],ze.prototype,"rating",2),h([w({type:Boolean})],ze.prototype,"favorite",2),h([w({type:Boolean,attribute:"half-stars"})],ze.prototype,"halfStars",2),h([w({type:Boolean})],ze.prototype,"readonly",2),h([w()],ze.prototype,"label",2);customElements.get("cloudless-mixtape-rating")||customElements.define("cloudless-mixtape-rating",ze);var nr=["original","remaster","edit","extended","remix","live","acoustic","instrumental","demo","language","other"],ar=["title","artists","album","genres","released","version_kind"],rr=["artists","genres"],or=/^\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$/;function Ys(d){return{title:d.title,artists:d.artists.join("; "),album:d.album,genres:(d.genres??[]).join("; "),released:d.released??"",version_kind:d.version_kind}}function bn(d,o){let e=d.source_values;if(!e||o==="version_kind")return null;let t=e[o];return Array.isArray(t)?t.join("; "):t??""}function Ht(d,o,e){return e||(o&&o!=="original"?d(`kind_${o}`):"")}function tt(d){return!!d.song_id&&(d.versions??1)>1&&(d.media_type===void 0||d.media_type==="track")}function Qs(d){return d.joined&&d.in_library&&!d.blocked&&!!d.uri}function zt(d,o){let e=Ht(d,o.version_kind,o.version_label);return{media_type:"track",uri:o.uri??"",item_id:"",provider:"",title:e&&!o.title.includes(e)?`${o.title} (${e})`:o.title,version:"",artists:o.artists,album:o.album,duration:o.duration,year:null,owner:"",image:o.image,favorite:o.favorite,in_library:o.in_library,song_id:o.song_id,rating:o.rating}}function vs(d,o,e){let t=o.versions??1,s=Ht(d,o.version_kind,o.version_label),i=!!e&&t>1;if(!s&&t<2&&!o.blocked)return p;let n=s||d("kind_original"),a=i?r`<span
        class="ver ver-tap"
        role="button"
        tabindex="0"
        data-noswipe
        title=${d("swap_version")}
        aria-label="${n}, ${d("swap_version")}"
        @click=${l=>{l.stopPropagation(),e()}}
        @keydown=${l=>{l.key!=="Enter"&&l.key!==" "||(l.preventDefault(),l.stopPropagation(),e())}}
        >${n}${u("swap")}</span
      >`:s?r`<span class="ver">${s}</span>`:p;return r`${o.blocked?r`<span class="ver-block" title=${d("dont_play")} aria-label=${d("dont_play")}>${u("block")}</span>`:p}${a}${t>1?r`<span class="ver-n">${d("n_versions",{n:t})}</span>`:p}`}var bs=E`
  .ver-line {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }
  .ver-line .who {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .ver {
    flex: 0 1 auto;
    display: inline-flex;
    align-items: center;
    gap: 3px;
    min-width: 0;
    max-width: 58%;
    height: 18px;
    padding: 0 7px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 650;
    line-height: 18px;
    color: var(--mx-text);
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid var(--mx-line);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .ver.ver-tap {
    cursor: pointer;
    padding-right: 4px;
    border-color: color-mix(in srgb, var(--mx-accent) 45%, transparent);
  }
  .ver.ver-tap:hover,
  .ver.ver-tap:focus-visible {
    background: color-mix(in srgb, var(--mx-accent) 22%, transparent);
    outline: none;
  }
  .ver .ic {
    width: 12px;
    height: 12px;
    flex: none;
    color: var(--mx-accent);
  }
  .ver-n {
    flex: none;
    font-size: 11.5px;
    color: var(--mx-sub);
    white-space: nowrap;
  }
  .ver-block {
    flex: none;
    display: inline-grid;
    place-items: center;
  }
  .ver-block .ic {
    width: 14px;
    height: 14px;
    color: #ff8a80;
  }
  .blocked .art,
  .blocked .q-art,
  .blocked .name,
  .blocked .q-title,
  .blocked .who {
    opacity: 0.5;
  }
`,xn=E`
  :host {
    display: grid;
    gap: 12px;
    color: var(--mx-text);
  }
  p {
    margin: 0;
  }
  .head {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 14px;
    align-items: center;
  }
  .art {
    width: 72px;
    height: 72px;
    border-radius: 12px;
    object-fit: cover;
    background: rgba(255, 255, 255, 0.08);
    display: grid;
    place-items: center;
  }
  .art .ic {
    width: 28px;
    height: 28px;
    opacity: 0.5;
  }
  .text {
    display: grid;
    gap: 2px;
    min-width: 0;
  }
  .text b {
    font-size: 17px;
    font-weight: 650;
  }
  .text .sub,
  .text b {
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .rate {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 4px 12px;
    padding: 8px 12px;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.05);
  }
  .rate cloudless-mixtape-rating {
    --mx-rating-size: 24px;
    --mx-rating-hit: 36px;
    --mx-rating-gap: 0px;
  }
  .rate .hint {
    flex-basis: 100%;
    font-size: 12.5px;
    color: var(--mx-sub);
  }
  .list {
    display: grid;
    gap: 6px;
  }
  .tv {
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid transparent;
    transition:
      background-color 0.2s,
      border-color 0.2s;
  }
  .tv.open {
    background: rgba(255, 255, 255, 0.07);
    border-color: var(--mx-line);
  }
  .tv-head {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: 52px;
    padding: 6px 10px;
    text-align: left;
    border-radius: 12px;
  }
  .tv-text {
    flex: 1;
    min-width: 0;
    display: grid;
  }
  .tv-name,
  .tv-sub {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .tv-name {
    font-size: 14.5px;
    font-weight: 600;
  }
  .tv-sub {
    font-size: 12.5px;
    color: var(--mx-sub);
  }
  .tv.blocked .tv-text {
    opacity: 0.55;
  }
  .badges {
    flex: none;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: var(--mx-sub);
    font-size: 12.5px;
    font-variant-numeric: tabular-nums;
  }
  .badges .ic {
    width: 16px;
    height: 16px;
  }
  .badges .on {
    color: var(--mx-accent);
  }
  .badges .stop {
    color: #ff8a80;
  }
  .badges .dim {
    opacity: 0.6;
  }
  .badge {
    display: inline-flex;
    align-items: center;
    gap: 2px;
  }
  .tv-body {
    display: grid;
    gap: 10px;
    padding: 0 10px 12px;
  }
  .tv-rate {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px 12px;
  }
  .tv-rate cloudless-mixtape-rating {
    --mx-rating-size: 22px;
    --mx-rating-hit: 36px;
    --mx-rating-gap: 0px;
    margin-left: -6px;
  }
  .tv-rate .sub {
    font-size: 12.5px;
  }
  .tv-body .chips {
    gap: 6px;
  }
  .tv-body .pill {
    min-height: 34px;
    padding: 0 12px;
    font-size: 13px;
  }
  h4 {
    margin: 4px 0 0;
    font-size: 12px;
    font-weight: 650;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--mx-sub);
  }
  details {
    border-top: 1px solid var(--mx-line);
    padding-top: 10px;
  }
  details > summary {
    min-height: 32px;
    font-size: 14px;
    font-weight: 600;
  }
  .src {
    display: grid;
    gap: 4px;
    font-size: 12.5px;
  }
  .src b {
    font-size: 13px;
    font-weight: 600;
  }
  .src code {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 11.5px;
    color: var(--mx-sub);
    overflow-wrap: anywhere;
  }
  .src .gone {
    color: #ff8a80;
  }
  /* correcting a version */
  .edit {
    display: grid;
    gap: 10px;
  }
  .ef {
    display: grid;
    gap: 4px;
  }
  .ef label {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: var(--mx-sub);
  }
  .ef input,
  .ef select {
    width: 100%;
  }
  .ef.fixed input,
  .ef.fixed select {
    border-color: color-mix(in srgb, var(--mx-accent) 60%, transparent);
  }
  .mark {
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    padding: 1px 6px;
    border-radius: 999px;
    color: var(--mx-on-accent);
    background: var(--mx-accent);
  }
  .was {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 12px;
    color: var(--mx-sub);
  }
  .was > span {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .was .pill {
    min-height: 28px !important;
    padding: 0 10px !important;
    font-size: 12px !important;
  }
  .ef .bad {
    font-size: 12px;
    color: #ff8a80;
  }
  /* the chooser */
  .cv {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    min-height: 52px;
    padding: 6px 10px;
    border-radius: 12px;
    text-align: left;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid transparent;
  }
  .cv[aria-checked="true"] {
    background: color-mix(in srgb, var(--mx-accent) 14%, transparent);
    border-color: color-mix(in srgb, var(--mx-accent) 50%, transparent);
  }
  .dot {
    flex: none;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    border: 2px solid var(--mx-sub);
    display: grid;
    place-items: center;
  }
  .cv[aria-checked="true"] .dot {
    border-color: var(--mx-accent);
  }
  .cv[aria-checked="true"] .dot::after {
    content: "";
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--mx-accent);
  }
  .always {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: 40px;
    font-size: 14px;
  }
  .always .text span {
    font-size: 12.5px;
    color: var(--mx-sub);
  }
  .go {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
`;function wn(d,o,e){if(d?.rating_mode==="stars"){let t=o.effective_rating;return t==null?p:r`<span class="badge ${o.rating===null?"dim":""}">${u(o.rating===null?"starOutline":"star","on")}${(t/20).toLocaleString(e)}</span>`}return o.favorite?r`<span class="badge">${u("heart","on")}</span>`:p}function $n(d,o,e){let t=o.completed_plays??0;return[o.album,o.duration?J(o.duration):"",t?d(t===1?"former_play":"former_plays",{n:t.toLocaleString(e)}):""].filter(Boolean).join(" \xB7 ")}var ce=class extends T{constructor(){super(...arguments);this.songId=0;this.canPlay=!1;this._info=null;this._failed=!1;this._open=null;this._busy=!1;this._editing=null;this._draft=null;this._resets=[];this._loadedFor=0;this._stopEdit=()=>{this._editing=null,this._draft=null,this._resets=[]}}static{this.styles=[z,I,xn]}willUpdate(e){e.has("songId")&&this.songId&&this.songId!==this._loadedFor&&this.hass&&(this._loadedFor=this.songId,this._open=this.songId,this._info=null,this._editing=null,this._load())}render(){let e=x(this.hass),t=this._info;if(this._failed)return r`<p class="sub">${e("failed",{detail:""})}</p>`;if(!t)return r`<p class="sub">${e("loading")}</p>`;let s=this.hass?.language,i=this.settings,n=i?.rating_mode==="stars",l=(t.versions.find(v=>v.song_id===this.songId)??t.versions[0])?.image??t.versions.find(v=>v.image)?.image??null,c=t.versions.filter(v=>v.joined),_=t.versions.filter(v=>!v.joined),m=i?.favorite_threshold??80;return r`
      <div class="head">
        ${l?r`<img class="art" src=${l} alt="" draggable="false" />`:r`<span class="art">${u("music")}</span>`}
        <div class="text">
          <b>${t.name}</b>
          <span class="sub">${t.artists.join(", ")}</span>
          ${t.own_title?r`<span class="sub">${e("title_own")}</span>`:p}
        </div>
      </div>
      ${i?r`<div class="rate">
            <span>${e("title_rating")}</span>
            <cloudless-mixtape-rating
              .mode=${i.rating_mode}
              .rating=${t.rating}
              .favorite=${t.rating!==null&&t.rating>=m}
              .halfStars=${i.half_stars}
              .label=${e("title_rating")}
              @rate=${v=>{v.stopPropagation();let b=v.detail.rating!==void 0?v.detail.rating:v.detail.favorite?m:null;this._rateTitle(b,n)}}
            ></cloudless-mixtape-rating>
            <span class="hint">${e("title_rating_hint")}</span>
          </div>`:p}
      <h3>${e("versions_heading")}</h3>
      <div class="list">${c.map(v=>this._renderVersion(e,t,v,c.length,s))}</div>
      ${_.length?r`<h4>${e("versions_separate")}</h4>
            <div class="list">${_.map(v=>this._renderVersion(e,t,v,c.length,s))}</div>`:p}
      <details>
        <summary><span>${e("title_details")}</span>${u("chevron")}</summary>
        <div class="body">${t.versions.map(v=>this._renderSources(e,v))}</div>
      </details>
    `}_renderVersion(e,t,s,i,n){let a=this.settings,l=this._open===s.song_id,c=Ht(e,s.version_kind,s.version_label)||e("kind_original"),_=t.preferred_song===s.song_id;return r`<div class="tv ${l?"open":""} ${s.blocked?"blocked":""}">
      <button class="tv-head" aria-expanded=${l?"true":"false"} @click=${()=>this._open=l?null:s.song_id}>
        <span class="tv-text">
          <span class="tv-name">${c}</span>
          <span class="tv-sub">${$n(e,s,n)}</span>
        </span>
        <span class="badges">
          ${s.blocked?r`<span class="badge stop" title=${e("dont_play")}>${u("block")}</span>`:p}
          ${_?r`<span class="badge on" title=${t.always_preferred?e("always_this"):e("preferred")}>${u("pin")}</span>`:p}
          ${s.in_library?r`<span class="badge" title=${e("in_library")} aria-label=${e("in_library")}>${u("check")}</span>`:p}
          ${wn(a,s,n)}
        </span>
      </button>
      <cloudless-mixtape-fold .open=${l} .content=${()=>this._renderVersionBody(e,t,s,i,_)}></cloudless-mixtape-fold>
    </div>`}_renderVersionBody(e,t,s,i,n){let a=this.settings,l=a?.rating_mode==="stars",c=this._busy,m=s.rating_inherited&&t.rating!==null?l?t.rating===20?e("inherits_star"):e("inherits_stars",{n:(t.rating/20).toLocaleString(this.hass?.language)}):t.rating>=(a?.favorite_threshold??80)?e("inherits_heart"):"":"",v=zt(e,s).title;return this._editing===s.song_id&&this._draft?r`<div class="tv-body">${this._renderEdit(e,s,this._draft)}</div>`:r`<div class="tv-body">
      ${a?r`<div class="tv-rate">
            <cloudless-mixtape-rating
              .mode=${a.rating_mode}
              .rating=${s.rating}
              .favorite=${s.favorite}
              .halfStars=${a.half_stars}
              .label=${e(l?"rate":"favorite")}
              @rate=${b=>{b.stopPropagation(),this._rateVersion(s,b.detail)}}
            ></cloudless-mixtape-rating>
            ${m&&!(l?s.rating!==null:s.favorite)?r`<span class="sub">${m}</span>`:p}
          </div>`:p}
      <div class="chips">
        ${this.canPlay&&s.uri?r`<button class="pill primary" ?disabled=${c} @click=${()=>this._play(s)}>${u("play")}<span>${e("play_now")}</span></button>`:p}
        ${s.joined?n?r`<button
                  class="pill ${t.always_preferred?"on":""}"
                  aria-pressed=${t.always_preferred?"true":"false"}
                  ?disabled=${c}
                  @click=${()=>this._change("prefer",s,{always:!t.always_preferred},e(t.always_preferred?"prefer_done":"prefer_always_done",{title:v}))}
                >
                  ${u("pin")}<span>${e("always_this")}</span>
                </button>
                <button class="pill" ?disabled=${c} @click=${()=>this._change("prefer_reset",s,{},e("prefer_reset_done"))}>
                  <span>${e("prefer_reset")}</span>
                </button>`:r`<button class="pill" ?disabled=${c} @click=${()=>this._change("prefer",s,{always:!1},e("prefer_done",{title:v}))}>
                  ${u("pin")}<span>${e("prefer")}</span>
                </button>
                <button class="pill" ?disabled=${c} @click=${()=>this._change("prefer",s,{always:!0},e("prefer_always_done",{title:v}))}>
                  <span>${e("always_this")}</span>
                </button>`:p}
        <button
          class="pill ${s.blocked?"on":""}"
          aria-pressed=${s.blocked?"true":"false"}
          ?disabled=${c}
          @click=${()=>this._change("block",s,{blocked:!s.blocked},e(s.blocked?"unblocked_done":"blocked_done",{title:v}))}
        >
          ${u("block")}<span>${e("dont_play")}</span>
        </button>
        ${s.joined&&i>1?r`<button class="pill" ?disabled=${c} @click=${()=>this._change("split",s,{},e("split_done",{title:v}))}>
              ${u("split")}<span>${e("split")}</span>
            </button>`:p}
        ${t.own_title?r`<button class="pill" ?disabled=${c} @click=${()=>this._change("reset",s,{},e("reset_done",{title:v}))}>
              ${u("undo")}<span>${e("reset_rule")}</span>
            </button>`:p}
        <button class="pill" ?disabled=${c} @click=${()=>this._startEdit(s)}>${u("pencil")}<span>${e("corr_edit")}</span></button>
      </div>
    </div>`}_renderEdit(e,t,s){let i=this._corrections(t,s),n=s.released.trim()!==""&&!or.test(s.released.trim()),a=!s.title.trim()||!s.artists.split(";").some(m=>m.trim()),l=(m,v)=>{this._draft={...s,[m]:v},this._resets=this._resets.filter(b=>b!==m)},c=(m,v,b,f=p)=>{let $=m in(t.corrections??{})&&!this._resets.includes(m),k=$?bn(t,m):null;return r`<div class="ef ${$?"fixed":""}">
        <label for="ef-${m}">${e(v)}${$?r`<span class="mark">${e("corr_marked")}</span>`:p}</label>
        ${b} ${f}
        ${$?r`<div class="was">
              <span>${k!==null?e("corr_source",{value:k||e("corr_source_empty")}):e("corr_source_kind")}</span>
              <button class="pill quiet" ?disabled=${this._busy} @click=${()=>this._resetField(t,m)}>${u("undo")}<span>${e("corr_reset")}</span></button>
            </div>`:p}
      </div>`},_=(m,v="")=>r`<input
        id="ef-${m}"
        type="text"
        autocomplete="off"
        placeholder=${v}
        .value=${s[m]}
        @input=${b=>l(m,b.target.value)}
      />`;return r`<div class="edit">
      <p class="sub">${e("corr_hint")}</p>
      ${c("title","corr_title",_("title"))} ${c("artists","corr_artists",_("artists"),r`<span class="sub">${e("corr_list_hint")}</span>`)}
      ${c("album","corr_album",_("album"))} ${c("genres","corr_genres",_("genres"),r`<span class="sub">${e("corr_list_hint")}</span>`)}
      ${c("released","corr_released",_("released",e("corr_released_placeholder")),n?r`<span class="bad">${e("corr_released_bad")}</span>`:p)}
      ${c("version_kind","corr_kind",r`<select id="ef-version_kind" @change=${m=>l("version_kind",m.target.value)}>
          ${nr.map(m=>r`<option value=${m} ?selected=${s.version_kind===m}>${e(`kind_${m}`)}</option>`)}
        </select>`)}
      <div class="chips">
        <button class="pill primary" ?disabled=${this._busy||n||a||!i.length} @click=${()=>void this._saveEdit(t)}>
          ${u("check")}<span>${e("save")}</span>
        </button>
        <button class="pill quiet" ?disabled=${this._busy} @click=${this._stopEdit}>${e("cancel")}</button>
      </div>
    </div>`}_renderSources(e,t){let s=Ht(e,t.version_kind,t.version_label)||e("kind_original"),i=(t.sources??[]).filter(a=>"uri"in a),n=(t.sources??[]).filter(a=>"kind"in a);return r`<div class="src">
      <b>${s}${t.album?` \xB7 ${t.album}`:""}</b>
      ${i.map(a=>r`<span>
          <code>${a.uri}</code>${a.accounts.length?r` <span class="sub">${a.accounts.join(", ")}</span>`:p}
          ${a.present?p:r` <span class="gone">${e("source_gone")}</span>`}
        </span>`)}
      ${n.map(a=>r`<span><span class="sub">${a.kind.toUpperCase()}</span> <code>${a.value}</code></span>`)}
    </div>`}async _load(){if(!this.hass||!this.songId)return null;let e=this.songId;try{let t=await this.hass.callWS({type:"cloudless_mixtape/title",song_id:e});return e!==this.songId?null:(this._info=t,this._failed=!1,t)}catch(t){return e===this.songId&&!this._info&&(this._failed=!0),this._fail(t),null}}_startEdit(e){this._editing=e.song_id,this._draft=Ys(e),this._resets=[]}_resetField(e,t){if(!this._draft)return;let s=e.source_values,i=t==="version_kind"||!s?this._draft[t]:bn(e,t)??"";this._draft={...this._draft,[t]:i},this._resets.includes(t)||(this._resets=[...this._resets,t])}_corrections(e,t){let s=Ys(e),i=[];for(let n of ar){if(this._resets.includes(n)){i.push({field:n,value:null});continue}let a=t[n].trim();if(rr.includes(n)){let l=a.split(";").map(c=>c.trim()).filter(Boolean);l.join("; ")!==s[n]&&i.push({field:n,value:l})}else a!==s[n].trim()&&(n==="released"&&!a?n in(e.corrections??{})&&i.push({field:n,value:null}):i.push({field:n,value:a}))}return i}async _saveEdit(e){if(!this.hass||!this._draft||this._busy)return;let t=x(this.hass),s=this._corrections(e,this._draft);if(!s.length)return this._stopEdit();let i=this._info;this._busy=!0;let n=0;try{for(let a of s)await this.hass.callWS({type:"cloudless_mixtape/correct",song_ids:[e.song_id],field:a.field,value:a.value}),n+=1}catch(a){this._fail(a)}if(n)if(await this._refresh(i,a=>{let l=a.versions.find(c=>c.song_id===e.song_id);return l?{song_id:l.song_id,change:{title:l.title,artists:l.artists,album:l.album,version_kind:l.version_kind}}:void 0}),n===s.length)this._stopEdit(),this._toast(t("corr_saved"));else{let a=this._info?.versions.find(l=>l.song_id===e.song_id);a&&(this._draft=Ys(a),this._resets=[])}this._busy=!1}_play(e){this.dispatchEvent(new CustomEvent("mx-title-play",{detail:{item:zt(x(this.hass),e)},bubbles:!0,composed:!0}))}async _change(e,t,s,i,n=!1){if(!this.hass||this._busy)return!1;let a=this._info;this._busy=!0;try{await this.hass.callWS({type:"cloudless_mixtape/title/change",action:e,song_id:t.song_id,...s})}catch(l){return this._busy=!1,this._fail(l),!1}return await this._refresh(a),this._busy=!1,n||this._toast(i),!0}async _rateTitle(e,t){let s=this._info,i=s?.versions.find(c=>c.song_id===this.songId)??s?.versions[0];if(!s||!i)return;let n=x(this.hass),a=s.rating,l=t?e===null?n("title_rating_cleared"):e===20?n("title_rated_star"):n("title_rated",{n:(e/20).toLocaleString(this.hass?.language)}):n(e!==null?"title_favorite_on":"title_favorite_off");if(this._info={...s,rating:e},!await this._change("rate",i,{rating:e},"",!0)){this._info=s;return}this._toast(l,()=>void this._change("rate",i,{rating:a},"",!0))}async _rateVersion(e,t){if(!this.hass)return;let s=x(this.hass),i=t.rating!==void 0,n=this._info,a=i?{type:"cloudless_mixtape/rate",song_id:e.song_id,rating:t.rating}:{type:"cloudless_mixtape/favorite",song_id:e.song_id,favorite:t.favorite};n&&(this._info={...n,versions:n.versions.map(_=>_.song_id===e.song_id?i?{..._,rating:t.rating}:{..._,favorite:!!t.favorite}:_)});try{await this.hass.callWS(a)}catch(_){return this._info=n,this._fail(_)}await this._refresh(n);let l;i?t.rating===null?l=s("rated_none"):t.rating===20?l=s("rated_star"):l=s("rated_stars",{n:(t.rating/20).toLocaleString(this.hass.language)}):l=s(t.favorite?"favorite_on":"favorite_off");let c=async()=>{try{await this.hass.callWS(i?{type:"cloudless_mixtape/rate",song_id:e.song_id,rating:e.rating}:{type:"cloudless_mixtape/favorite",song_id:e.song_id,favorite:e.favorite}),await this._refresh(this._info)}catch(_){this._fail(_)}};this._toast(l,()=>void c())}async _refresh(e,t){let s=await this._load();if(!s||!this.hass)return;let i=yn(s),n=t?.(s);if(n)for(let l of i)l.song_id===n.song_id&&(l.change={...l.change,...n.change});let a=(e?.versions??[]).filter(l=>!s.versions.some(c=>c.song_id===l.song_id));if(a.length)try{let l=await this.hass.callWS({type:"cloudless_mixtape/title",song_id:a[0].song_id});i.push(...yn(l))}catch{}this.dispatchEvent(new CustomEvent("mx-title-changed",{detail:{patches:i},bubbles:!0,composed:!0}))}_fail(e){this._toast(x(this.hass)("failed",{detail:e?.message??String(e)}))}_toast(e,t){e&&this.dispatchEvent(new CustomEvent("mx-toast",{detail:{text:e,undo:t},bubbles:!0,composed:!0}))}};h([w({attribute:!1})],ce.prototype,"hass",2),h([w({attribute:!1})],ce.prototype,"settings",2),h([w({type:Number})],ce.prototype,"songId",2),h([w({type:Boolean})],ce.prototype,"canPlay",2),h([g()],ce.prototype,"_info",2),h([g()],ce.prototype,"_failed",2),h([g()],ce.prototype,"_open",2),h([g()],ce.prototype,"_busy",2),h([g()],ce.prototype,"_editing",2),h([g()],ce.prototype,"_draft",2),h([g()],ce.prototype,"_resets",2);function yn(d){let o=Math.max(1,d.versions.filter(e=>e.joined&&e.in_library).length);return d.versions.map(e=>({song_id:e.song_id,change:e.joined?{blocked:e.blocked,rating:e.rating,favorite:e.favorite,title_rating:d.rating,title_id:d.title_id,versions:o}:{blocked:e.blocked,rating:e.rating,favorite:e.favorite}}))}var Te=class extends T{constructor(){super(...arguments);this.info=null;this.mode="play";this.current=0;this._picked=null;this._always=!1}static{this.styles=[z,xn]}willUpdate(e){if(e.has("info")&&this.info){let t=this._choices(),s=t.find(a=>a.song_id===this.info.preferred_song),i=t.find(a=>a.song_id===this.current),n=this.mode==="swap"?t.find(a=>a.song_id!==this.current):void 0;this._picked=(this.mode==="swap"?n??i:s??i??t[0])?.song_id??null,this._always=!1}}_choices(){return(this.info?.versions??[]).filter(e=>Qs(e)||e.song_id===this.current&&e.joined&&!!e.uri)}render(){let e=x(this.hass),t=this.info;if(!t)return r`<p class="sub">${e("loading")}</p>`;let s=this._choices();if(!s.length)return r`<p class="sub">${e("versions_none_playable")}</p>`;let i=this.hass?.language,n=s.find(a=>a.song_id===this._picked)??null;return r`
      <div class="list" role="radiogroup" aria-label=${e("choose_version")}>
        ${s.map(a=>{let l=a.song_id===this._picked,c=Ht(e,a.version_kind,a.version_label)||e("kind_original");return r`<button class="cv" role="radio" aria-checked=${l?"true":"false"} @click=${()=>this._picked=a.song_id}>
            <span class="dot" aria-hidden="true"></span>
            <span class="tv-text">
              <span class="tv-name">${c}</span>
              <span class="tv-sub">${$n(e,a,i)}</span>
            </span>
            <span class="badges">
              ${t.preferred_song===a.song_id?r`<span class="badge on" title=${e("preferred")}>${u("pin")}</span>`:p}
              ${wn(this.settings,a,i)}
            </span>
          </button>`})}
      </div>
      <div class="always">
        <span class="text"><b>${e("always_this")}</b><span>${e("always_this_hint")}</span></span>
        <button
          class="switch ${this._always?"on":""}"
          role="switch"
          aria-checked=${this._always?"true":"false"}
          aria-label=${e("always_this")}
          @click=${()=>this._always=!this._always}
        ></button>
      </div>
      <div class="go">
        ${this.mode==="play"?r`<button class="pill primary" ?disabled=${!n} @click=${()=>this._go(n,"play")}>${u("play")}<span>${e("version_play")}</span></button>`:this.mode==="queue"?r`<button class="pill primary" ?disabled=${!n} @click=${()=>this._go(n,"next")}>${u("playNext")}<span>${e("play_next")}</span></button>
                <button class="pill" ?disabled=${!n} @click=${()=>this._go(n,"end")}>${u("addEnd")}<span>${e("add_end")}</span></button>`:r`<button class="pill primary" ?disabled=${!n||n.song_id===this.current&&!this._always} @click=${()=>this._go(n,"swap")}>
                ${u("swap")}<span>${e("version_swap")}</span>
              </button>`}
      </div>
    `}_go(e,t){this.dispatchEvent(new CustomEvent("mx-version-chosen",{detail:{version:e,mode:t,always:this._always},bubbles:!0,composed:!0}))}};h([w({attribute:!1})],Te.prototype,"hass",2),h([w({attribute:!1})],Te.prototype,"settings",2),h([w({attribute:!1})],Te.prototype,"info",2),h([w()],Te.prototype,"mode",2),h([w({type:Number})],Te.prototype,"current",2),h([g()],Te.prototype,"_picked",2),h([g()],Te.prototype,"_always",2);customElements.get("cloudless-mixtape-title-info")||customElements.define("cloudless-mixtape-title-info",ce);customElements.get("cloudless-mixtape-version-chooser")||customElements.define("cloudless-mixtape-version-chooser",Te);var qt=null,It=null;function Vt(d,o=!1){return!o&&qt&&Date.now()-qt.at<3e5?Promise.resolve(qt.items):It||(It=d.callWS({type:"cloudless_mixtape/library/recent",limit:12}).then(e=>(qt={at:Date.now(),items:e},e)).catch(()=>qt?.items??[]).finally(()=>{It=null}),It)}var ut=56,kn=16;function ys(d,o,e,t){let s=d.rows(),i=s.indexOf(o);if(i<0)return;let n=d.scroller(),a=s.map(q=>q.getBoundingClientRect()),l=n?.scrollTop??0,c=a[i],_=a.length>1?Math.max(0,a[1].top-a[0].bottom|0):4,m=c.height+_,v=W(o)>0,b=t,f=i,$=0,k=!1;Gs(!0),o.classList.add("dragging-row");for(let q of s)q!==o&&q.classList.add("shifting");o.animate?.([{transform:"scale(1)"},{transform:"scale(1.03)"}],{duration:160*(v?1:0),easing:"ease-out"});let C=()=>{let q=(n?.scrollTop??0)-l,O=b-t+q;o.style.transform=`translateY(${O}px) scale(1.03)`;let Q=c.top+c.height/2+O,j=i;for(let F=i-1;F>=0;F-=1)Q<a[F].top+a[F].height/2&&(j=F);for(let F=i+1;F<a.length;F+=1)Q>a[F].top+a[F].height/2&&(j=F);j!==f&&(f=j,navigator.vibrate?.(5),d.hover?.(o,i,f),s.forEach((F,$e)=>{if(F===o)return;let Be=0;f>i&&$e>i&&$e<=f&&(Be=-m),f<i&&$e<i&&$e>=f&&(Be=m),F.style.transform=Be?`translateY(${Be}px)`:""}))},A=()=>{if($=0,k||!n)return;let q=n.getBoundingClientRect(),O=0;if(b<q.top+ut?O=-kn*Math.min(1,(q.top+ut-b)/ut):b>q.bottom-ut&&(O=kn*Math.min(1,(b-(q.bottom-ut))/ut)),O){let Q=n.scrollTop;n.scrollTop+=O,n.scrollTop!==Q&&C(),$=requestAnimationFrame(A)}},M=q=>{q.pointerId===e&&(q.preventDefault(),b=q.clientY,C(),$||($=requestAnimationFrame(A)))},L=q=>{if(q.pointerId!==e||k)return;k=!0,window.removeEventListener("pointermove",M,!0),window.removeEventListener("pointerup",L,!0),window.removeEventListener("pointercancel",L,!0),$&&cancelAnimationFrame($);let O=j=>{j.stopPropagation(),j.preventDefault()};window.addEventListener("click",O,{capture:!0,once:!0}),window.setTimeout(()=>window.removeEventListener("click",O,!0),400),Gs(!1),d.end?.();let Q=()=>{for(let j of s)j.classList.remove("shifting","dragging-row"),j.style.transform=""};if(q.type==="pointercancel"||f===i){o.classList.remove("dragging-row"),o.classList.add("shifting"),o.style.transform="",window.setTimeout(Q,260),d.cancel?.();return}d.drop(o,i,f),Q()};window.addEventListener("pointermove",M,{capture:!0,passive:!1}),window.addEventListener("pointerup",L,!0),window.addEventListener("pointercancel",L,!0),C()}var Sn=["recent","playlist","tag","album","artist","track"],Dt=["track","album","artist","playlist"],xs=60,lr=350,Js="cloudless_mixtape_library_category",Hn="cloudless_mixtape_library_sort",zn=["name","added","released","rating"],Tn={sort:"name",reverse:!1},ei=new Set(["track","album","artist","tag-songs"]);function dr(){try{let d=JSON.parse(fe(Hn)??"{}"),o={};for(let[e,t]of Object.entries(d??{}))ei.has(e)&&zn.includes(t?.sort)&&(o[e]={sort:t.sort,reverse:!!t.reverse});return o}catch{return{}}}function En(d,o){if(o.sort==="name")return o.reverse?[...d].reverse():d;let e=i=>o.sort==="added"?i.added??null:o.sort==="rating"?i.rating??null:i.released??(i.year?String(i.year):null),t=d.filter(i=>e(i)!==null),s=d.filter(i=>e(i)===null);return t.sort((i,n)=>{let[a,l]=[e(i),e(n)],c=a<l?1:a>l?-1:0;return o.reverse?-c:c}),[...t,...s]}var pr=520,An=500,Ln=5e3,cr={apple_music:"Apple Music",spotify:"Spotify",tidal:"Tidal",deezer:"Deezer",qobuz:"Qobuz",ytmusic:"YouTube Music",soundcloud:"SoundCloud",plex:"Plex",jellyfin:"Jellyfin",subsonic:"Subsonic",opensubsonic:"Subsonic",tunein:"TuneIn"},V=class extends T{constructor(){super(...arguments);this.snapshot=null;this.playing=!1;this._category=Sn.includes(fe(Js))?fe(Js):"recent";this._favorites=!1;this._sorts=dr();this._query="";this._items=null;this._more=!1;this._loading=!1;this._found=null;this._elsewhere=null;this._stack=[];this._open=null;this._confirm=null;this._confirmShuffle=!1;this._confirmRun=null;this._discover=null;this._discoverLoading=!1;this._follow=null;this._removing=null;this._ghosts=new Map;this._ghostTimers=new Map;this._wide=!1;this._prefs=K();this._selecting=!1;this._picked=new Map;this._expanded=new Set;this._renaming=null;this._deleting=!1;this._plBusy=!1;this._focusRename=!1;this._listKey="";this._modeStamp=null;this._navDir=0;this._scrolls=[];this._scrollTo=null;this._swipeCache=new Map;this._lastConfirm=null;this._lastRemoving=null;this._flipBefore=null;this._freshSeen=null}static{this.styles=[z,I,He,bs,E`
      :host {
        display: block;
        color: var(--mx-text);
        /* Coming back to the tab slides it in like any other */
        animation: mx-pane-in calc(var(--mx-t) * 0.28s) var(--mx-ease) both;
      }
      :host([hidden]) {
        display: none;
      }
      .bar {
        display: grid;
        gap: 10px;
        margin-bottom: 12px;
      }
      .search {
        position: relative;
        display: flex;
      }
      .search .ic {
        position: absolute;
        left: 12px;
        top: 50%;
        width: 20px;
        height: 20px;
        transform: translateY(-50%);
        color: var(--mx-sub);
        pointer-events: none;
      }
      .search input {
        width: 100%;
        height: 42px;
        padding: 0 40px;
        border-radius: 999px;
        font-size: 15px;
      }
      .search button {
        position: absolute;
        right: 4px;
        top: 4px;
        width: 34px;
        height: 34px;
        display: grid;
        place-items: center;
        border-radius: 50%;
      }
      .search button .ic {
        position: static;
        transform: none;
      }
      .chips {
        flex-wrap: nowrap;
        overflow-x: auto;
        scrollbar-width: none;
        margin: 0 -18px;
        padding: 0 18px;
      }
      .chips .pill {
        flex: none;
      }
      .sortbar {
        display: flex;
        gap: 8px;
        margin-top: 10px;
      }
      .sort-pick {
        position: relative;
        padding-right: 10px;
      }
      .sort-pick select {
        appearance: none;
        background: none;
        border: 0;
        color: inherit;
        font: inherit;
        padding: 0 4px;
        cursor: pointer;
      }
      .sort-pick select option {
        color: #111;
      }
      .list {
        display: grid;
        gap: 2px;
        margin: 0 -8px;
      }
      .list h3 {
        padding: 14px 8px 6px;
      }
      .list h3:first-child {
        padding-top: 2px;
      }
      .row {
        display: block;
        min-height: 0;
        border-radius: 12px;
        -webkit-user-select: none;
        user-select: none;
      }
      cloudless-mixtape-swipe[removed] .name,
      cloudless-mixtape-swipe[removed] .by {
        text-decoration: line-through;
        text-decoration-color: rgba(255, 255, 255, 0.5);
      }
      .row.open {
        --mx-swipe-bg: rgba(255, 255, 255, 0.08);
      }
      .line {
        display: flex;
        align-items: center;
      }
      .main {
        flex: 1;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
        padding: 6px 8px;
        text-align: left;
        border-radius: 12px;
        touch-action: pan-y;
      }
      .inline {
        flex: none;
        display: flex;
        align-items: center;
        gap: 0;
        padding-right: 4px;
      }
      .inline .icon-btn {
        width: 36px;
        height: 36px;
        color: var(--mx-sub);
        transition:
          color 0.15s,
          background-color 0.15s;
      }
      .inline .icon-btn:hover,
      .inline .icon-btn:focus-visible {
        color: var(--mx-text);
        background: rgba(255, 255, 255, 0.08);
      }
      .inline .icon-btn .ic {
        width: 20px;
        height: 20px;
      }
      .icon-btn.rated {
        color: var(--mx-accent);
      }
      .art {
        flex: none;
        width: 46px;
        height: 46px;
        border-radius: 8px;
        object-fit: cover;
        background: rgba(255, 255, 255, 0.08);
        display: grid;
        place-items: center;
      }
      .art.round {
        border-radius: 50%;
      }
      .art .ic {
        width: 20px;
        height: 20px;
        opacity: 0.5;
      }
      .text {
        flex: 1;
        min-width: 0;
        display: grid;
      }
      .name,
      .by {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .name {
        font-size: 14.5px;
        font-weight: 550;
      }
      .by {
        font-size: 13px;
        color: var(--mx-sub);
      }
      .mark {
        flex: none;
        display: inline-flex;
        align-items: center;
        gap: 3px;
        font-size: 12.5px;
        font-variant-numeric: tabular-nums;
        color: var(--mx-sub);
      }
      .mark .ic {
        width: 14px;
        height: 14px;
        color: var(--mx-accent);
      }
      .mark.lib .ic {
        color: var(--mx-sub);
      }
      .time {
        flex: none;
        min-width: 32px;
        text-align: right;
        font-size: 12.5px;
        font-variant-numeric: tabular-nums;
        color: var(--mx-sub);
      }
      .actions {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 0 6px 6px 8px;
      }
      .rate-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        min-height: 36px;
        padding: 0 12px 0 8px;
        border-radius: 999px;
        font-size: 13.5px;
        font-weight: 600;
        color: var(--mx-sub);
        background: rgba(255, 255, 255, 0.06);
      }
      .rate-btn .ic {
        width: 20px;
        height: 20px;
      }
      .rate-btn.rated {
        color: var(--mx-text);
      }
      .rate-btn.rated .ic {
        color: var(--mx-accent);
      }
      .buttons {
        display: flex;
        gap: 2px;
      }
      .icon-btn {
        width: 40px;
        height: 40px;
        display: grid;
        place-items: center;
        border-radius: 50%;
      }
      .icon-btn .ic {
        width: 22px;
        height: 22px;
      }
      .head {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        gap: 14px;
        align-items: center;
        margin: 4px 0 12px;
      }
      .head .art {
        width: 84px;
        height: 84px;
        border-radius: 12px;
      }
      .head .art.round {
        border-radius: 50%;
      }
      .head .name {
        font-size: 18px;
        font-weight: 650;
        white-space: normal;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
      }
      .back {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        min-height: 36px;
        margin-left: -8px;
        padding-right: 10px;
        font-size: 14px;
        font-weight: 600;
        color: var(--mx-sub);
      }
      .head-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 8px;
      }
      .more {
        justify-self: center;
        margin-top: 10px;
      }
      .confirm-fold {
        position: sticky;
        bottom: 0;
        z-index: 2;
      }
      .confirm {
        display: grid;
        gap: 8px;
        margin: 12px -6px 0;
        padding: 12px 14px;
        border-radius: 14px;
        background: rgba(34, 34, 42, 0.98);
        border: 1px solid var(--mx-line);
        box-shadow: 0 8px 28px rgba(0, 0, 0, 0.45);
        font-size: 14px;
      }
      .confirm .buttons {
        flex-wrap: wrap;
        gap: 8px;
      }
      .list h3.section {
        padding-top: 18px;
        font-size: 16px;
        font-weight: 700;
        letter-spacing: 0;
        text-transform: none;
        color: var(--mx-text);
      }
      .list h3.section:first-child {
        padding-top: 2px;
      }
      .discover {
        display: grid;
        gap: 18px;
      }
      .discover-tools {
        display: flex;
        justify-content: flex-end;
        margin: -4px 0 -10px;
      }
      .shelf {
        display: grid;
        gap: 8px;
        min-width: 0;
      }
      .shelf-head {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 10px;
      }
      .shelf-text {
        display: grid;
        min-width: 0;
      }
      .shelf-text b {
        font-size: 16px;
        font-weight: 700;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .shelf-text .sub {
        font-size: 12px;
      }
      .shelf-scroll {
        display: flex;
        gap: 12px;
        overflow-x: auto;
        scrollbar-width: none;
        scroll-snap-type: x proximity;
        margin: 0 -18px;
        padding: 2px 18px 4px;
      }
      .shelf-scroll::-webkit-scrollbar {
        display: none;
      }
      .card {
        flex: none;
        display: grid;
        gap: 4px;
        width: 132px;
        text-align: left;
        scroll-snap-align: start;
        border-radius: 12px;
        transition: transform calc(var(--mx-t) * 0.15s) var(--mx-ease);
      }
      .card:active {
        transform: scale(0.97);
      }
      .card-art {
        display: grid;
        place-items: center;
        width: 132px;
        height: 132px;
        border-radius: 12px;
        object-fit: cover;
        background: rgba(255, 255, 255, 0.06);
        color: var(--mx-sub);
      }
      .card-art.round {
        border-radius: 50%;
      }
      .card-art .ic {
        width: 40px;
        height: 40px;
      }
      .card-title {
        font-size: 13.5px;
        font-weight: 600;
        overflow: hidden;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
      }
      .card-sub {
        font-size: 12px;
        color: var(--mx-sub);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .bone {
        display: block;
        border-radius: 8px;
        background: rgba(255, 255, 255, 0.07);
        animation: mx-bone 1.2s ease-in-out infinite alternate;
      }
      .shelf-text b.bone {
        width: 160px;
        height: 16px;
      }
      .card b.bone {
        width: 90px;
        height: 12px;
      }
      @keyframes mx-bone {
        from {
          opacity: 0.5;
        }
        to {
          opacity: 1;
        }
      }
      .list h4 {
        margin: 0;
        padding: 10px 8px 4px;
        font-size: 12px;
        font-weight: 650;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--mx-sub);
      }
      p {
        margin: 0;
      }
      .art.tagged {
        background: color-mix(in srgb, var(--tag) 30%, transparent);
        color: var(--tag);
      }
      .art.tagged .ic {
        opacity: 1;
      }
      .list-tools {
        display: flex;
        justify-content: flex-end;
        margin: -4px 0 4px;
      }
      .pick {
        flex: none;
        width: 24px;
        height: 24px;
        display: grid;
        place-items: center;
        border-radius: 50%;
        border: 2px solid var(--mx-sub);
        transition:
          background-color 0.15s,
          border-color 0.15s,
          transform 0.15s;
      }
      .pick .ic {
        width: 16px;
        height: 16px;
        opacity: 0;
        transform: scale(0.4);
        transition:
          opacity 0.15s,
          transform 0.2s var(--mx-ease);
      }
      .row.picked {
        --mx-swipe-bg: color-mix(in srgb, var(--mx-accent) 16%, transparent);
      }
      .row.picked .pick {
        background: var(--mx-accent);
        border-color: var(--mx-accent);
        color: var(--mx-on-accent);
      }
      .row.picked .pick .ic {
        opacity: 1;
        transform: none;
      }
      .row.unpickable {
        opacity: 0.4;
      }
      .select-bar {
        display: grid;
        gap: 8px;
        margin: 12px -6px 0;
        padding: 10px 12px;
        border-radius: 14px;
        background: rgba(34, 34, 42, 0.98);
        border: 1px solid var(--mx-line);
        box-shadow: 0 8px 28px rgba(0, 0, 0, 0.45);
        font-size: 14px;
      }
      .select-bar .sel-count {
        font-weight: 650;
      }
      .select-bar .chips {
        flex-wrap: wrap;
        overflow: visible;
        margin: 0;
        padding: 0;
      }
      .row.sub-version {
        margin-left: 30px;
      }
      .row.sub-version .art {
        width: 38px;
        height: 38px;
      }
      .fold-btn {
        flex: none;
        width: 36px;
        height: 36px;
        display: grid;
        place-items: center;
        border-radius: 50%;
        color: var(--mx-sub);
      }
      .fold-btn .ic {
        width: 20px;
        height: 20px;
        transition: transform calc(var(--mx-t) * 0.2s) var(--mx-ease);
      }
      .fold-btn.open .ic {
        transform: rotate(180deg);
      }
      .fold-btn:hover,
      .fold-btn:focus-visible {
        color: var(--mx-text);
        background: rgba(255, 255, 255, 0.08);
      }
      .grip {
        flex: none;
        display: grid;
        place-items: center;
        width: 30px;
        height: 44px;
        margin-right: -6px;
        color: var(--mx-sub);
        opacity: 0.55;
        cursor: grab;
        touch-action: none;
        transition: opacity 0.15s;
      }
      .grip:hover {
        opacity: 1;
      }
      .grip .ic {
        width: 20px;
        height: 20px;
        fill: currentColor;
      }
      .row.shifting {
        transition: transform calc(var(--mx-t) * 0.22s) cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      .row.dragging-row {
        position: relative;
        z-index: 5;
        cursor: grabbing;
        --mx-swipe-bg: color-mix(in srgb, var(--mx-accent) 14%, #26262e);
        box-shadow:
          0 14px 30px rgba(0, 0, 0, 0.5),
          0 0 0 1px color-mix(in srgb, var(--mx-accent) 40%, transparent);
      }
      .row.unavailable .art,
      .row.unavailable .text,
      .row.unavailable .time {
        opacity: 0.45;
      }
      .na {
        font-style: italic;
      }
      .own-tools {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin: -2px 0 10px;
      }
      .rename {
        display: grid;
        gap: 8px;
        min-width: 0;
      }
      .rename input {
        width: 100%;
        height: 40px;
        padding: 0 12px;
        border-radius: 10px;
        font-size: 15px;
      }
      .rename .chips {
        gap: 6px;
      }
      .ask {
        display: grid;
        gap: 8px;
        margin-bottom: 10px;
        padding: 12px 14px;
        border-radius: 14px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid var(--mx-line);
        font-size: 14px;
      }
      .ask .chips {
        gap: 8px;
      }
      .elsewhere .main {
        cursor: default;
      }
      a.yt {
        flex: none;
        margin-right: 4px;
        color: var(--mx-sub);
        text-decoration: none;
      }
      a.yt:hover,
      a.yt:focus-visible {
        color: var(--mx-text);
      }
      a.pill.yt {
        min-height: 32px;
        padding: 0 12px;
        font-size: 12.5px;
      }
      .list .source {
        padding: 8px 8px 0;
        font-size: 12px;
      }
    `]}connectedCallback(){super.connectedCallback(),this._observer=new ResizeObserver(e=>{let t=e[0].contentRect.width>=pr;t!==this._wide&&(this._wide=t,this._open=null)}),this._observer.observe(this),this._stopPrefs=Oe(()=>this._prefs=K())}disconnectedCallback(){super.disconnectedCallback(),window.clearTimeout(this._searchTimer),this._observer?.disconnect(),this._stopPrefs?.()}willUpdate(e){(e.has("_items")||e.has("_found")||e.has("_stack"))&&(this._flipBefore=this._flipBefore??Xe(this.renderRoot)),this._confirm&&(this._lastConfirm=this._confirm),this._removing&&(this._lastRemoving=this._removing.item)}updated(e){this._flipBefore&&((!e.has("_stack")||e.get("_stack")?.length===this._stack.length)&&ps(this.renderRoot,this._flipBefore,this),this._flipBefore=null);let t=this.snapshot,s=t?`${t.profile?.id??""}|${t.settings?.library_mode??""}`:null;if(s!==null&&s!==this._modeStamp&&(this._modeStamp!==null&&(this._listKey=""),this._modeStamp=s),this.hass&&!this._stack.length&&this._load(),this._takeFresh(),this._focusRename){this._focusRename=!1;let i=this.renderRoot.querySelector(".rename input");i?.focus(),i?.select()}if(this._scrollTo!==null&&e.has("_stack")){let i=this.parentElement;i&&(i.scrollTop=this._scrollTo),this._scrollTo=null}}_takeFresh(){let e=this.hass?.mixtape_app?.fresh??0;this._freshSeen===null&&(this._freshSeen=e),e!==this._freshSeen&&(this._freshSeen=e,this._refreshView())}async _refreshView(){if(!this.hass)return;if(this._stack.length)return this._reloadDetail();let e=this._listKey;try{if(this._searching){let t=await this.hass.callWS({type:"cloudless_mixtape/library/search",query:this._query.trim(),limit:8});e===this._listKey&&(this._found=t)}else if(this._category==="recent"){let t=await Vt(this.hass,!0);e===this._listKey&&(this._items=t)}else if(this._items){let t=Math.max(1,Math.ceil(this._items.length/xs)),s=await Promise.all(Array.from({length:t},(i,n)=>this.hass.callWS({type:"cloudless_mixtape/library/list",media_type:this._category,favorite:this._category!=="tag"&&this._favorites,...this._sortArgs(),limit:xs,offset:n*xs})));if(e!==this._listKey)return;this._items=s.flatMap(i=>i.items),this._more=s[s.length-1]?.more??!1}}catch{}}_sortOf(e){return ei.has(e)?this._sorts[e]??Tn:Tn}_sortArgs(){let e=this._sortOf(this._category);return e.sort==="name"&&!e.reverse?{}:e}_setSort(e,t){this._sorts={...this._sorts,[e]:t},Ve(Hn,JSON.stringify(this._sorts)),this._endSelect(),this.hass&&!this._stack.length&&this._load()}_renderSort(e,t){if(!ei.has(t))return p;let s=this._sortOf(t),i=s.sort==="name"?!s.reverse:s.reverse;return r`<div class="sortbar">
      <label class="pill quiet sort-pick">
        ${u("sort")}
        <select aria-label=${e("sort_by")} @change=${n=>this._setSort(t,{sort:n.target.value,reverse:!1})}>
          ${zn.map(n=>r`<option value=${n} ?selected=${s.sort===n}>${e(`sort_${n}`)}</option>`)}
        </select>
      </label>
      <button
        class="pill quiet"
        aria-label=${e("sort_reverse")}
        title=${e("sort_reverse")}
        aria-pressed=${s.reverse?"true":"false"}
        @click=${()=>this._setSort(t,{...s,reverse:!s.reverse})}
      >
        ${u(i?"arrowUp":"arrowDown")}
      </button>
    </div>`}get _searching(){return this._query.trim().length>=2}_load(){let e=this._query.trim(),t=this._sortOf(this._category),s=this._searching?`search|${e}`:`${this._category}|${this._favorites}|${t.sort}|${t.reverse}`;if(s!==this._listKey){if(this._listKey=s,window.clearTimeout(this._searchTimer),this._elsewhere=null,this._searching){this._loading=!0,this._searchTimer=window.setTimeout(async()=>{try{let i=await this.hass.callWS({type:"cloudless_mixtape/library/search",query:e,limit:8});s===this._listKey&&(this._found=i,e.length>=3&&this._searchElsewhere(s,e))}catch(i){s===this._listKey&&(this._found={track:[],album:[],artist:[],playlist:[]}),this._fail(i)}finally{s===this._listKey&&(this._loading=!1)}},lr);return}if(this._found=null,this._items=null,this._category==="recent"){this._more=!1,Vt(this.hass,!0).then(i=>{s===this._listKey&&(this._items=i)}),this._loadDiscover(!1);return}this._page(s,0)}}async _searchElsewhere(e,t){try{let s=await this.hass.callWS({type:"cloudless_mixtape/library/search_elsewhere",query:t}),i=Array.isArray(s)?s:s?.items??[];e===this._listKey&&(this._elsewhere=i)}catch{}}async _loadDiscover(e){if(!(!this.hass||this._discoverLoading)){this._discoverLoading=!0,e&&(this._discover=null);try{let t=await this.hass.callWS({type:"cloudless_mixtape/discover",...e?{refresh:!0}:{}});this._discover={rows:t?.rows??[],built_at:t?.built_at??null}}catch(t){this._discover=this._discover??{rows:[],built_at:null},e&&this._fail(t)}finally{this._discoverLoading=!1}}}async _page(e,t){this._loading=!0;try{let s=await this.hass.callWS({type:"cloudless_mixtape/library/list",media_type:this._category,favorite:this._category!=="tag"&&this._favorites,...this._sortArgs(),limit:xs,offset:t});if(e!==this._listKey)return;this._items=t?[...this._items??[],...s.items]:s.items,this._more=s.more}catch(s){e===this._listKey&&(this._items=this._items??[]),this._fail(s)}finally{e===this._listKey&&(this._loading=!1)}}show(e){this._stack=[],this._scrolls=[],this._enter(e)}async _enter(e){this._endSelect();let t={item:e,tracks:null,albums:[]};this._scrolls.push(this.parentElement?.scrollTop??0),this._scrollTo=0,this._navDir=1,this._stack=[...this._stack,t],this._open=null,this._follow=null,this._renaming=null,this._deleting=!1,e.media_type==="artist"&&this._loadFollow(e.uri);try{let s=await this.hass.callWS({type:"cloudless_mixtape/library/open",media_type:e.media_type,item_id:e.item_id,provider:e.provider});t.tracks=Ot(e)?Mn(s.tracks??[]):s.tracks??[],t.albums=s.albums??[]}catch(s){t.tracks=[],t.failed=!0,this._fail(s)}this._stack=[...this._stack]}async _loadFollow(e){try{let t=await this.hass.callWS({type:"cloudless_mixtape/follow/state",uri:e});this._stack[this._stack.length-1]?.item.uri===e&&(this._follow={uri:e,id:t?.following?t.follow_id??null:null,busy:!1})}catch{}}async _toggleFollow(e){let t=this._follow;if(!t||t.busy||!this.hass)return;let s=x(this.hass);this._follow={...t,busy:!0};try{if(t.id!==null)await this.hass.callWS({type:"cloudless_mixtape/follow/remove",follow_id:t.id}),this._follow={uri:t.uri,id:null,busy:!1},this._toast(s("unfollowed",{name:e.title}));else{let i=await this.hass.callWS({type:"cloudless_mixtape/follow/add",uri:e.uri,name:e.title});this._follow={uri:t.uri,id:i?.id??0,busy:!1},this._toast(s("followed",{name:e.title}))}}catch(i){this._follow={...t,busy:!1},this._toast(i?.code==="not_an_artist"||i?.code==="no_releases_source"?s("follow_unavailable"):s("failed",{detail:i?.message??String(i)}))}}render(){let e=x(this.hass),t=this._stack[this._stack.length-1];return r`${oe(this._stack.length,r`<div class="pane ${this._navDir?"mx-pane-in":""}" style="--mx-dir:${this._navDir||1}">
          ${t?this._renderDetail(e,t):this._renderBrowse(e)}
        </div>`)}
      <cloudless-mixtape-fold class="confirm-fold" .open=${!!this._confirm} .content=${()=>this._renderConfirm(e)}></cloudless-mixtape-fold>
      <cloudless-mixtape-fold class="confirm-fold" .open=${!!this._removing} .content=${()=>this._renderRemoving(e)}></cloudless-mixtape-fold>
      <cloudless-mixtape-fold class="confirm-fold" .open=${this._selecting} .content=${()=>this._renderSelectBar(e)}></cloudless-mixtape-fold>`}_renderBrowse(e){return r`
      <div class="bar">
        <div class="search">
          ${u("search")}
          <input
            type="text"
            inputmode="search"
            enterkeyhint="search"
            autocomplete="off"
            placeholder=${e("search_placeholder")}
            aria-label=${e("search_placeholder")}
            .value=${this._query}
            @input=${t=>{this._query=t.target.value,this._endSelect()}}
          />
          ${this._query?r`<button aria-label=${e("clear")} @click=${()=>(this._query="",this._endSelect())}>${u("close")}</button>`:p}
        </div>
        ${this._searching?p:r`<div class="chips">
              ${Sn.map(t=>r`<button class="pill ${t===this._category?"on":""}" @click=${()=>this._choose(t)}>
                    <span>${e(`cat_${t}`)}</span>
                  </button>`)}
              <button
                class="pill ${this._favorites?"on":""}"
                ?hidden=${this._category==="tag"||this._category==="recent"}
                aria-pressed=${this._favorites?"true":"false"}
                aria-label=${e("only_favorites")}
                title=${e("only_favorites")}
                @click=${()=>(this._favorites=!this._favorites,this._endSelect())}
              >
                ${u(this._favorites?"heart":"heartOutline")}
              </button>
            </div>`}
      </div>
      ${this._searching||this._category==="recent"?p:this._renderSort(e,this._category)}
      ${this._searching?this._renderFound(e):this._category==="recent"?this._renderDiscover(e):this._renderList(e)}
    `}_renderList(e){let t=this._items;if(!t)return this._renderSkeleton();if(!t.length)return r`<p class="sub mx-fade-in">${e(this._category==="tag"?"tags_none_yet":"empty_list")}</p>`;let s=this._category==="playlist"?t.filter(n=>n.automatic):[],i=s.length?t.filter(n=>!n.automatic):t;return r`${this._category==="track"?this._selectTools(e):p}
      <div class="list">
      ${this._rows(e,i,!1)}
      ${s.length?r`<h3 class="section">${e("pl_automatic")}</h3>${this._rows(e,s,!1)}`:p}
      ${this._more?r`<button class="pill more" ?disabled=${this._loading} @click=${()=>this._page(this._listKey,t.length)}>
            <span>${e(this._loading?"loading":"load_more")}</span>
          </button>`:p}
    </div>`}_renderDiscover(e){let t=this._discover,s=this._items;if(!t&&!s)return this._renderSkeleton();let i=(t?.rows??[]).filter(n=>n.items.length);return!i.some(n=>n.id==="recent")&&s?.length&&i.push({id:"recent",kind:"playlists",title:"",source:"",items:s}),r`<div class="discover">
      <div class="discover-tools">
        <button class="pill quiet" ?disabled=${this._discoverLoading} @click=${()=>this._loadDiscover(!0)}>
          ${u("refresh")}<span>${e(this._discoverLoading?"loading":"discover_reload")}</span>
        </button>
      </div>
      ${i.map((n,a)=>this._renderDiscoverRow(e,n,a))}
      ${!t&&this._discoverLoading?this._renderShelfSkeleton():p}
      ${t&&!i.length?r`<p class="sub mx-fade-in">${e("discover_empty")}</p>`:p}
    </div>`}_discoverHeading(e,t){let s=t.source==="apple_music"||t.source.startsWith("apple_music")?"Apple Music":Pn(t.source)||"";return t.id==="new_releases"?{title:e("discover_new_releases"),source:e("discover_source_followed")}:t.id==="fresh_tracks"?{title:e("discover_fresh"),source:e("discover_source_similar")}:t.id==="recent"?{title:e("discover_recent"),source:""}:t.id.startsWith("similar")?{title:e("discover_similar",{name:t.seed??""}),source:e("discover_source_similar")}:{title:t.title||e("discover_for_you"),source:s||t.source}}_renderDiscoverRow(e,t,s){let{title:i,source:n}=this._discoverHeading(e,t),a=t.kind==="tracks";return r`<section class="shelf mx-row-in" style="--i:${s}">
      <div class="shelf-head">
        <span class="shelf-text">
          <b>${i}</b>
          ${n?r`<span class="sub">${n}</span>`:p}
        </span>
        ${a?r`<span class="shelf-actions">
              <button class="pill" ?disabled=${!this.player} @click=${()=>this._addMany(t.items,i,"play")}>${u("play")}<span>${e("play_all")}</span></button>
            </span>`:p}
      </div>
      ${a?r`<div class="list">${this._rows(e,t.items.slice(0,12),!0)}</div>`:r`<div class="shelf-scroll" role="list">
            ${t.items.map(l=>r`<button class="card" role="listitem" title=${Ne(l)} @click=${()=>this._tapCard(l)}>
                ${l.image?r`<img class="card-art ${l.media_type==="artist"?"round":""}" src=${l.image} alt="" loading="lazy" draggable="false" />`:r`<span class="card-art ${l.media_type==="artist"?"round":""}">${u(l.media_type==="artist"?"person":"music")}</span>`}
                <span class="card-title">${Ne(l)}</span>
                <span class="card-sub">${hr(e,l)}</span>
              </button>`)}
          </div>`}
    </section>`}_renderShelfSkeleton(){return r`<div class="shelf" aria-busy="true">
      <div class="shelf-head"><span class="shelf-text"><b class="bone"></b></span></div>
      <div class="shelf-scroll">${Array.from({length:5},()=>r`<span class="card"><span class="card-art bone"></span><b class="bone"></b></span>`)}</div>
    </div>`}_tapCard(e){e.media_type==="track"?this._menu(e):this._enter(e)}async _addMany(e,t,s){let i=x(this.hass),n=this.player;if(!n||!this.hass)return this._toast(i("need_player"));let a=e.map(l=>l.uri).filter(Boolean);if(a.length){try{await this.hass.callWS({type:"cloudless_mixtape/queue/add",player_id:n.player_id,uris:a,mode:s})}catch(l){return this._fail(l)}this.dispatchEvent(new CustomEvent("mx-queued",{detail:{mode:s},bubbles:!0,composed:!0})),this._toast(i(s==="play"?"playing_now":"added_end",{title:t}))}}_renderFound(e){let t=this._found;if(!t)return this._renderSkeleton();let s=_=>Dt.map(m=>[m,(t[m]??[]).filter(v=>!!v.in_library===_)]).filter(([,m])=>m.length),i=s(!0),n=s(!1),a=this._elsewhere??[];if(!i.length&&!n.length&&!a.length)return r`<p class="sub">${e(this._loading?"loading":"empty_list")}</p>`;let l=Pn(n[0]?.[1][0]?.provider),c=(_,m,v)=>m.length?r`<h3 class="section">${_}</h3>
            ${m.map(([b,f])=>r`<h4>${e(`cat_${b}`)}</h4>${this._rows(e,f,v)}`)}`:p;return r`${(t.track??[]).length?this._selectTools(e):p}
      <div class="list">
      ${c(e("in_your_library"),i,!1)}
      ${c(l?e("in_catalog",{provider:l}):e("in_catalog_any"),n,!0)}
      ${a.length?this._renderElsewhere(e,a):p}
    </div>`}_renderElsewhere(e,t){let s=e("elsewhere_youtube");return r`<h3 class="section">${e("elsewhere_title")}</h3>
      ${D(t,i=>i.mbid,(i,n)=>{let a=i.version?`${i.title} (${i.version})`:i.title,l=[i.artists.join(", "),i.album,i.year].filter(Boolean).join(" \xB7 ");return r`<div class="row mx-row-in unavailable elsewhere" style="--i:${n}">
            <div class="line">
              <div class="main">
                <span class="art">${u("music")}</span>
                <span class="text">
                  <span class="name">${a}</span>
                  <span class="by">${l}</span>
                </span>
                <span class="time">${i.duration?J(i.duration):""}</span>
              </div>
              ${i.youtube?this._wide?r`<a class="pill quiet yt" href=${i.youtube} target="_blank" rel="noopener noreferrer">${u("search")}<span>${s}</span></a>`:r`<a class="icon-btn yt" href=${i.youtube} target="_blank" rel="noopener noreferrer" aria-label="${s}: ${a}" title=${s}>${u("search")}</a>`:p}
            </div>
          </div>`})}
      <p class="sub source">${e("elsewhere_source")}</p>`}_renderDetail(e,t){let{item:s,albums:i}=t,n=s.media_type==="tag",a=this._sortOf("tag-songs"),l=n&&t.tracks?En(t.tracks,a):t.tracks,c=a.sort==="name"&&!a.reverse,_=n&&!c&&l?.length?{...s,uri:`mixtape://songs/${l.map(k=>k.song_id??k.item_id).join(",")}`}:s,m=s.media_type==="artist",v=(l??[]).filter(k=>k.media_type==="track"),b=Ot(s)&&s.editable!==!1,f=Ot(s)&&s.own===!1?s.owner_name:"",$=b&&this._renaming!==null;return r`
      <button class="back" @click=${this._back}>${u("back")}${e("back")}</button>
      <div class="head">
        ${this._art(s,m)}
        ${$?this._renderRename(e,s):r`<div class="text">
              <span class="name">${Ne(s)}</span>
              <span class="by">${s.media_type==="tag"?Rn(e,s):f?e("pl_shared_by",{name:f}):b?[s.mirror?e("pl_mirrored"):"",s.shared?e("pl_shared_all"):""].filter(Boolean).join(" \xB7 "):Xs(s)}</span>
              ${l?r`<span class="by">${e("count_tracks",{n:l.length})}</span>`:p}
            </div>`}
      </div>
      <div class="head-actions">
        <button class="pill primary" ?disabled=${!this.player} @click=${()=>this._add(_,"play")}>${u("play")}<span>${e("play_all")}</span></button>
        <button class="pill" ?disabled=${!this.player} @click=${()=>this._add(s,"play",!1,null,!0)}>${u("shuffle")}<span>${e("shuffle_play")}</span></button>
        <button class="pill" ?disabled=${!this.player} @click=${()=>this._add(s,"next")}>${u("playNext")}<span>${e("play_next")}</span></button>
        <button class="pill" ?disabled=${!this.player} @click=${()=>this._add(s,"end")}>${u("addEnd")}<span>${e("add_end")}</span></button>
        <button class="pill" aria-label=${e("tags_all_songs")} title=${e("tags_all_songs")} ?disabled=${!l} @click=${()=>this._tagAll(s,v)}>
          ${u("tag")}
        </button>
        ${v.length?r`<button class="pill ${this._selecting?"on":""}" @click=${this._toggleSelect}>${u("select")}<span>${e("select")}</span></button>`:p}
        ${s.media_type==="artist"&&this._follow?.uri===s.uri?r`<button
              class="pill ${this._follow.id!==null?"on":""}"
              aria-pressed=${this._follow.id!==null?"true":"false"}
              ?disabled=${this._follow.busy}
              @click=${()=>this._toggleFollow(s)}
            >
              ${u(this._follow.id!==null?"check":"bell")}<span>${e(this._follow.id!==null?"following":"follow")}</span>
            </button>`:p}
        <button class="pill" aria-label=${e("more_actions")} title=${e("more_actions")} @click=${()=>this._menu(s)}>${u("more")}</button>
      </div>
      ${b?this._renderOwnTools(e,s):p}
      ${n?this._renderSort(e,"tag-songs"):p}
      ${l?b?r`<div class="list">
              ${this._ownRows(e,l)}
              ${l.length?p:r`<p class="sub">${e("empty_list")}</p>`}
            </div>`:r`<div class="list">
            ${i.length?r`<h3>${e("cat_album")}</h3>${this._rows(e,i,!1)}`:p}
            ${i.length&&l.length?r`<h3>${e("cat_track")}</h3>`:p}
            ${this._rows(e,l,!1)}
            ${!l.length&&!i.length?r`<p class="sub">${e("empty_list")}</p>`:p}
          </div>`:this._renderSkeleton()}
    `}_renderOwnTools(e,t){let s=this._plBusy,i=r`<button class="pill quiet" ?disabled=${s||this._renaming!==null} @click=${()=>this._startRename(t)}>
      ${u("pencil")}<span>${e("rename")}</span>
    </button>`;return t.own===!1?r`<div class="own-tools">${i}</div>`:r`<div class="own-tools">
        ${i}
        <button
          class="pill ${t.shared?"on":"quiet"}"
          role="switch"
          aria-checked=${t.shared?"true":"false"}
          title=${e("pl_share_hint")}
          ?disabled=${s}
          @click=${()=>this._setShared(t,{shared:!t.shared})}
        >
          ${u("people")}<span>${e("pl_share")}</span>
        </button>
        ${t.shared?r`<button
              class="pill ${t.others_edit?"on":"quiet"}"
              role="switch"
              aria-checked=${t.others_edit?"true":"false"}
              ?disabled=${s}
              @click=${()=>this._setShared(t,{editable:!t.others_edit})}
            >
              ${u("pencil")}<span>${e("pl_others_edit")}</span>
            </button>`:p}
        <button
          class="pill ${t.mirror?"on":"quiet"}"
          role="switch"
          aria-checked=${t.mirror?"true":"false"}
          title=${e("pl_mirror_hint")}
          ?disabled=${s}
          @click=${()=>this._setMirror(t,!t.mirror)}
        >
          ${u("swap")}<span>${e("pl_mirror")}</span>
        </button>
        <button class="pill quiet" ?disabled=${s} aria-expanded=${this._deleting?"true":"false"} @click=${()=>this._deleting=!this._deleting}>
          ${u("trash")}<span>${e("delete")}</span>
        </button>
      </div>
      <cloudless-mixtape-fold
        .open=${this._deleting}
        .content=${()=>r`<div class="ask" role="alertdialog">
          <span>${e("pl_delete_question",{name:t.title})}</span>
          <span class="chips">
            <button class="pill danger" ?disabled=${this._plBusy} @click=${()=>this._deletePlaylist(t)}>${u("trash")}<span>${e("delete")}</span></button>
            <button class="pill quiet" @click=${()=>this._deleting=!1}>${e("cancel")}</button>
          </span>
        </div>`}
      ></cloudless-mixtape-fold>`}_renderRename(e,t){let s=(this._renaming??"").trim();return r`<form class="rename" @submit=${i=>this._rename(i,t)}>
      <input
        type="text"
        maxlength="200"
        required
        placeholder=${e("playlist_name")}
        aria-label=${e("playlist_name")}
        .value=${this._renaming??""}
        @input=${i=>this._renaming=i.target.value}
        @keydown=${i=>{i.key==="Escape"&&(i.stopPropagation(),this._renaming=null)}}
      />
      <span class="chips">
        <button class="pill primary" ?disabled=${this._plBusy||!s||s===t.title}>${e("save")}</button>
        <button type="button" class="pill quiet" @click=${()=>this._renaming=null}>${e("cancel")}</button>
      </span>
    </form>`}_ownRows(e,t){let s=new Map,i=t.map(n=>{let a=`song:${n.song_id??n.item_id}`,l=s.get(a)??0;return s.set(a,l+1),{item:n,key:l?`${a}#${l}`:a}});return D(i,n=>n.key,(n,a)=>this._renderRow(e,n.item,!1,a,n.key,{},!0))}_renderRow(e,t,s,i=0,n=t.uri,a={},l=!1){let c=this.snapshot?.settings,_=c?.rating_mode==="stars",m=t.media_type==="track",v=this._wide,b=!v&&this._open===n,f=t.media_type==="artist",$=m?_?t.rating!==null&&t.rating!==void 0?r`<span class="mark">${u("star")}${(t.rating/20).toLocaleString(this.hass?.language)}</span>`:p:t.favorite?r`<span class="mark">${u("heart")}</span>`:p:p,k=this._swipe(e,t,l),C=m&&!!c&&!!(t.song_id||t.uri),A=l?void 0:this._ghosts.get(t.uri),M=this._selecting,L=!m||!!t.uri,q=m&&L,O=M&&q&&this._picked.has(t.uri),Q=l&&t.available===!1;return r`<cloudless-mixtape-swipe
      class="row mx-row-in ${b&&!A&&!M?"open":""} ${O?"picked":""} ${M&&!q?"unpickable":""} ${a.sub?"sub-version":""} ${m&&t.blocked?"blocked":""} ${l?"own-row":""} ${Q?"unavailable":""}"
      style="--i:${i}"
      data-flip=${n}
      data-uri=${t.uri}
      ?disabled=${!this.player&&!l||!!A||M}
      .removed=${!!A&&!A.restoring}
      .removedText=${e("removed_mark")}
      .undoText=${e("undo")}
      .undoable=${!!A?.restore}
      .start=${k.start}
      .end=${k.end}
      @mx-swipe=${j=>this._swiped(t,j.detail.id,j.detail.row)}
      @mx-undo=${()=>void this._undoRemove(t)}
    >
      <div class="line">
        ${l&&!M?r`<span
              class="grip"
              data-noswipe
              aria-hidden="true"
              title=${e("drag_row")}
              @pointerdown=${j=>this._grip(j)}
              @click=${j=>j.stopPropagation()}
            >
              ${u("drag")}
            </span>`:p}
        <button
          class="main"
          ?disabled=${!!A||M&&!q}
          role=${M&&q?"checkbox":p}
          aria-checked=${M&&q?O?"true":"false":p}
          aria-expanded=${m&&!v&&!A&&!M?b?"true":"false":p}
          @click=${()=>!A&&(M?q&&this._pick(t):this._tap(t,n))}
          @contextmenu=${j=>{j.preventDefault(),M||this._menu(t)}}
        >
          ${M&&q?r`<span class="pick mx-fade-in" aria-hidden="true">${u("check")}</span>`:p}
          ${t.image?r`<img class="art ${f?"round":""}" src=${t.image} alt="" loading="lazy" draggable="false" />`:this._art(t,f,!0)}
          <span class="text">
            <span class="name">${m?Cn(t):Ne(t)}</span>
            ${m?r`<span class="by ver-line">${Q?r`<span class="na">${e("pl_unavailable")} · </span>`:p}${vs(e,t)}<span class="who"
                    >${Xs(t)}</span
                  ></span>`:r`<span class="by">${t.media_type==="tag"?[Rn(e,t),e("n_songs",{n:(t.songs??0).toLocaleString(this.hass?.language)})].filter(Boolean).join(" \xB7 "):Ot(t)?[t.own===!1?t.owner_name:"",e("n_songs",{n:(t.songs??0).toLocaleString(this.hass?.language)})].filter(Boolean).join(" \xB7 "):Xs(t)}</span>`}
          </span>
          ${s&&t.in_library?r`<span class="mark lib" title=${e("in_library")} aria-label=${e("in_library")}>${u("check")}</span>`:p}
          ${t.media_type==="playlist"&&t.mirror?r`<span class="mark lib" title=${e("pl_mirrored")} aria-label=${e("pl_mirrored")}>${u("swap")}</span>`:p}
          ${m?ht(t.tags,this.snapshot?.tags):p} ${$}
          ${m?r`<span class="time">${t.duration?J(t.duration):""}</span>`:p}
        </button>
        ${a.group?r`<button
              class="fold-btn ${a.open?"open":""}"
              aria-expanded=${a.open?"true":"false"}
              aria-label=${e(a.open?"versions_hide":"versions_show")}
              title=${e(a.open?"versions_hide":"versions_show")}
              @click=${()=>this._toggleGroup(a.group)}
            >
              ${u("chevron")}
            </button>`:p}
        ${v&&!A&&!M?r`<span class="inline">
              <button class="icon-btn" ?disabled=${!this.player||!L} aria-label=${e("play_next")} title=${e("play_next")} @click=${()=>this._add(t,"next")}>
                ${u("playNext")}
              </button>
              <button class="icon-btn" ?disabled=${!this.player||!L} aria-label=${e("add_end")} title=${e("add_end")} @click=${()=>this._add(t,"end")}>
                ${u("addEnd")}
              </button>
              ${C?this._rateButton(e,t,!0):p}
              ${l?r`<button class="icon-btn" ?disabled=${this._plBusy} aria-label=${e("pl_remove_song")} title=${e("pl_remove_song")} @click=${()=>this._unlist(t)}>
                    ${u("minus")}
                  </button>`:p}
              <button class="icon-btn" ?disabled=${!L} aria-label=${e("more_actions")} title=${e("more_actions")} @click=${()=>this._menu(t)}>
                ${u("more")}
              </button>
            </span>`:p}
      </div>
      ${m&&!v&&!A&&!M?r`<cloudless-mixtape-fold
            data-noswipe
            .open=${b}
            .content=${()=>r`<div class="actions">
              ${C?this._rateButton(e,t,!1):r`<span></span>`}
              <span class="buttons">
                <button class="icon-btn" ?disabled=${!this.player||!L} aria-label=${e("play_now")} title=${e("play_now")} @click=${()=>this._add(t,"play")}>
                  ${u("play")}
                </button>
                ${this._listed(t)?r`<button class="icon-btn" ?disabled=${!this.player||!L} aria-label=${e("play_from")} title=${e("play_from")} @click=${()=>this._playFrom(t)}>
                      ${u("playFrom")}
                    </button>`:p}
                <button class="icon-btn" ?disabled=${!this.player||!L} aria-label=${e("play_next")} title=${e("play_next")} @click=${()=>this._add(t,"next")}>
                  ${u("playNext")}
                </button>
                <button class="icon-btn" ?disabled=${!this.player||!L} aria-label=${e("add_end")} title=${e("add_end")} @click=${()=>this._add(t,"end")}>
                  ${u("addEnd")}
                </button>
                ${l?r`<button class="icon-btn" ?disabled=${this._plBusy} aria-label=${e("pl_remove_song")} title=${e("pl_remove_song")} @click=${()=>this._unlist(t)}>
                      ${u("minus")}
                    </button>`:p}
                <button class="icon-btn" ?disabled=${!L} aria-label=${e("more_actions")} title=${e("more_actions")} @click=${()=>this._menu(t)}>
                  ${u("more")}
                </button>
              </span>
            </div>`}
          ></cloudless-mixtape-fold>`:p}
    </cloudless-mixtape-swipe>`}_art(e,t,s=!1){return e.image?r`<img class="art ${t?"round":""}" src=${e.image} alt="" loading=${s?"lazy":"eager"} draggable="false" />`:e.media_type==="tag"?r`<span class="art round tagged" style="--tag:${me(e.color)}">${u(e.shared?"people":"tag")}</span>`:r`<span class="art ${t?"round":""}">${u("music")}</span>`}_selectTools(e){return r`<div class="list-tools">
      <button class="pill ${this._selecting?"on":"quiet"}" aria-pressed=${this._selecting?"true":"false"} @click=${this._toggleSelect}>
        ${u("select")}<span>${e("select")}</span>
      </button>
    </div>`}_toggleSelect(){this._selecting?this._endSelect():(this._selecting=!0,this._open=null)}_endSelect(){!this._selecting&&!this._picked.size||(this._selecting=!1,this._picked=new Map)}_pick(e){let t=new Map(this._picked);t.has(e.uri)?t.delete(e.uri):t.set(e.uri,e),this._picked=t}_shownTracks(){let e=this._stack[this._stack.length-1];return(e?e.tracks??[]:this._searching?this._found?.track??[]:this._items??[]).filter(s=>s.media_type==="track"&&!!s.uri&&!this._ghosts.has(s.uri))}_renderSelectBar(e){let t=[...this._picked.values()],s=this._shownTracks(),i=s.length>0&&s.every(l=>this._picked.has(l.uri)),n=t.map(l=>l.uri),a=!t.length;return r`<div class="select-bar" role="toolbar" aria-label=${e("select")}>
      <span class="sel-count">${a?e("select_hint"):e("selected_n",{n:t.length})}</span>
      <div class="chips">
        <button class="pill primary" ?disabled=${a} @click=${()=>this._sheet({kind:"tags",title:e("tags_n_songs",{n:t.length}),target:{uris:n}})}>
          ${u("tag")}<span>${e("tags_menu")}</span>
        </button>
        <button class="pill" ?disabled=${a} @click=${()=>this._sheet({kind:"playlists",uris:n,title:e("selected_n",{n:t.length})})}>
          ${u("playlistAdd")}<span>${e("add_playlist")}</span>
        </button>
        <button class="pill" ?disabled=${!s.length} @click=${()=>this._picked=i?new Map:new Map(s.map(l=>[l.uri,l]))}>
          <span>${e(i?"select_none":"select_all")}</span>
        </button>
        <button class="pill quiet" @click=${()=>this._endSelect()}>${e("done")}</button>
      </div>
    </div>`}_tagAll(e,t){let s=x(this.hass),i=e.media_type!=="artist"&&t.length?{uris:t.map(n=>n.uri).filter(Boolean)}:{uris:[e.uri]};this._sheet({kind:"tags",title:s("tags_for",{title:Ne(e)}),target:i})}_sheet(e){this.dispatchEvent(new CustomEvent("mx-sheet",{detail:e,bubbles:!0,composed:!0}))}patchTags(e){let t=new Set(e.target.uris??[]),s=new Set(e.target.song_ids??[]),i=a=>{if(a.media_type!=="track"||!(t.has(a.uri)||a.song_id&&s.has(a.song_id)))return a;let l=new Set((a.tags??[]).filter(c=>!e.remove.includes(c)));return e.add.forEach(c=>l.add(c)),{...a,tags:[...l]}},n=a=>a.map(i);if(this._items&&(this._items=n(this._items)),this._found){let a=this._found;this._found=Object.fromEntries(Dt.map(l=>[l,n(a[l]??[])]))}this._stack=this._stack.map(a=>({...a,tracks:a.tracks?n(a.tracks):null})),this._discover&&(this._discover={...this._discover,rows:this._discover.rows.map(a=>({...a,items:n(a.items)}))})}_rateButton(e,t,s){let i=this.snapshot?.settings.rating_mode==="stars",n=i?t.rating!==null&&t.rating!==void 0:t.favorite,a=u(i?n?"star":"starOutline":n?"heart":"heartOutline"),l=e("rate_song",{title:t.title}),c=()=>this._rateWindow(t);return s?r`<button class="icon-btn ${n?"rated":""}" aria-label=${l} title=${e("rate")} @click=${c}>${a}</button>`:r`<button class="rate-btn ${n?"rated":""}" aria-label=${l} @click=${c}>
      ${a}<span>${i&&n?(t.rating/20).toLocaleString(this.hass?.language):e("rate")}</span>
    </button>`}_rows(e,t,s){let i=new Map,n=t.map(l=>{let c=i.get(l.uri)??0;return i.set(l.uri,c+1),{item:l,key:c?`${l.uri}#${c}`:l.uri}}),a=[];for(let l=0;l<n.length;){let c=n[l],_=c.item.media_type==="track"&&(c.item.versions??1)>1&&(c.item.title_id??0)>0?c.item.title_id:null,m=l+1;if(_!==null)for(;m<n.length&&n[m].item.media_type==="track"&&n[m].item.title_id===_;)m+=1;if(m-l<2){a.push({...c,fold:{}}),l+=1;continue}let v=`${_}|${c.key}`,b=this._expanded.has(v);if(a.push({...c,fold:{group:v,hidden:m-l-1,open:b}}),b)for(let f=l+1;f<m;f+=1)a.push({...n[f],fold:{sub:!0}});l=m}return D(a,l=>l.key,(l,c)=>this._renderRow(e,l.item,s,c,l.key,l.fold))}_toggleGroup(e){let t=new Set(this._expanded);t.has(e)?t.delete(e):t.add(e),this._expanded=t}_renderSkeleton(e=8){return r`<div class="list" aria-busy="true">
      ${Array.from({length:e},()=>r`<div class="skeleton"><i></i><span><b></b><b></b></span></div>`)}
    </div>`}_swipe(e,t,s=!1){let i=!s&&(t.media_type==="track"||t.media_type==="album")&&t.in_library,n=t.media_type!=="track"||!!t.uri,a=this._prefs.library_swipe_right,l=this._prefs.confirm_library_remove,c=`${this.hass?.language}|${a}|${i}|${l}|${s}|${n}`,_=this._swipeCache.get(c);if(!_){let m={id:"next",label:e("play_next"),icon:"playNext",tone:a==="next"?"accent":"muted"},v={id:"end",label:e("add_end"),icon:"addEnd",tone:a==="end"?"accent":"muted"},b={id:"play",label:e("play_now"),icon:"play",tone:"muted"},f={id:"more",label:e("more_actions"),icon:"more",tone:"muted"},$={id:"unlist",label:e("pl_remove_song"),icon:"minus",tone:"danger"};_={start:n?a==="next"?[m,v,b]:[v,m,b]:[],end:s?n?[$,f]:[$]:i?[{id:"remove",label:e("remove"),icon:"libRemove",tone:"danger",leaves:!l},f]:[f]},this._swipeCache.set(c,_)}return _}_swiped(e,t,s){t==="more"?this._menu(e):t==="unlist"?this._unlist(e):t==="remove"?this._askRemove(e,s):this._add(e,t,!1,s)}_renderConfirm(e){let t=this._confirm??this._lastConfirm;if(!t)return p;let s=this._confirmRun;return s?r`<div class="confirm" role="alertdialog">
        <span>${e("replace_question")}</span>
        <span class="buttons">
          <button class="pill primary" @click=${()=>this._playRun(t,s,!1)}>${e("replace")}</button>
          <button class="pill" @click=${()=>this._playRun(t,s,!0)}>${e("after_this")}</button>
          <button class="pill quiet" @click=${()=>this._confirm=null}>${e("cancel")}</button>
        </span>
      </div>`:r`<div class="confirm" role="alertdialog">
      <span>${e("replace_question")}</span>
      <span class="buttons">
        <button class="pill primary" @click=${()=>this._add(t,"play",!0,null,this._confirmShuffle)}>${e("replace")}</button>
        <button class="pill" @click=${()=>this._add(t,"next",!1,null,this._confirmShuffle)}>${e("rather_next")}</button>
        <button class="pill quiet" @click=${()=>this._confirm=null}>${e("cancel")}</button>
      </span>
    </div>`}_renderRemoving(e){let t=this._removing?.item??this._lastRemoving;return t?r`<div class="confirm" role="alertdialog">
      <span>${e("remove_library_question",{title:Ne(t)})}</span>
      <span class="buttons">
        <button class="pill danger" @click=${()=>this._confirmRemove()}>${u("libRemove")}<span>${e("remove")}</span></button>
        <button class="pill quiet" @click=${()=>this._removing=null}>${e("cancel")}</button>
      </span>
    </div>`:p}_choose(e){this._endSelect(),this._category=e,this._open=null,Ve(Js,e)}_back(){this._endSelect(),this._renaming=null,this._deleting=!1,this._scrollTo=this._scrolls.pop()??0,this._navDir=-1,this._stack=this._stack.slice(0,-1),this._open=null}_tap(e,t){let s=this._prefs.library_tap;e.media_type!=="track"?this._enter(e):s==="from"?this._playFrom(e):s!=="actions"?this._add(e,s):this._wide?this._menu(e):this._open=this._open===t?null:t}async _add(e,t,s=!1,i,n=!1){let a=x(this.hass),l=this.player;if(!l||!this.hass)return this._toast(a("need_player"));let c=tt(e);if(c&&t==="play")return this._confirm=null,this._open=null,this._sheet({kind:"versions",item:e,mode:"play"});if(t==="play"&&this.playing&&!s&&this._prefs.confirm_replace){this._confirm=e,this._confirmShuffle=n,this._confirmRun=null;return}this._confirm=null;let _=e.uri;if(c)try{let f=await this.hass.callWS({type:"cloudless_mixtape/title/choose",song_id:e.song_id});f?.uri&&(_=f.uri)}catch{}let m;try{m=await this.hass.callWS({type:"cloudless_mixtape/queue/add",player_id:l.player_id,uris:[_],mode:t,...n?{shuffle:!0}:{}})}catch(f){return this._fail(f)}this._open=null,Pt(i??this._rowOf(e.uri)),this.dispatchEvent(new CustomEvent("mx-queued",{detail:{mode:t},bubbles:!0,composed:!0}));let v=m?.item_ids??[],b=t!=="play"&&v.length?async()=>{try{for(let f of v)await this.hass.callWS({type:"cloudless_mixtape/queue/remove",player_id:l.player_id,item_id:f});this._toast(a("removed",{title:e.title}))}catch(f){this._fail(f)}}:void 0;this._toast(a(n?"shuffle_playing":t==="play"?"playing_now":t==="next"?"moved_next":"added_end",{title:e.title}),b)}_listed(e){return e.media_type==="track"&&(this._stack.length>0||!this._searching&&this._category==="track")}_runFrom(e){if(e.media_type!=="track"||!e.uri)return null;let t=this._stack[this._stack.length-1],s=null;t?s=t.item.media_type==="tag"&&t.tracks?En(t.tracks,this._sortOf("tag-songs")):t.tracks:!this._searching&&this._category==="track"&&(s=this._items);let i=s?.indexOf(e)??-1;return!s||i<0?null:{items:s.slice(i).filter(n=>n.media_type==="track"&&!!n.uri&&!this._ghosts.has(n.uri)),more:!t&&this._more?{args:{media_type:"track",favorite:this._favorites,...this._sortArgs()},offset:s.length}:null,titles:t?.item.media_type!=="album"&&t?.item.media_type!=="playlist"}}_playFrom(e){let t=this._runFrom(e);if(!t)return void this._add(e,"play");if(!this.player)return this._toast(x(this.hass)("need_player"));if(this.playing&&this._prefs.confirm_replace){this._confirm=e,this._confirmRun=t;return}this._playRun(e,t,!1)}async _playRun(e,t,s){let i=x(this.hass),n=this.player;if(!n||!this.hass)return this._toast(i("need_player"));this._confirm=null,this._open=null;let a=0;try{let l=t.items.map(_=>_.uri);for(let _=t.more;_&&l.length<An;){let m=await this.hass.callWS({type:"cloudless_mixtape/library/list",..._.args,limit:200,offset:_.offset});l.push(...m.items.map(v=>v.uri).filter(v=>!!v&&!this._ghosts.has(v))),_=m.more&&m.items.length?{args:_.args,offset:_.offset+m.items.length}:null}a=(await this.hass.callWS({type:"cloudless_mixtape/queue/play_from",player_id:n.player_id,uris:l.slice(0,An),titles:t.titles,after:s})).songs}catch(l){return this._fail(l)}Pt(this._rowOf(e.uri)),this.dispatchEvent(new CustomEvent("mx-queued",{detail:{mode:s?"next":"play"},bubbles:!0,composed:!0})),this._toast(i(s?"playing_after":a>1?"playing_from":"playing_now",{title:e.title,n:a.toLocaleString(this.hass.language)}))}_askRemove(e,t){this._prefs.confirm_library_remove?this._removing={item:e,row:t}:this._remove(e,t)}_confirmRemove(){let e=this._removing;this._removing=null,e&&this._remove(e.item,e.row)}async _remove(e,t){if(!this.hass||this._ghosts.has(e.uri))return;let s=t?.isConnected?t:this._rowOf(e.uri);s&&!(t&&t===s&&!this._prefs.confirm_library_remove)&&await s.flyOut(-1),this._setGhost(e.uri,{restoring:!1});let i;try{i=await this.hass.callWS({type:"cloudless_mixtape/library/remove",uri:e.uri})}catch(n){return this._dropGhost(e.uri),this._fail(n)}this._setGhost(e.uri,{restoring:!1,restore:i?.restore_uri??void 0}),this._ghostTimers.set(e.uri,window.setTimeout(()=>void this._vanish(e.uri),Ln))}async _vanish(e){let t=this._ghosts.get(e);if(!t||t.restoring)return;let s=[...this.renderRoot.querySelectorAll("cloudless-mixtape-swipe")].filter(i=>i.dataset.uri===e);await Promise.all(s.map(i=>i.vanish())),this._drop(e),this._dropGhost(e)}async _undoRemove(e){let t=this._ghosts.get(e.uri);if(!(!t?.restore||t.restoring||!this.hass)){window.clearTimeout(this._ghostTimers.get(e.uri)),this._setGhost(e.uri,{...t,restoring:!0});try{let s=await this.hass.callWS({type:"cloudless_mixtape/library/add",uri:t.restore});this._dropGhost(e.uri),s?.uri&&s.uri!==e.uri&&this._patch(e.uri,{uri:s.uri,in_library:!0})}catch(s){this._setGhost(e.uri,{...t,restoring:!1}),this._ghostTimers.set(e.uri,window.setTimeout(()=>void this._vanish(e.uri),Ln)),this._fail(s)}}}_setGhost(e,t){let s=new Map(this._ghosts);s.set(e,t),this._ghosts=s}_dropGhost(e){if(window.clearTimeout(this._ghostTimers.get(e)),this._ghostTimers.delete(e),!this._ghosts.has(e))return;let t=new Map(this._ghosts);t.delete(e),this._ghosts=t}_drop(e){let t={items:-1,found:null,stack:[]},s=i=>i.filter(n=>n.uri!==e);if(this._items&&(t.items=this._items.findIndex(i=>i.uri===e),this._items=s(this._items)),this._found){let i=this._found,n=Dt.find(a=>i[a]?.some(l=>l.uri===e));n&&(t.found={type:n,index:i[n].findIndex(a=>a.uri===e)},this._found={...i,[n]:s(i[n])})}return this._stack=this._stack.map((i,n)=>{let a=i.tracks?.findIndex(c=>c.uri===e)??-1,l=i.albums.findIndex(c=>c.uri===e);return t.stack[n]={tracks:a,albums:l},a<0&&l<0?i:{...i,tracks:i.tracks?s(i.tracks):null,albums:s(i.albums)}}),t}_rowOf(e){return[...this.renderRoot.querySelectorAll("cloudless-mixtape-swipe")].find(t=>t.dataset.uri===e)??null}async _reloadDetail(e={}){this._listKey="";let t=this._stack[this._stack.length-1];if(!t||!this.hass)return;let s={...t.item,...e},i=t.tracks;try{let a=await this.hass.callWS({type:"cloudless_mixtape/library/open",media_type:s.media_type,item_id:s.item_id,provider:s.provider});i=Mn(a.tracks??[])}catch(a){this._fail(a)}let n=this._stack[this._stack.length-1];!n||n.item.uri!==s.uri||(this._stack=[...this._stack.slice(0,-1),{...n,item:{...s,songs:i?.length??s.songs},tracks:i}])}async _changePlaylist(e,t,s={},i){if(!this.hass||this._plBusy)return!1;this._plBusy=!0;try{await this.hass.callWS({type:"cloudless_mixtape/playlists/change",playlist_id:Number(e.item_id),...t})}catch(n){return this._plBusy=!1,this._fail(n),await this._reloadDetail(),!1}return this._plBusy=!1,i&&this._toast(i),await this._reloadDetail(s),!0}_startRename(e){this._renaming=e.title,this._deleting=!1,this._focusRename=!0}async _rename(e,t){e.preventDefault();let s=(this._renaming??"").trim();if(!s||s===t.title)return;let i=x(this.hass);await this._changePlaylist(t,{name:s},{title:s},i("pl_renamed",{name:s}))&&(this._renaming=null)}_setMirror(e,t){let s=x(this.hass);this._changePlaylist(e,{mirror:t},{mirror:t},s(t?"pl_mirror_on":"pl_mirror_off",{name:e.title}))}_setShared(e,t){let s=x(this.hass),i={...t.shared!==void 0?{shared:t.shared}:{},...t.editable!==void 0?{others_edit:t.editable}:{}},n=t.shared!==void 0?s(t.shared?"pl_share_on":"pl_share_off",{name:e.title}):s(t.editable?"pl_others_edit_on":"pl_others_edit_off",{name:e.title});this._changePlaylist(e,t,i,n)}async _unlist(e){let t=this._stack[this._stack.length-1];if(!t||!Ot(t.item)||e.position===void 0)return;this._open=null;let s=x(this.hass);await this._changePlaylist(t.item,{remove_positions:[e.position]},{},s("pl_removed_song",{title:Cn(e)}))}async _deletePlaylist(e){if(!this.hass||this._plBusy)return;let t=x(this.hass);this._plBusy=!0;try{await this.hass.callWS({type:"cloudless_mixtape/playlists/delete",playlist_id:Number(e.item_id)})}catch(s){this._fail(s);return}finally{this._plBusy=!1}this._listKey="",this._toast(t("pl_deleted",{name:e.title})),this._stack[this._stack.length-1]?.item.uri===e.uri&&this._back()}_grip(e){if(e.pointerType==="mouse"&&e.button!==0)return;let t=e.currentTarget.closest("cloudless-mixtape-swipe"),s=this._stack[this._stack.length-1];!t||!s?.tracks||this._plBusy||(e.preventDefault(),e.stopPropagation(),this._open=null,ys({scroller:()=>this.parentElement,rows:()=>[...this.renderRoot.querySelectorAll("cloudless-mixtape-swipe.own-row")],drop:(i,n,a)=>void this._movePlaylistSong(n,a)},t,e.pointerId,e.clientY))}async _movePlaylistSong(e,t){let s=this._stack[this._stack.length-1];if(!s?.tracks)return;let i=[...s.tracks];i.splice(t,0,...i.splice(e,1)),this._flipBefore=Xe(this.renderRoot),this._stack=[...this._stack.slice(0,-1),{...s,tracks:i}],await this._changePlaylist(s.item,{order:i.map(n=>Number(n.song_id??n.item_id))})}_menu(e){if(e.media_type==="track"&&!e.uri)return;let t=this._listed(e)?()=>this._playFrom(e):void 0;this.dispatchEvent(new CustomEvent("mx-sheet",{detail:{kind:"item",item:e,from:t},bubbles:!0,composed:!0}))}_rateWindow(e){let t={song_id:e.song_id??null,uri:e.uri,title:Ne(e),artists:e.artists,image:e.image,rating:e.rating??null,favorite:e.favorite,tags:e.tags};this.dispatchEvent(new CustomEvent("mx-sheet",{detail:{kind:"rate",target:t},bubbles:!0,composed:!0}))}markInLibrary(e,t){this._patch(e,t?{in_library:!0,uri:t}:{in_library:!0})}patchSongs(e){let t=new Map(e.map(i=>[i.song_id,i.change])),s=i=>i.map(n=>{let a=n.song_id?t.get(n.song_id):void 0;return a?{...n,...a}:n});if(this._items&&(this._items=s(this._items)),this._found){let i=this._found;this._found=Object.fromEntries(Dt.map(n=>[n,s(i[n]??[])]))}this._stack=this._stack.map(i=>({...i,tracks:i.tracks?s(i.tracks):null})),this._discover&&(this._discover={...this._discover,rows:this._discover.rows.map(i=>({...i,items:s(i.items)}))})}patchSong(e,t){this._patch(e,t)}_patch(e,t){let s=i=>i.map(n=>n.uri===e?{...n,...t}:n);if(this._items&&(this._items=s(this._items)),this._found){let i=this._found;this._found=Object.fromEntries(Dt.map(n=>[n,s(i[n]??[])]))}this._stack=this._stack.map(i=>({...i,tracks:i.tracks?s(i.tracks):null,albums:s(i.albums)})),this._discover&&(this._discover={...this._discover,rows:this._discover.rows.map(i=>({...i,items:s(i.items)}))})}_fail(e){this._toast(x(this.hass)("failed",{detail:e?.message??String(e)}))}_toast(e,t){this.dispatchEvent(new CustomEvent("mx-toast",{detail:{text:e,undo:t},bubbles:!0,composed:!0}))}};h([w({attribute:!1})],V.prototype,"hass",2),h([w({attribute:!1})],V.prototype,"snapshot",2),h([w({attribute:!1})],V.prototype,"player",2),h([w({type:Boolean})],V.prototype,"playing",2),h([g()],V.prototype,"_category",2),h([g()],V.prototype,"_favorites",2),h([g()],V.prototype,"_sorts",2),h([g()],V.prototype,"_query",2),h([g()],V.prototype,"_items",2),h([g()],V.prototype,"_more",2),h([g()],V.prototype,"_loading",2),h([g()],V.prototype,"_found",2),h([g()],V.prototype,"_elsewhere",2),h([g()],V.prototype,"_stack",2),h([g()],V.prototype,"_open",2),h([g()],V.prototype,"_confirm",2),h([g()],V.prototype,"_confirmShuffle",2),h([g()],V.prototype,"_confirmRun",2),h([g()],V.prototype,"_discover",2),h([g()],V.prototype,"_discoverLoading",2),h([g()],V.prototype,"_follow",2),h([g()],V.prototype,"_removing",2),h([g()],V.prototype,"_ghosts",2),h([g()],V.prototype,"_wide",2),h([g()],V.prototype,"_prefs",2),h([g()],V.prototype,"_selecting",2),h([g()],V.prototype,"_picked",2),h([g()],V.prototype,"_expanded",2),h([g()],V.prototype,"_renaming",2),h([g()],V.prototype,"_deleting",2),h([g()],V.prototype,"_plBusy",2);function hr(d,o){return o.media_type==="album"?[o.artists.join(", "),o.year].filter(Boolean).join(" \xB7 "):o.media_type==="artist"?d("cat_artist_one"):o.media_type==="playlist"?o.owner||d("cat_playlist_one"):o.artists.join(", ")}function Ot(d){return d.media_type==="playlist"&&d.provider==="mixtape"}function Mn(d){return d.map(o=>o.uri?o:{...o,uri:""})}function Pn(d){if(!d||d==="library")return"";let o=d.split("--")[0];return cr[o]??""}function Ne(d){return d.version?`${d.title} (${d.version})`:d.title}function Cn(d){return d.version&&d.version_label?d.title:Ne(d)}function Rn(d,o){return o.shared?o.own===!1&&o.owner_name?`${d("tag_shared")} \xB7 ${d("tag_of",{name:o.owner_name})}`:d("tag_shared"):""}function Xs(d){return d.media_type==="track"?d.artists.join(", "):d.media_type==="album"?[d.artists.join(", "),d.year].filter(Boolean).join(" \xB7 "):d.media_type==="playlist"?d.owner:""}customElements.get("cloudless-mixtape-library")||customElements.define("cloudless-mixtape-library",V);var ur=.3,_r=.5,qn=10,ti=(d,o)=>Math.max(-qn,Math.min(qn,Math.round((d+o*_r)*2)/2));function si(d,o){let e=x(d);if(Math.abs(o)<.01)return e("lyrics_offset_none");let t=Math.abs(o).toLocaleString(d?.language,{maximumFractionDigits:1});return e(o>0?"lyrics_offset_later":"lyrics_offset_earlier",{n:t})}var X=class extends T{constructor(){super(...arguments);this.player="";this.song="";this.position=0;this.reportedAt=Number.NaN;this.duration=0;this.playing=!1;this.online=!0;this.offset=0;this.big=!1;this.brief=!1;this.ahead=!0;this._offset=null;this._lyrics=null;this._loading=!1;this._now=Date.now();this._for="";this._line=-1;this._ticker=new De(()=>this._now=Date.now())}disconnectedCallback(){super.disconnectedCallback(),this._ticker.stop(),window.clearTimeout(this._offsetTimer)}static{this.styles=E`
    :host {
      display: block;
      position: relative;
      overflow: hidden;
    }
    .scroll {
      position: relative;
      height: 100%;
      overflow-y: auto;
      overscroll-behavior: contain;
      scrollbar-width: none;
      mask-image: linear-gradient(180deg, transparent 0, #000 14%, #000 82%, transparent 100%);
      -webkit-mask-image: linear-gradient(180deg, transparent 0, #000 14%, #000 82%, transparent 100%);
    }
    .scroll::-webkit-scrollbar {
      display: none;
    }
    .lines {
      display: grid;
      gap: 0.5em;
      padding: 30% 4px 40%;
      font-size: clamp(17px, 5.6cqmin, 26px);
      font-weight: 700;
      line-height: 1.25;
      letter-spacing: -0.01em;
    }
    .line {
      color: rgba(255, 255, 255, 0.38);
      transition:
        color 0.3s ease,
        transform 0.3s ease;
      transform-origin: left center;
    }
    .line.past {
      color: rgba(255, 255, 255, 0.55);
    }
    .line.now {
      color: #fff;
      transform: scale(1.03);
    }
    .line.gap {
      min-height: 0.6em;
    }
    .plain {
      white-space: pre-line;
      padding: 18% 4px 30%;
      font-size: clamp(15px, 4.6cqmin, 20px);
      font-weight: 600;
      line-height: 1.45;
      color: rgba(255, 255, 255, 0.9);
    }
    .note {
      display: grid;
      place-items: center;
      height: 100%;
      min-height: 120px;
      color: rgba(255, 255, 255, 0.7);
      font-size: 15px;
      text-align: center;
    }
    .source {
      padding: 0 4px 24px;
      font-size: 11.5px;
      font-weight: 500;
      color: rgba(255, 255, 255, 0.55);
    }
    .shift {
      position: absolute;
      bottom: 4px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      width: max-content;
      max-width: 100%;
      padding: 3px;
      border-radius: 999px;
      background: rgba(0, 0, 0, 0.45);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      font-size: 12.5px;
      font-weight: 600;
      color: rgba(255, 255, 255, 0.85);
      opacity: 0.55;
      transition: opacity 0.2s;
    }
    :host(:hover) .shift,
    .shift:focus-within,
    .shift.moved {
      opacity: 1;
    }
    :host([big]) .lines {
      padding: 16vh 3vmin 40vh 0;
      font-size: var(--mx-lyrics-size, 6.4vmin);
      line-height: 1.18;
    }
    :host([big]) .lines,
    :host([brief]) .line {
      animation: lines-in calc(var(--mx-motion, 1) * 0.7s) ease;
    }
    @keyframes lines-in {
      from {
        opacity: 0;
      }
    }
    :host([big]) .line {
      color: rgba(255, 255, 255, 0.46);
    }
    :host([big]) .line.past {
      color: rgba(255, 255, 255, 0.26);
    }
    :host([big]) .line.now {
      color: #fff;
    }
    :host([big]) .plain {
      padding: 10vh 3vmin 20vh 0;
      font-size: 4vmin;
    }
    :host([brief]) .line {
      font-size: 0.72em;
      font-weight: 700;
      line-height: 1.25;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      transition: none;
    }
    :host([brief]) .line.now {
      font-size: 1em;
      transform: none;
    }
    .shift button {
      all: unset;
      display: grid;
      place-items: center;
      width: 30px;
      height: 30px;
      border-radius: 50%;
      cursor: pointer;
    }
    .shift button:hover,
    .shift button:focus-visible {
      background: rgba(255, 255, 255, 0.14);
    }
    .shift .ic {
      width: 18px;
      height: 18px;
      fill: currentColor;
    }
    .shift span {
      min-width: 9.5em;
      text-align: center;
      font-variant-numeric: tabular-nums;
    }
    @media (prefers-reduced-motion: reduce) {
      .line {
        transition: none;
      }
    }
  `}willUpdate(e){e.has("offset")&&this._offset!==null&&Math.abs(this.offset-this._offset)<.01&&(this._offset=null);let t=`${this.player}|${this.song}|${this.online}`;t!==this._for&&this.hass&&this.player&&this.song&&(this._for=t,this._load(t))}async _load(e){this._loading=!0,this._lyrics=null,this._line=-1;try{let t=await this.hass.callWS({type:"cloudless_mixtape/lyrics",player_id:this.player,online:this.online});if(e!==this._for)return;this._lyrics=t,!t.synced&&!t.plain&&this.dispatchEvent(new CustomEvent("mx-wordless"))}catch{if(e!==this._for)return;this._lyrics=null,this.dispatchEvent(new CustomEvent("mx-wordless"))}finally{e===this._for&&(this._loading=!1)}}render(){let e=x(this.hass),t=this._lyrics;if(this._loading&&this.big)return p;if(this._loading)return r`<div class="note">…</div>`;if(!t||!t.synced&&!t.plain)return r`<div class="note">${e("lyrics_none")}</div>`;let s=t.source==="lrclib"?r`<div class="source">${e("lyrics_from_lrclib")}</div>`:p;if(this.brief&&!t.synced)return p;if(!t.synced)return r`<div class="scroll"><div class="plain">${t.plain}</div>${s}</div>`;let i=this._current(t.synced);if(this.brief){let[n,a]=[t.synced[i]?.[1],t.synced[i+1]?.[1]];return r`<div class="line now">${n||"\xA0"}</div>
        <div class="line">${a||"\xA0"}</div>`}return r`<div class="scroll">
        <div class="lines">
          ${t.synced.map(([,n],a)=>r`<div class="line ${a===i?"now":a<i?"past":""} ${n?"":"gap"}" data-line=${a}>${n}</div>`)}
        </div>
        ${s}
      </div>
      ${this.big?p:this._renderShift()}`}_renderShift(){let e=x(this.hass),t=this._offset??this.offset,s=si(this.hass,t);return r`<div class="shift ${this._offset!==null?"moved":""}" @click=${i=>i.stopPropagation()}>
      <button aria-label=${e("lyrics_earlier")} title=${e("lyrics_earlier")} @click=${()=>this._shift(-1)}>${u("minus")}</button>
      <span aria-live="polite">${s}</span>
      <button aria-label=${e("lyrics_later")} title=${e("lyrics_later")} @click=${()=>this._shift(1)}>${u("plus")}</button>
    </div>`}_shift(e){let t=ti(this._offset??this.offset,e);this._offset=t,window.clearTimeout(this._offsetTimer),this._offsetTimer=window.setTimeout(async()=>{try{await this.hass?.callWS({type:"cloudless_mixtape/lyrics/offset",player_id:this.player,seconds:t})}catch{this._offset===t&&(this._offset=null)}},600)}_current(e){let t=this._offset??this.offset,s=Mt(this.position,this.reportedAt,this.playing,this.duration,this._now)+(this.ahead?ur:0)-t,i=-1;for(let n=0;n<e.length&&e[n][0]<=s;n++)i=n;return i}updated(){let e=this._lyrics?.synced;if(this._ticker.run(this.isConnected&&this.playing&&!!e,250),!e)return;let t=this._current(e);if(t===this._line)return;this._line=t;let s=this.renderRoot.querySelector(`[data-line="${Math.max(t,0)}"]`);if(!s)return;let i=this.renderRoot.querySelector(".scroll");if(!i)return;let n=s.offsetTop-i.clientHeight*.4,a=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;i.scrollTo({top:Math.max(0,n),behavior:a?"auto":"smooth"})}};h([w({attribute:!1})],X.prototype,"hass",2),h([w()],X.prototype,"player",2),h([w()],X.prototype,"song",2),h([w({type:Number})],X.prototype,"position",2),h([w({type:Number})],X.prototype,"reportedAt",2),h([w({type:Number})],X.prototype,"duration",2),h([w({type:Boolean})],X.prototype,"playing",2),h([w({type:Boolean})],X.prototype,"online",2),h([w({type:Number})],X.prototype,"offset",2),h([w({type:Boolean,reflect:!0})],X.prototype,"big",2),h([w({type:Boolean,reflect:!0})],X.prototype,"brief",2),h([w({type:Boolean})],X.prototype,"ahead",2),h([g()],X.prototype,"_offset",2),h([g()],X.prototype,"_lyrics",2),h([g()],X.prototype,"_loading",2),h([g()],X.prototype,"_now",2);customElements.get("cloudless-mixtape-lyrics")||customElements.define("cloudless-mixtape-lyrics",X);async function ws(d,o){if(o.rotation||o.state!=="playing"&&o.state!=="paused")return 0;try{let e=await d.callWS({type:"cloudless_mixtape/queue",player_id:o.player_id});return e.total>10?e.total:0}catch{return 0}}var gr=350,fr=700,vr={rating_strength:1,date:"added",peak_days:0,steepness:1,curvature:-1,unrated_stars:3,weight_favorite:3,weight_other:1,weight_new:2,added_since:null,added_last_months:null,released_from:null,released_to:null,min_rating:null,include_unrated:!0,genres:[],repeat_hours:0,repeat_tracks:0,artist_gap:0,only_unrated:!1,playlist:null,skip_learning:!1,tags:[],tags_match:"any",tags_without:[]},In=[0,30,182,365,730,1826,3652],br=[null,1,3,6,12,24,60],Vn=[0,2,6,12,24,48,168],ae=class extends T{constructor(){super(...arguments);this.snapshot=null;this._draft=null;this._presetId=null;this._preview=null;this._genres=null;this._naming=!1;this._deleting=!1;this._busy=!1;this._playlists=null;this._curveAt=null;this._waiting=null;this._adopted="";this._previewFor="";this._heights=new Map;this._lastWaiting=null}static{this.styles=[z,I,He,E`
      .tags-filter {
        display: grid;
        gap: 8px;
        font-size: 14px;
      }
      .tags-body {
        display: grid;
        gap: 8px;
      }
      :host {
        display: block;
        color: var(--mx-text);
      }
      .state {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .state .what {
        min-width: 0;
        display: grid;
      }
      .state .name {
        font-size: 17px;
        font-weight: 650;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .preview {
        display: grid;
        gap: 6px;
      }
      .preview .line {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        gap: 12px;
        font-size: 14px;
      }
      .preview .line b {
        font-weight: 650;
      }
      .years {
        display: flex;
        gap: 8px;
        align-items: center;
      }
      .curve {
        display: grid;
        gap: 2px;
      }
      .curve .head {
        display: flex;
        justify-content: space-between;
        gap: 12px;
        min-height: 18px;
        font-size: 12.5px;
      }
      .curve svg {
        display: block;
        width: 100%;
        height: 76px;
        touch-action: pan-y;
        cursor: crosshair;
      }
      .curve .area {
        fill: color-mix(in srgb, var(--mx-accent) 22%, transparent);
      }
      .curve .line {
        fill: none;
        stroke: var(--mx-accent);
        stroke-width: 2px;
        stroke-linejoin: round;
      }
      .curve .cross {
        stroke: rgba(255, 255, 255, 0.55);
        stroke-width: 1px;
      }
      .curve .ticks {
        position: relative;
        height: 16px;
        font-size: 11px;
        color: var(--mx-sub);
      }
      .curve .ticks span {
        position: absolute;
        transform: translateX(-50%);
        white-space: nowrap;
      }
      .curve .ticks span:first-child {
        transform: none;
      }
      .curve .ticks span:last-child {
        transform: translateX(-100%);
      }
      .name-row {
        display: flex;
        gap: 8px;
      }
      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .confirm {
        display: grid;
        gap: 10px;
        margin-top: 10px;
        padding: 12px 14px;
        border-radius: 14px;
        background: rgba(34, 34, 42, 0.98);
        border: 1px solid var(--mx-line);
        box-shadow: 0 8px 28px rgba(0, 0, 0, 0.45);
        font-size: 14px;
      }
    `]}disconnectedCallback(){super.disconnectedCallback(),window.clearTimeout(this._previewTimer),this._applyTimer!==void 0&&(window.clearTimeout(this._applyTimer),this._applyTimer=void 0,this._apply())}_measureParts(){this.renderRoot?.querySelectorAll("[data-glide]").forEach(e=>this._heights.set(e.dataset.glide,e.offsetHeight))}updated(e){nn(this.renderRoot,this),this.renderRoot.querySelectorAll("[data-glide]").forEach(t=>{let s=this._heights.get(t.dataset.glide);s!==void 0&&e.size&&rn(t,s)})}willUpdate(){this._measureParts();let e=this.player?.rotation;if(e){let t=JSON.stringify([e.settings,e.preset_id]);t!==this._adopted&&this._applyTimer===void 0&&(this._adopted=t,this._draft={...e.settings},this._presetId=e.preset_id)}else if(!this._draft&&this.snapshot){let t=this.snapshot.presets[0];this._draft={...vr,...t?.settings??{}},this._presetId=t?.id??null}this._draft&&this._schedulePreview()}render(){let e=x(this.hass),t=this._draft;if(!this.snapshot||!t)return r`<p class="sub">${e("not_ready")}</p>`;let s=!!this.player?.rotation,i=this.snapshot.presets.find(a=>a.id===this._presetId),n=this.snapshot.settings.rating_mode==="stars";return r`
      <div class="group">
        <div class="state">
          <div class="what">
            <span class="sub">${e(s?"rotation_on":"rotation_off")}</span>
            <span class="name">${i?.name??e("rotation_custom")}</span>
          </div>
          <button class="pill ${s?"":"primary"}" ?disabled=${this._busy||!this.player} @click=${this._toggle}>
            ${u(s?"close":"shuffle")}<span>${e(s?"rotation_stop":"rotation_start")}</span>
          </button>
        </div>
        <cloudless-mixtape-fold .open=${!!this._waiting} .content=${()=>this._renderWaiting(e)}></cloudless-mixtape-fold>
        <div class="chips">
          ${this.snapshot.presets.map(a=>r`<button class="pill ${a.id===this._presetId?"on":""}" @click=${()=>this._choose(a)}>
                <span>${a.name}</span>
              </button>`)}
          <button
            class="pill ${t.only_unrated?"on":"quiet"}"
            title=${e("rating_round_hint")}
            ?disabled=${!this.player}
            @click=${this._ratingRound}
          >
            ${u("star")}<span>${e("rating_round")}</span>
          </button>
        </div>
        <div class="row">
          <span>${e("source")}</span>
          ${this._renderSource(e)}
        </div>
      </div>

      <div class="group">
        <h3>${e("preview")}</h3>
        <div data-glide="preview">${this._renderPreview(e)}</div>
      </div>

      <div class="group">
        <h3>${e("weighting")}</h3>
        ${n?this._slider(e,"rating_strength",0,3,.25,"rating_strength_low","rating_strength_high"):r`${this._slider(e,"weight_favorite",0,10,.5)} ${this._slider(e,"weight_other",0,10,.5)}
            ${this._slider(e,"weight_new",0,10,.5)}`}
        ${this._slider(e,"steepness",-2,3,.25,"steepness_low","steepness_high")} ${this._renderCurve(e)}
        <div class="row">
          <span>${e("date")}</span>
          <div class="segmented">
            ${["added","released"].map(a=>r`<button class=${t.date===a?"on":""} @click=${()=>this._set({date:a})}>
                  ${e(`date_${a}`)}
                </button>`)}
          </div>
        </div>
        <details>
          <summary><span>${e("details")}</span>${u("chevron")}</summary>
          <div class="body">
            <div class="row">
              <span>${e("peak")}</span>
              ${this._select(In.map(a=>[String(a),a?yr(e,a):e("peak_now")]),String(Dn(In,t.peak_days)),a=>this._set({peak_days:Number(a)}))}
            </div>
            ${this._slider(e,"curvature",-3,3,.5,"curvature_low","curvature_high")}
            ${n?this._slider(e,"unrated_stars",.5,5,.5):p}
          </div>
        </details>
      </div>

      <div class="group">
        <h3>${e("filters")}</h3>
        <div class="row">
          <span>${e("added_last")}</span>
          ${this._select(br.map(a=>[String(a??""),a?On(e,a):e("all")]),String(t.added_last_months??""),a=>this._set({added_last_months:a?Number(a):null}))}
        </div>
        ${n?r`<div class="row">
                <span>${e("min_rating")}</span>
                ${this._select([["",e("any")],...[1,2,3,4,5].map(a=>[String(a*20),"\u2605".repeat(a)])],String(t.min_rating??""),a=>this._set({min_rating:a?Number(a):null}))}
              </div>
              ${this._switch(e,"include_unrated")}`:p}
        ${this._switch(e,"only_unrated")}
        <div class="row">
          <span>${e("date_released")}</span>
          <div class="years">
            ${this._year(e,"released_from")}<span class="sub">–</span>${this._year(e,"released_to")}
          </div>
        </div>
        ${this._renderTags(e,t)}
        <details @toggle=${this._loadGenres}>
          <summary>
            <span>${e("genres")}${t.genres.length?r` <span class="sub">(${t.genres.length})</span>`:p}</span>
            ${u("chevron")}
          </summary>
          <div class="body">
            <div class="chips">
              ${(this._genres??t.genres).map(a=>r`<button class="pill ${t.genres.includes(a)?"on":""}" @click=${()=>this._genre(a)}>
                    <span>${a}</span>
                  </button>`)}
            </div>
          </div>
        </details>
      </div>

      <div class="group">
        <h3>${e("options")}</h3>
        <div class="row">
          <span>${e("repeat_hours")}</span>
          ${this._select(Vn.map(a=>[String(a),a?xr(e,a):e("off")]),String(Dn(Vn,t.repeat_hours)),a=>this._set({repeat_hours:Number(a)}))}
        </div>
        <div class="row">
          <span>${e("artist_gap")}</span>
          <input
            type="number"
            min="0"
            max="50"
            .value=${String(t.artist_gap)}
            @change=${a=>this._set({artist_gap:Number(a.target.value)||0})}
          />
        </div>
        ${this._switch(e,"skip_learning")}
        <p class="sub">${e("skip_learning_hint")}</p>
      </div>

      <div class="group" data-glide="save">
        ${oe(this._naming?"naming":this._deleting?"deleting":"actions",r`<div class="mx-fade-in">${this._renderSave(e,i)}</div>`)}
      </div>
    `}_slider(e,t,s,i,n,a,l){let c=Number(this._draft[t]);return r`<div class="field">
      <div class="head"><label for=${t}>${e(t)}</label><span class="sub">${c.toLocaleString(this.hass?.language)}</span></div>
      <cloudless-mixtape-steady class="steady">
        <input
          id=${t}
          type="range"
          min=${s}
          max=${i}
          step=${n}
          .value=${String(c)}
          @input=${_=>this._set({[t]:Number(_.target.value)})}
        />
      </cloudless-mixtape-steady>
      ${a&&l?r`<div class="ends"><span>${e(a)}</span><span>${e(l)}</span></div>`:p}
    </div>`}_select(e,t,s){return r`<select @change=${i=>s(i.target.value)}>
      ${e.map(([i,n])=>r`<option value=${i} ?selected=${i===t}>${n}</option>`)}
    </select>`}_switch(e,t){let s=this._draft[t];return r`<div class="row">
      <span>${e(t)}</span>
      <button
        class="switch ${s?"on":""}"
        role="switch"
        aria-checked=${s?"true":"false"}
        aria-label=${e(t)}
        @click=${()=>this._set({[t]:!s})}
      ></button>
    </div>`}_year(e,t){let s=this._draft[t];return r`<input
      type="number"
      min="1900"
      max="2100"
      placeholder=${e("year_hint")}
      aria-label=${e(t)}
      .value=${s?s.slice(0,4):""}
      @change=${i=>{let n=i.target.value.trim(),a=/^\d{4}$/.test(n);this._set({[t]:a?t==="released_from"?`${n}-01-01`:`${n}-12-31`:null})}}
    />`}_renderSource(e){let t=this._draft.playlist,s=this._playlists??(t?[t]:[]),i=n=>`${n.provider}|${n.item_id}`;return r`<select
      aria-label=${e("source")}
      @focus=${this._loadPlaylists}
      @pointerdown=${this._loadPlaylists}
      @change=${n=>{let a=n.target.value;this._set({playlist:s.find(l=>i(l)===a)??null})}}
    >
      <option value="" ?selected=${!t}>${e("source_library")}</option>
      ${s.map(n=>r`<option value=${i(n)} ?selected=${!!t&&i(t)===i(n)}>${n.name}</option>`)}
    </select>`}async _loadPlaylists(){if(!(this._playlists||!this.hass)){this._playlists=this._draft?.playlist?[this._draft.playlist]:[];try{let e=await this.hass.callWS({type:"cloudless_mixtape/library/list",media_type:"playlist",limit:200});this._playlists=e.items.map(t=>({item_id:t.item_id,provider:t.provider,name:t.title}))}catch{}}}_renderCurve(e){let t=this._draft,s=300,i=76,n=4,a=3,l=20*365.25,c=M=>n+(Math.log(M)-Math.log(a))/(Math.log(l)-Math.log(a))*(s-2*n),_=64,m=[];for(let M=0;M<=_;M++){let L=Math.exp(Math.log(a)+M/_*(Math.log(l)-Math.log(a)));m.push([L,c(L),en(L*86400,t)])}let v=Math.max(...m.map(([,,M])=>M))||1,b=M=>i-n-M/v*(i-2*n),f=m.map(([,M,L],q)=>`${q?"L":"M"}${M.toFixed(1)},${b(L).toFixed(1)}`).join(""),$=`${f}L${(s-n).toFixed(1)},${i-n}L${n},${i-n}Z`,k=[[7,e("age_now")],[365.25,Je(365.25,this.hass?.language??"en")],[5*365.25,Je(5*365.25,this.hass?.language??"en")],[l,Je(l,this.hass?.language??"en")]],C=this._curveAt===null?null:m[this._curveAt],A=M=>{let L=M.currentTarget.getBoundingClientRect(),q=Math.min(1,Math.max(0,(M.clientX-L.left)/L.width));this._curveAt=Math.round(q*_)};return r`<div class="curve">
      <div class="head"><span class="sub">${e("curve")}</span>
        <span class="sub">${C?e("curve_hover",{age:Je(C[0],this.hass?.language??"en"),n:(C[2]/v).toLocaleString(this.hass?.language,{maximumFractionDigits:2})}):""}</span>
      </div>
      <svg
        viewBox="0 0 ${s} ${i}"
        preserveAspectRatio="none"
        role="img"
        aria-label=${e("curve")}
        @pointermove=${A}
        @pointerdown=${A}
        @pointerleave=${()=>this._curveAt=null}
      >
        <path class="area" d=${$}></path>
        <path class="line" d=${f} vector-effect="non-scaling-stroke"></path>
        ${C?r`<line class="cross" x1=${C[1]} x2=${C[1]} y1=${n} y2=${i-n} vector-effect="non-scaling-stroke"></line>`:p}
      </svg>
      <div class="ticks">
        ${k.map(([M,L])=>r`<span style="left:${c(M)/s*100}%">${L}</span>`)}
      </div>
    </div>`}_renderPreview(e){let t=this._preview;if(!t)return r`<p class="sub">…</p>`;if(!t.songs)return r`<p class="sub">${e("preview_empty")}</p>`;let s=i=>Math.round(i).toLocaleString(this.hass?.language);return r`<div class="preview">
      ${t.groups.map(i=>r`<div class="line">
            <span>${e(`group_${i.group}`)} <span class="sub">· ${e("group_count",{n:s(i.songs)})}</span></span>
            <b>${os(e,i.interval_days)??""}</b>
          </div>`)}
      <span class="sub">${e("preview_songs",{n:s(t.songs),p:s(t.plays_per_day)})}</span>
    </div>`}_renderSave(e,t){if(this._naming)return r`<form class="name-row" @submit=${this._saveNew}>
        <input type="text" name="name" maxlength="80" required placeholder=${e("preset_name")} aria-label=${e("preset_name")} />
        <button class="pill primary" ?disabled=${this._busy}>${e("save")}</button>
        <button class="pill quiet" type="button" @click=${()=>this._naming=!1}>${e("cancel")}</button>
      </form>`;if(this._deleting&&t)return r`<div class="row">
        <span>${e("delete_confirm",{name:t.name})}</span>
        <div class="actions">
          <button class="pill danger" ?disabled=${this._busy} @click=${()=>this._delete(t)}>${e("delete")}</button>
          <button class="pill quiet" @click=${()=>this._deleting=!1}>${e("cancel")}</button>
        </div>
      </div>`;let s=!!t&&JSON.stringify(t.settings)!==JSON.stringify(this._draft);return r`<div class="actions">
      <button class="pill" @click=${this._startNaming}>${e("save_preset")}</button>
      ${s?r`<button class="pill" ?disabled=${this._busy} @click=${()=>this._update(t)}>
            <span>${e("update_preset",{name:t.name})}</span>
          </button>`:p}
      ${t?r`<button class="pill quiet danger" @click=${()=>this._deleting=!0}>${u("trash")}<span>${e("delete_preset")}</span></button>`:p}
    </div>`}get _playerId(){return this.player?.player_id}_set(e){this._draft={...this._draft,...e},this.player?.rotation&&(window.clearTimeout(this._applyTimer),this._applyTimer=window.setTimeout(()=>{this._applyTimer=void 0,this._apply()},fr))}async _apply(){!this._playerId||!this._draft||!this.hass||await this._call({type:"cloudless_mixtape/rotation/start",player_id:this._playerId,...this._start(this._draft)})}async _ratingRound(){if(!this._playerId||!this._draft)return;let e={...this._draft,only_unrated:!this._draft.only_unrated};this._draft=e,window.clearTimeout(this._applyTimer),this._applyTimer=void 0;let t={type:"cloudless_mixtape/rotation/start",player_id:this._playerId,...this._start(e)};this.player?.rotation?await this._call(t):e.only_unrated&&await this._startFresh(t)}_renderTags(e,t){let s=[...this.snapshot?.tags??[]].sort(Rt),i=t.tags??[],n=t.tags_without??[],a=i.length+n.length,l=s.some(c=>c.shared&&(i.includes(c.id)||n.includes(c.id)));return r`<div class="tags-filter">
      <span>${e("mix_tags")}${a?r` <span class="sub">(${a})</span>`:p}</span>
      <div class="tags-body">
        ${s.length?r`<div class="chips">
                ${s.map(c=>{let _=i.includes(c.id)?"all":n.includes(c.id)?"not":"",m=_==="all"?e("mix_tag_with",{name:c.name}):_==="not"?e("mix_tag_without",{name:c.name}):c.name;return r`<button
                    class="tag-chip ${_}"
                    style="--tag:${me(c.color)}"
                    aria-label=${m}
                    title=${m}
                    @click=${()=>this._tag(c.id)}
                  >
                    <i class="dot"></i>${c.shared?u("people","shared-ic"):p}<span>${c.name}</span>
                  </button>`})}
              </div>
              <p class="sub">${e("mix_tags_hint")}</p>
              ${i.length>=2?r`<div class="row mx-fade-in">
                    <span>${e("mix_tags_match")}</span>
                    <div class="segmented">
                      ${["any","all"].map(c=>r`<button class=${(t.tags_match??"any")===c?"on":""} @click=${()=>this._set({tags_match:c})}>
                            ${e(c==="any"?"mix_tags_any":"mix_tags_all")}
                          </button>`)}
                    </div>
                  </div>`:p}
              ${l?r`<p class="sub">${e("mix_tags_shared")}</p>`:p}`:r`<p class="sub">${e("mix_tags_none")}</p>`}
      </div>
    </div>`}_tag(e){let t=this._draft.tags??[],s=this._draft.tags_without??[];t.includes(e)?this._set({tags:t.filter(i=>i!==e),tags_without:[...s,e]}):s.includes(e)?this._set({tags_without:s.filter(i=>i!==e)}):this._set({tags:[...t,e]})}_genre(e){let t=this._draft.genres;this._set({genres:t.includes(e)?t.filter(s=>s!==e):[...t,e]})}async _choose(e){window.clearTimeout(this._applyTimer),this._applyTimer=void 0,this._draft={...e.settings},this._presetId=e.id,this._deleting=this._naming=!1,this.player?.rotation&&this._playerId&&await this._call({type:"cloudless_mixtape/rotation/start",player_id:this._playerId,preset:e.id})}async _toggle(){if(this._playerId){if(this.player?.rotation){window.clearTimeout(this._applyTimer),this._applyTimer=void 0,await this._call({type:"cloudless_mixtape/rotation/stop",player_id:this._playerId});return}await this._startFresh({type:"cloudless_mixtape/rotation/start",player_id:this._playerId,...this._start(this._draft)})}}async _startFresh(e){if(!this.hass||!this.player)return;this._busy=!0;let t=await ws(this.hass,this.player);this._busy=!1,t?this._waiting={count:t,message:e}:await this._call(e)}async _answerWaiting(e){let t=this._waiting;this._waiting=null,t&&await this._call({...t.message,upcoming:e})}_renderWaiting(e){this._waiting&&(this._lastWaiting=this._waiting);let t=this._waiting??this._lastWaiting;return t?r`<div class="confirm" role="alertdialog">
      <span>${e("waiting_question",{n:t.count})}</span>
      <div class="chips">
        <button class="pill primary" ?disabled=${this._busy} @click=${()=>this._answerWaiting("replace")}>${e("replace")}</button>
        <button class="pill" ?disabled=${this._busy} @click=${()=>this._answerWaiting("keep")}>${e("start_after")}</button>
        <button class="pill quiet" @click=${()=>this._waiting=null}>${e("cancel")}</button>
      </div>
    </div>`:p}_start(e){let t=this.snapshot?.presets.find(s=>s.id===this._presetId);return t?JSON.stringify(t.settings)===JSON.stringify(e)?{preset:t.id}:{preset:t.id,settings:e}:{settings:e}}async _startNaming(){this._naming=!0,await this.updateComplete,this.renderRoot.querySelector('input[name="name"]')?.focus()}async _saveNew(e){e.preventDefault();let t=String(new FormData(e.target).get("name")??"").trim();if(!t)return;let s=await this._call({type:"cloudless_mixtape/presets/save",name:t,settings:this._draft});s&&s!==!0&&(this._naming=!1,this._presetId=s.preset_id,this._toast(x(this.hass)("saved")))}async _update(e){await this._call({type:"cloudless_mixtape/presets/save",name:e.name,settings:this._draft,preset_id:e.id})&&this._toast(x(this.hass)("saved"))}async _delete(e){await this._call({type:"cloudless_mixtape/presets/delete",preset_id:e.id}),this._deleting=!1,this._presetId=null}async _loadGenres(e){if(!(!e.target.open||this._genres||!this.hass))try{this._genres=await this.hass.callWS({type:"cloudless_mixtape/genres"})}catch{this._genres=[]}}async _call(e){if(this.hass){this._busy=!0;try{return await this.hass.callWS(e)??!0}catch(t){this._toast(x(this.hass)("failed",{detail:t?.message??String(t)}));return}finally{this._busy=!1}}}_toast(e){this.dispatchEvent(new CustomEvent("mx-toast",{detail:{text:e},bubbles:!0,composed:!0}))}_schedulePreview(){let e=JSON.stringify(this._draft);e!==this._previewFor&&(this._previewFor=e,window.clearTimeout(this._previewTimer),this._previewTimer=window.setTimeout(async()=>{if(this.hass)try{let t=await this.hass.callWS({type:"cloudless_mixtape/rotation/preview",settings:JSON.parse(e)});e===this._previewFor&&(this._preview=t)}catch{}},gr))}};h([w({attribute:!1})],ae.prototype,"hass",2),h([w({attribute:!1})],ae.prototype,"snapshot",2),h([w({attribute:!1})],ae.prototype,"player",2),h([g()],ae.prototype,"_draft",2),h([g()],ae.prototype,"_presetId",2),h([g()],ae.prototype,"_preview",2),h([g()],ae.prototype,"_genres",2),h([g()],ae.prototype,"_naming",2),h([g()],ae.prototype,"_deleting",2),h([g()],ae.prototype,"_busy",2),h([g()],ae.prototype,"_playlists",2),h([g()],ae.prototype,"_curveAt",2),h([g()],ae.prototype,"_waiting",2);function Dn(d,o){return d.reduce((e,t)=>Math.abs(t-o)<Math.abs(e-o)?t:e)}function On(d,o){return o%12===0?o===12?d("year"):d("years",{n:o/12}):o===1?d("month"):d("months",{n:o})}function yr(d,o){return On(d,Math.max(1,Math.round(o/30.44)))}function xr(d,o){return o===168?d("week"):o>=48?d("days",{n:o/24}):d("hours",{n:o})}customElements.get("cloudless-mixtape-mix")||customElements.define("cloudless-mixtape-mix",ae);var wr=2e3,$r=20,kr=9,Nn=2,Sr=["calm","gentle","balanced","party"],Tr=[0,1,2,3,4],Er=["cover","stage","palette","white"],Ar=["beats","bass","loudness","highs"],Lr=6,Mr=["#ff3d71","#7c4dff","#00c2ff"];function $s(d,o){return o?o.name||(Sr.includes(o.id)?d(`lights_mode_${o.id}`):o.id):""}function Ss(d,o){d.dispatchEvent(new CustomEvent("mx-toast",{detail:{text:o},bubbles:!0,composed:!0}))}var ni=[z,E`
    :host {
      display: block;
      color: var(--mx-text);
    }
    p {
      margin: 0;
    }
    .rows {
      display: grid;
      gap: 2px;
    }
    .line {
      display: flex;
      align-items: center;
      gap: 10px;
      min-height: 46px;
    }
    .line select {
      flex: none;
      max-width: 45%;
    }
    .pick {
      flex: 1;
      min-width: 0;
      display: flex;
      align-items: center;
      gap: 12px;
      min-height: 46px;
      text-align: left;
      font-size: 15px;
    }
    .pick > span,
    .line > .what {
      min-width: 0;
      flex: 1;
      display: grid;
      gap: 1px;
    }
    .pick b,
    .what b {
      font-weight: 500;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .box {
      flex: none;
      width: 22px;
      height: 22px;
      border-radius: 6px;
      border: 2px solid var(--mx-sub);
      display: grid;
      place-items: center;
      transition: background-color 0.15s;
    }
    .box .ic {
      width: 16px;
      height: 16px;
      opacity: 0;
    }
    .on > .box {
      background: var(--mx-accent);
      border-color: var(--mx-accent);
      color: var(--mx-on-accent);
    }
    .on > .box .ic {
      opacity: 1;
    }
    .top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      min-height: 36px;
    }
    .top .chips {
      justify-content: flex-end;
    }
    .note {
      display: grid;
      margin: 10px 0;
      gap: 10px;
      justify-items: start;
      padding: 10px 12px;
      border-radius: 12px;
      background: rgba(255, 193, 94, 0.13);
      border: 1px solid rgba(255, 193, 94, 0.4);
      font-size: 13.5px;
    }
    .note.plain {
      background: rgba(255, 255, 255, 0.05);
      border-color: var(--mx-line);
    }
    .sliders {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
      gap: 10px 20px;
    }
    .list {
      max-height: 300px;
      overflow-y: auto;
      overscroll-behavior: contain;
    }
    .form {
      display: grid;
      gap: 12px;
      padding: 6px 0 10px;
    }
    .form input[type="text"],
    input[type="search"] {
      width: 100%;
    }
    .head-row {
      flex: 1;
      min-width: 0;
      display: flex;
      align-items: center;
      gap: 10px;
      min-height: 46px;
      text-align: left;
      font-size: 15px;
    }
    .head-row > span {
      flex: 1;
      min-width: 0;
      display: grid;
      gap: 1px;
    }
    .head-row .ic {
      width: 20px;
      height: 20px;
      color: var(--mx-sub);
      transition: transform 0.2s;
    }
    .head-row.open .ic {
      transform: rotate(180deg);
    }
    .palette {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }
    input[type="color"] {
      width: 40px;
      height: 36px;
      padding: 2px;
      border-radius: 10px;
      border: 1px solid var(--mx-line);
      background: rgba(255, 255, 255, 0.08);
      cursor: pointer;
    }
    .stepper {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .stepper span {
      min-width: 108px;
      text-align: center;
      font-size: 13.5px;
    }
  `];function ks(d,o,e,t={}){let s=i=>Number(i.target.value);return r`<div class="field">
    <div class="head"><span>${d}</span><span class="sub">${t.text??`${o} %`}</span></div>
    <input
      type="range"
      min=${t.min??0}
      max=${t.max??100}
      step=${t.step??5}
      aria-label=${d}
      .value=${String(o)}
      @input=${i=>t.input?.(s(i))}
      @change=${i=>e(s(i))}
    />
    ${t.ends?r`<div class="ends"><span>${t.ends[0]}</span><span>${t.ends[1]}</span></div>`:p}
  </div>`}function Nt(d,o,e,t=""){return r`<div class="line">
    <span class="what"><span>${d}</span>${t?r`<span class="sub">${t}</span>`:p}</span>
    <button class="switch ${o?"on":""}" role="switch" aria-checked=${o?"true":"false"} aria-label=${d} @click=${()=>e(!o)}></button>
  </div>`}function ii(d,o,e,t=p,s=!1){return r`<button class="pick ${o?"on":""}" role="checkbox" aria-checked=${o?"true":"false"} aria-label=${d} ?disabled=${s} @click=${e}>
    <i class="box">${u("check")}</i><span><b>${d}</b>${t}</span>
  </button>`}function Wn(d,o,e,t,s,i,n=()=>p){let a=e.trim().toLocaleLowerCase(),l=a?o.filter(c=>c.name.toLocaleLowerCase().includes(a)):o;return r`${o.length>=kr?r`<input
          type="search"
          .value=${e}
          placeholder=${d("lights_search")}
          aria-label=${d("lights_search")}
          @input=${c=>t(c.target.value)}
        />`:p}
    <div class="rows list">
      ${l.map(c=>ii(c.name,s(c),()=>i(c),n(c)))}
      ${l.length?p:r`<p class="sub">${d("lights_none_found")}</p>`}
    </div>`}var st=class extends T{constructor(){super(...arguments);this._view=null;this._failed="";this._asked=0}async _load(){if(!this.hass)return;let e=++this._asked;try{let t=await this.hass.callWS({type:"cloudless_mixtape/lights",...this._target?{player_id:this._target}:{}});e===this._asked&&(this._view=t)}catch(t){e===this._asked&&!this._view&&(this._failed=t?.message??String(t))}}async _send(e,t={}){if(!this.hass)return;let s=++this._asked;try{let i=await this.hass.callWS({type:`cloudless_mixtape/lights/${e}`,...t});return s===this._asked&&(i&&Array.isArray(i.areas)?this._view=i:await this._load()),i??!0}catch(i){Ss(this,x(this.hass)("failed",{detail:i?.message??String(i)})),await this._load();return}}};h([w({attribute:!1})],st.prototype,"hass",2),h([g()],st.prototype,"_view",2),h([g()],st.prototype,"_failed",2);var ge=class extends st{constructor(){super(...arguments);this.player="";this.revision=0;this.names=e=>e;this._adding=!1;this._search="";this._naming=!1;this._asking=!1;this._strength=null;this._brightness=null}static{this.styles=ni}get _target(){return this.player}updated(e){this.hass&&this.player&&(e.has("player")||e.has("revision")||e.has("hass")&&!this._view&&!this._failed)&&this._load()}render(){let e=x(this.hass),t=this._view;if(!t)return r`<p class="sub">${this._failed||e("loading")}</p>`;if(!t.lamps.length)return r`<p class="sub">${e("lights_no_lamps")}</p>`;let s=t.show,i=s?.choice??{},n=new Map(t.lamps.map(f=>[f.id,f])),a=Object.keys(i).filter(f=>f.startsWith("light.")&&n.has(f)&&!t.areas.some($=>$.key===f)),l=t.areas.filter(f=>!f.hidden||f.key in i),c=Object.keys(t.last?.choice??{}).filter(f=>n.has(f)||t.areas.some($=>$.key===f)),_=!!this.hass?.user?.is_admin,m=f=>this._set(f),v=f=>{let{[f]:$,...k}=i;m(k)},b=f=>r`<select aria-label=${e("lights_mode")} @change=${$=>m({...i,[f]:$.target.value})}>
      ${t.modes.map($=>r`<option value=${$.id} ?selected=${$.id===i[f]}>${$s(e,$)}</option>`)}
    </select>`;return r`<div class="top">
        <span class="sub">${e(s?`lights_state_${s.state}`:"lights_hint")}</span>
        <span class="chips">
          ${s?r`<button class="pill" @click=${()=>this._send("stop",{player_id:this.player})}><span>${e("lights_off")}</span></button>`:c.length?r`<button class="pill primary" @click=${()=>m(Object.fromEntries(c.map(f=>[f,t.last.choice[f]])))}>${u("undo")}<span>${e("lights_last")}</span></button>`:p}
        </span>
      </div>
      ${s?.problem?this._renderProblem(e,s.problem):p}
      ${t.bridges.some(f=>!f.paired)?r`<div class="note plain"><span>${e(_?"lights_pair_first":"lights_pair_first_admin")}</span></div>`:p}
      ${l.length?r`<div class="group">
            <h3>${e("lights_areas")}</h3>
            <div class="rows">
              ${l.map(f=>r`<div class="line">
                  ${ii(f.name,f.key in i,()=>f.key in i?v(f.key):m({...i,[f.key]:f.mode}),this._areaNote(e,t,f,i))}
                  ${f.key in i?b(f.key):p}
                </div>`)}
            </div>
          </div>`:p}
      <div class="group">
        <h3>${e("lights_single")}</h3>
        <div class="rows">
          ${a.map(f=>r`<div class="line">${ii(n.get(f).name,!0,()=>v(f),this._lampNote(e,n.get(f)))}${b(f)}</div>`)}
        </div>
        <div class="chips">
          <button class="pill ${this._adding?"on":""}" aria-expanded=${this._adding?"true":"false"} @click=${()=>this._adding=!this._adding}>
            ${u("plus")}<span>${e("lights_add")}</span>
          </button>
          ${_&&a.length?r`<button class="pill quiet" @click=${()=>this._naming=!this._naming}>${u("save")}<span>${e("lights_save_area")}</span></button>`:p}
        </div>
        ${this._naming&&a.length?r`<form class="line" @submit=${f=>this._saveArea(f,a)}>
              <input type="text" name="name" maxlength="40" required placeholder=${e("lights_area_name")} aria-label=${e("lights_area_name")} />
              <button class="pill primary"><span>${e("save")}</span></button>
            </form>`:p}
        ${this._adding?Wn(e,t.lamps,this._search,f=>this._search=f,f=>f.id in i,f=>f.id in i?v(f.id):m({...i,[f.id]:"balanced"}),f=>this._lampNote(e,f)):p}
      </div>
      ${s?.out.length?r`<div class="group">
            <h3>${e("lights_out")}</h3>
            <div class="rows">
              ${s.out.map(f=>r`<div class="line">
                  <span class="what"><b>${n.get(f)?.name??f}</b></span>
                  <button class="pill" @click=${()=>this._send("set",{player_id:this.player,again:[f]})}><span>${e("lights_again")}</span></button>
                </div>`)}
            </div>
          </div>`:p}
      ${s?r`<div class="group sliders">
            ${ks(e("lights_strength"),this._strength??s.strength,f=>this._slide({strength:f}),{input:f=>this._strength=f,ends:[e("lights_calmer"),e("lights_stronger")]})}
            ${ks(e("lights_brightness"),this._brightness??s.brightness,f=>this._slide({brightness:f}),{min:5,input:f=>this._brightness=f,ends:[e("lights_darker"),e("lights_brighter")]})}
          </div>`:p}`}_renderProblem(e,t){let s=t.detail;return t.key==="bridge_busy"?r`<div class="note" role="status">
        <span>${e("lights_busy",{name:s||"?"})}</span>
        ${this._asking?r`<span>${e("lights_take_over_sure")}</span>
              <span class="chips">
                <button class="pill primary" @click=${()=>(this._asking=!1,this._send("take_over",{player_id:this.player}))}><span>${e("lights_take_over")}</span></button>
                <button class="pill quiet" @click=${()=>this._asking=!1}><span>${e("cancel")}</span></button>
              </span>`:r`<button class="pill" @click=${()=>this._asking=!0}><span>${e("lights_take_over")}</span></button>`}
      </div>`:r`<div class="note" role="status"><span>${e({lights_cannot_join:"lights_problem_join",bridge_unpaired:"lights_problem_unpaired",bridge_unreachable:"lights_problem_unreachable"}[t.key]??"lights_problem",{detail:s})}</span></div>`}_areaNote(e,t,s,i){let n=t.modes.find(_=>_.id===(i[s.key]??s.mode));if(!(s.key in i))return p;let a=t.show?.zones.find(_=>_.key===s.key),l=a?a.fast.length+a.slow.length:s.lamps.length,c=a?a.slow.length:s.lamps.filter(_=>!t.lamps.find(m=>m.id===_)?.fast).length;return!n||n.pulse===0||!c||!l?p:r`<span class="sub">${c===l?e("lights_only_mood"):e("lights_some_mood",{n:c,all:l})}</span>`}_lampNote(e,t){return t.player_id?r`<span class="sub">${e("lights_elsewhere",{name:this.names(t.player_id)})}</span>`:t.fast?p:r`<span class="sub">${e("lights_only_mood")}</span>`}_set(e){let t=this._view;if(!t)return;if(!Object.keys(e).length){this._send("stop",{player_id:this.player});return}let s=t.show??{state:"connecting",choice:e,strength:t.last?.strength??50,brightness:t.last?.brightness??100,stage:0,zones:[],out:[],problem:null};this._view={...t,show:{...s,choice:e}},this._send("set",{player_id:this.player,choice:e})}async _slide(e){await this._send("set",{player_id:this.player,...e}),e.strength!==void 0&&(this._strength=null),e.brightness!==void 0&&(this._brightness=null)}async _saveArea(e,t){e.preventDefault();let s=String(new FormData(e.target).get("name")??"").trim();if(!s||!this._view?.show)return;let{choice:i}=this._view.show,n=await this._send("area/save",{name:s,lamps:t});if(!n)return;this._naming=this._adding=!1;let a=Object.fromEntries(Object.entries(i).filter(([l])=>!t.includes(l)));await this._send("set",{player_id:this.player,choice:{...a,[n.key]:i[t[0]]}}),Ss(this,x(this.hass)("lights_area_saved",{name:s}))}};h([w({attribute:!1})],ge.prototype,"player",2),h([w({attribute:!1})],ge.prototype,"revision",2),h([w({attribute:!1})],ge.prototype,"names",2),h([g()],ge.prototype,"_adding",2),h([g()],ge.prototype,"_search",2),h([g()],ge.prototype,"_naming",2),h([g()],ge.prototype,"_asking",2),h([g()],ge.prototype,"_strength",2),h([g()],ge.prototype,"_brightness",2);var _t=class extends T{constructor(){super(...arguments);this.song=0;this._steps=null}static{this.styles=[...ni,E`
      .line {
        padding: 0 8px 6px 44px;
      }
      .what {
        font-size: 15px;
      }
    `]}updated(e){e.has("song")&&this.hass&&this.song&&this._send()}render(){let e=x(this.hass),t=this._steps,s=t?e(t>0?"lights_song_up":"lights_song_down",{n:Math.abs(t)}):e("lights_song_normal");return r`<div class="line">
      <span class="what"><b>${e("lights_song")}</b><span class="sub" aria-live="polite">${s}</span></span>
      <span class="chips">
        <button class="pill" ?disabled=${t===null||t<=-Nn} @click=${()=>this._send(t-1)}><span>${e("lights_calmer")}</span></button>
        <button class="pill" ?disabled=${t===null||t>=Nn} @click=${()=>this._send(t+1)}><span>${e("lights_stronger")}</span></button>
      </span>
    </div>`}async _send(e){let t=this.song,s=this._steps;this._steps=e??null;try{let i=await this.hass.callWS({type:"cloudless_mixtape/lights/song",song_id:t,...e===void 0?{}:{steps:e}});t===this.song&&(this._steps=i.steps)}catch(i){this._steps=s,e!==void 0&&Ss(this,x(this.hass)("failed",{detail:i?.message??String(i)}))}}};h([w({attribute:!1})],_t.prototype,"hass",2),h([w({attribute:!1})],_t.prototype,"song",2),h([g()],_t.prototype,"_steps",2);var ve=class extends st{constructor(){super(...arguments);this._open="";this._draft=null;this._search="";this._naming="";this._deleting="";this._pairing="";this._late="";this._drag=null;this._loaded=!1}static{this.styles=ni}get _target(){}disconnectedCallback(){super.disconnectedCallback(),this._pairing=""}updated(){this.hass&&!this._loaded&&(this._loaded=!0,this._load())}render(){let e=x(this.hass);if(!this.hass?.user?.is_admin)return r`<p class="sub">${e("lights_admin_only")}</p>`;let t=this._view;if(!t)return r`<p class="sub">${this._failed||e("loading")}</p>`;let s=t.pause_choices.includes(t.pause_seconds)?t.pause_choices:[t.pause_seconds,...t.pause_choices];return r`${t.bridges.length?this._renderBridges(e,t):p}
      <div class="group">
        <h3>${e("lights_areas")}</h3>
        <p class="sub">${e("lights_areas_hint")}</p>
        <div class="rows">${t.areas.map(i=>this._renderArea(e,t,i))}</div>
        ${this._draft&&!this._draft.key?this._renderDraft(e,t):r`<div class="chips">
              <button class="pill" @click=${()=>this._edit({name:"",lamps:[]})}>${u("plus")}<span>${e("lights_area_new")}</span></button>
            </div>`}
      </div>
      <div class="group">
        <h3>${e("lights_modes")}</h3>
        <p class="sub">${e("lights_modes_hint")}</p>
        <div class="rows">${t.modes.map(i=>this._renderMode(e,i))}</div>
      </div>
      <div class="group">
        <h3>${e("lights_always")}</h3>
        ${Nt(e("lights_include_off"),t.include_off,i=>this._send("settings",{include_off:i}),e("lights_include_off_hint"))}
        <div class="line">
          <span class="what"><span>${e("lights_pause")}</span><span class="sub">${e("lights_pause_hint")}</span></span>
          <select aria-label=${e("lights_pause")} @change=${i=>this._send("settings",{pause_seconds:Number(i.target.value)})}>
            ${s.map(i=>r`<option value=${String(i)} ?selected=${i===t.pause_seconds}>${i?e("lights_seconds",{n:i}):e("lights_at_once")}</option>`)}
          </select>
        </div>
      </div>
      <p class="sub">${e("lights_flash_note")}</p>`}_renderBridges(e,t){return r`<div class="group">
      <h3>${e("lights_bridge")}</h3>
      ${t.bridges.map(s=>{let i=this._pairing===s.id,n=i?e("lights_press"):this._late===s.id?e("lights_press_late"):e(s.paired?"lights_paired":"lights_unpaired");return r`<div class="line">
          <span class="what"><b>${s.name}</b><span class="sub" role="status">${n}</span></span>
          ${i?r`<button class="pill quiet" @click=${()=>this._pairing=""}><span>${e("cancel")}</span></button>`:s.paired?r`<button class="pill quiet" @click=${()=>this._send("bridge/forget",{bridge_id:s.id})}>${u("linkOff")}<span>${e("lights_unpair")}</span></button>`:r`<button class="pill primary" @click=${()=>this._pair(s.id)}>${u("link")}<span>${e("lights_pair")}</span></button>`}
        </div>`})}
      <p class="sub">${e("lights_bridge_hint",{n:t.max_fast})}</p>
    </div>`}async _pair(e){this._late="",this._pairing=e;for(let t=0;t<$r&&this._pairing===e&&this.hass;t++){try{let{paired:s}=await this.hass.callWS({type:"cloudless_mixtape/lights/bridge/pair",bridge_id:e});if(s){this._pairing="",await this._load();return}}catch(s){this._pairing="",Ss(this,x(this.hass)("failed",{detail:s?.message??String(s)}));return}await new Promise(s=>window.setTimeout(s,wr))}this._pairing===e&&(this._pairing="",this._late=e)}_head(e,t,s){let i=this._open===e;return r`<button class="head-row ${i?"open":""}" aria-expanded=${i?"true":"false"} @click=${()=>this._unfold(i?"":e)}>
      <span><b>${t}</b>${s?r`<span class="sub">${s}</span>`:p}</span>${u("chevron")}
    </button>`}_unfold(e){this._open=e,this._draft=null,this._naming=this._deleting=""}_renderArea(e,t,s){let i=`area:${s.key}`,n=s.kind==="own",a=t.modes.find(_=>_.id===s.mode),l=s.lamps.length===1?e("lights_lamp_one"):e("lights_lamps",{n:s.lamps.length}),c=this._drag?.id===i?this._drag.value:s.offset;return r`<div>
      <div class="line">${this._head(i,s.name,[e(`lights_kind_${s.kind}`),l,s.hidden?e("lights_hidden"):$s(e,a)].join(" \xB7 "))}</div>
      <cloudless-mixtape-fold
        .open=${this._open===i}
        .content=${()=>r`<div class="form">
          ${Nt(e("lights_visible"),!s.hidden,_=>this._send("settings",{hidden:t.areas.filter(m=>m.key===s.key?!_:m.hidden).map(m=>m.key)}))}
          <div class="line">
            <span class="what">${e("lights_default_mode")}</span>
            <select aria-label=${e("lights_default_mode")} @change=${_=>this._send("settings",{area:s.key,mode:_.target.value})}>
              ${t.modes.map(_=>r`<option value=${_.id} ?selected=${_.id===s.mode}>${$s(e,_)}</option>`)}
            </select>
          </div>
          ${ks(e("lights_offset"),c,_=>this._settle("settings",{area:s.key,offset:_}),{min:-300,max:300,step:10,text:c?e(c>0?"lights_offset_early":"lights_offset_late",{n:Math.abs(c)}):e("lights_offset_none"),input:_=>this._drag={id:i,value:_},ends:[e("lights_later"),e("lights_earlier")]})}
          <p class="sub">${e("lights_offset_hint")}</p>
          ${n?this._draft?.key===s.key?this._renderDraft(e,t):r`<div class="chips">
                  <button class="pill" @click=${()=>this._edit({key:s.key,name:s.name,lamps:s.lamps})}>${u("pencil")}<span>${e("lights_area_edit")}</span></button>
                  ${this._deleteButton(e,i,()=>this._send("area/delete",{key:s.key}))}
                </div>`:p}
        </div>`}
      ></cloudless-mixtape-fold>
    </div>`}_deleteButton(e,t,s){let i=this._deleting===t;return r`<button class="pill ${i?"danger":"quiet"}" @click=${()=>i?(this._deleting="",s()):this._deleting=t}>
      ${u("trash")}<span>${e(i?"lights_delete_sure":"delete")}</span>
    </button>`}_edit(e){this._draft=e,this._search=""}_renderDraft(e,t){let s=this._draft;return r`<form class="form" @submit=${this._saveDraft}>
      <input
        type="text"
        maxlength="40"
        required
        .value=${s.name}
        placeholder=${e("lights_area_name")}
        aria-label=${e("lights_area_name")}
        @input=${i=>this._draft={...s,name:i.target.value}}
      />
      ${Wn(e,t.lamps,this._search,i=>this._search=i,i=>s.lamps.includes(i.id),i=>this._draft={...s,lamps:s.lamps.includes(i.id)?s.lamps.filter(n=>n!==i.id):[...s.lamps,i.id]})}
      <div class="chips">
        <button class="pill primary" ?disabled=${!s.name.trim()||!s.lamps.length}><span>${e("save")}</span></button>
        <button type="button" class="pill quiet" @click=${()=>this._draft=null}><span>${e("cancel")}</span></button>
      </div>
    </form>`}async _saveDraft(e){e.preventDefault();let t=this._draft;!t?.name.trim()||!t.lamps.length||await this._send("area/save",{...t,name:t.name.trim()})&&(this._draft=null)}_renderMode(e,t){let s=`mode:${t.id}`,i=l=>this._settle("mode/save",{mode:{id:t.id,...l}}),n=(l,c,_={})=>{let m=`${s}:${l}`,v=this._drag?.id===m?this._drag.value:t[l];return ks(e(c),v,b=>i({[l]:b}),{..._,step:_.min?1:5,input:b=>this._drag={id:m,value:b}})},a=t.changed?e("lights_mode_changed"):t.own?e("lights_mode_own"):e(`lights_mode_${t.id}_hint`);return r`<div>
      <div class="line">${this._head(s,$s(e,t),a)}</div>
      <cloudless-mixtape-fold
        .open=${this._open===s}
        .content=${()=>r`<div class="form">
          <div class="line">
            <span class="what">${e("lights_max_stage")}</span>
            <select aria-label=${e("lights_max_stage")} @change=${l=>i({max_stage:Number(l.target.value)})}>
              ${Tr.map(l=>r`<option value=${String(l)} ?selected=${l===t.max_stage}>${e(`lights_stage_${l}`)}</option>`)}
            </select>
          </div>
          <div class="line">
            <span class="what">${e("lights_colors")}</span>
            <select aria-label=${e("lights_colors")} @change=${l=>this._colors(t,l.target.value,i)}>
              ${Er.map(l=>r`<option value=${l} ?selected=${l===t.colors}>${e(`lights_colors_${l}`)}</option>`)}
            </select>
          </div>
          ${t.colors==="palette"?this._renderPalette(e,t,i):p}
          <h3>${e("lights_reacts")}</h3>
          <div class="sliders">${Ar.map(l=>n(l,`lights_${l}`))}</div>
          <h3>${e("lights_movement")}</h3>
          <div class="sliders">
            ${n("pulse","lights_pulse")} ${n("soft","lights_soft")} ${n("unison","lights_unison")}
            ${n("bright_min","lights_bright_min",{min:1,max:t.bright_max})} ${n("bright_max","lights_bright_max",{min:5})}
          </div>
          ${Nt(e("lights_white"),t.white,l=>i({white:l}))} ${Nt(e("lights_breath"),t.breath,l=>i({breath:l}),e("lights_breath_hint"))}
          ${Nt(e("lights_peaks"),t.peaks,l=>i({peaks:l}))}
          ${this._naming===s?r`<form class="line" @submit=${l=>this._copyMode(l,t)}>
                <input type="text" name="name" maxlength="40" required placeholder=${e("lights_mode_name")} aria-label=${e("lights_mode_name")} />
                <button class="pill primary"><span>${e("save")}</span></button>
              </form>`:p}
          <div class="chips">
            <button class="pill" @click=${()=>this._naming=this._naming===s?"":s}>${u("plus")}<span>${e("lights_mode_copy")}</span></button>
            ${t.own?this._deleteButton(e,s,()=>this._send("mode/delete",{mode_id:t.id})):p}
            ${t.changed?r`<button class="pill quiet" @click=${()=>this._send("mode/delete",{mode_id:t.id})}>${u("undo")}<span>${e("lights_mode_reset")}</span></button>`:p}
          </div>
        </div>`}
      ></cloudless-mixtape-fold>
    </div>`}_colors(e,t,s){s({colors:t,...t==="palette"&&!e.palette.length?{palette:Mr}:{}})}_renderPalette(e,t,s){let i=t.palette;return r`<div class="palette">
      ${i.map((n,a)=>r`<input
            type="color"
            .value=${n}
            aria-label=${e("lights_color_n",{n:a+1})}
            @change=${l=>s({palette:i.map((c,_)=>_===a?l.target.value:c)})}
          />`)}
      ${i.length<Lr?r`<button class="pill quiet" aria-label=${e("lights_color_add")} @click=${()=>s({palette:[...i,"#ffffff"]})}>${u("plus")}</button>`:p}
      ${i.length>1?r`<button class="pill quiet" aria-label=${e("lights_color_remove")} @click=${()=>s({palette:i.slice(0,-1)})}>${u("minus")}</button>`:p}
    </div>`}async _copyMode(e,t){e.preventDefault();let s=String(new FormData(e.target).get("name")??"").trim();if(!s)return;let{id:i,own:n,changed:a,...l}=t,c=await this._send("mode/save",{mode:{...l,name:s}});c&&this._unfold(`mode:${c.id}`)}async _settle(e,t){let s=this._drag;await this._send(e,t),this._drag===s&&(this._drag=null)}};h([g()],ve.prototype,"_open",2),h([g()],ve.prototype,"_draft",2),h([g()],ve.prototype,"_search",2),h([g()],ve.prototype,"_naming",2),h([g()],ve.prototype,"_deleting",2),h([g()],ve.prototype,"_pairing",2),h([g()],ve.prototype,"_late",2),h([g()],ve.prototype,"_drag",2);customElements.get("cloudless-mixtape-lights")||customElements.define("cloudless-mixtape-lights",ge);customElements.get("cloudless-mixtape-lights-song")||customElements.define("cloudless-mixtape-lights-song",_t);customElements.get("cloudless-mixtape-lights-prefs")||customElements.define("cloudless-mixtape-lights-prefs",ve);var ai=[["cover","party_look_cover"],["karaoke","party_karaoke"],["stage","party_look_stage"],["poster","party_look_poster"]],ri=[["small","size_small"],["medium","size_medium"],["large","size_large"]],Ee=class extends T{constructor(){super(...arguments);this.party=null;this.view="cover";this.offset=null;this.error="";this._naming=!1;this._ending=!1;this._askEnd=()=>{this._ending=!0,this._focusOn(".stay"),this.updateComplete.then(()=>this.scrollTop=this.scrollHeight)}}static{this.styles=[z,E`
      :host {
        position: absolute;
        top: 0;
        right: 0;
        bottom: 0;
        width: 470px;
        max-width: 100%;
        padding: calc(30px + var(--safe-top, 0px)) calc(36px + var(--safe-right, 0px)) calc(30px + var(--safe-bottom, 0px)) 36px;
        overflow-y: auto;
        background: #17131f;
        box-shadow: 0 0 80px rgba(0, 0, 0, 0.55);
        font-size: 19px;
        line-height: 1.25;
        animation: slide calc(var(--mx-motion, 1) * 0.25s) ease;
      }
      :host([left]) {
        left: 0;
        right: auto;
        padding-left: calc(36px + var(--safe-left, 0px));
        padding-right: 36px;
        animation-name: slide-left;
      }
      @keyframes slide-left {
        from {
          opacity: 0;
          transform: translateX(-40px);
        }
      }
      @keyframes slide {
        from {
          opacity: 0;
          transform: translateX(40px);
        }
      }
      button:focus-visible,
      input:focus-visible {
        outline: 3px solid #fff;
        outline-offset: 2px;
      }
      .top {
        display: flex;
        align-items: center;
        margin-bottom: 14px;
      }
      h2 {
        flex: 1;
        margin: 0;
        font-size: 28px;
        font-weight: 800;
        letter-spacing: -0.02em;
      }
      h3 {
        margin: 14px 0 2px;
        font-size: 16px;
        font-weight: 600;
        letter-spacing: 0;
        text-transform: none;
        color: rgba(255, 255, 255, 0.65);
      }
      .round {
        display: grid;
        place-items: center;
        flex: none;
        width: 44px;
        height: 44px;
        border-radius: 50%;
        background: #322c3f;
      }
      .setting {
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
        min-height: 50px;
        font-weight: 500;
        text-align: left;
      }
      .value {
        min-width: 0;
        margin-left: 20px;
        color: rgba(255, 255, 255, 0.7);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      /* The buttons stand at the edges, where the arrows of a remote come by */
      .steps {
        display: flex;
        align-items: center;
        min-height: 56px;
        padding: 0 4px;
      }
      .steps span {
        flex: 1;
        min-width: 0;
        font-weight: 600;
        text-align: center;
      }
      .steps small {
        display: block;
        font-size: 15px;
        font-weight: 500;
        color: rgba(255, 255, 255, 0.65);
      }
      .choice + .steps {
        margin-top: 8px;
      }
      .choice {
        display: flex;
        padding: 4px;
        border-radius: 14px;
        background: #2a2535;
      }
      .choice button {
        flex: 1 1 0;
        min-width: 0;
        min-height: 44px;
        border-radius: 11px;
        font-size: 17px;
        font-weight: 650;
      }
      .choice .on {
        background: #fff;
        color: #17131f;
      }
      .toggle {
        flex: none;
        width: 54px;
        height: 30px;
        margin-left: 16px;
        padding: 3px;
        border-radius: 15px;
        background: #4a4556;
        transition: background-color 0.2s;
      }
      .toggle i {
        display: block;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        background: #fff;
        transition: transform 0.2s;
      }
      .on > .toggle {
        background: var(--mx-accent);
      }
      .on > .toggle i {
        transform: translateX(24px);
      }
      input {
        width: 100%;
        height: 50px;
        padding: 0 14px;
        border: 0;
        border-radius: 12px;
        background: #2a2535;
        color: #fff;
        font: inherit;
      }
      .wide {
        width: 100%;
        min-height: 52px;
        margin-top: 14px;
        border-radius: 26px;
        background: #3a3147;
        font-weight: 700;
      }
      .answers {
        display: flex;
      }
      .answers .stay {
        margin-right: 12px;
      }
      .ask {
        margin-top: 16px;
        font-size: 17px;
        color: rgba(255, 255, 255, 0.8);
      }
      .error {
        margin-top: 12px;
        font-size: 17px;
        color: #ffb4ab;
      }
    `]}back(){if(!this._naming&&!this._ending)return!1;let e=this._naming?".name":".end";return this._naming=this._ending=!1,this._focusOn(e),!0}firstUpdated(){this._focusOn(".choice .on")}_focusOn(e){this.updateComplete.then(()=>this.renderRoot.querySelector(e)?.focus({preventScroll:!0}))}_tell(e,t){this.dispatchEvent(new CustomEvent(e,{detail:t}))}_change(e){this._tell("mx-change",e)}_rename(e){if(!this._naming)return;this._naming=!1;let t=e.target.value.trim();t!==this.party?.name&&this._change({name:t})}render(){let e=x(this.hass),t=this.party,s=!!t?.can_manage;return r`<div class="top">
        <h2>${e("party_panel")}</h2>
        <button class="round" aria-label=${e("close")} title=${e("close")} @click=${()=>this._tell("mx-done")}>${u("close")}</button>
      </div>
      ${this._choice(e("party_look"),ai,this.view,i=>this._tell("mx-look",i))}
      ${this.offset===null?p:this._steps(e("party_lyrics"),si(this.hass,this.offset),e("lyrics_earlier"),e("lyrics_later"),i=>this._tell("mx-shift",i))}
      ${t&&s?this._renderParty(t):p} ${this.error?r`<div class="error" role="alert">${this.error}</div>`:p}`}_renderParty(e){let t=x(this.hass),s=e.idle_hours,i=s===0?t("party_idle_never"):s===1?t("hour_one"):t("hours",{n:s});return r`${e.code_size?r`<h3>${t("party_code")}</h3>
            ${this._choice(t("party_code"),ri,e.code_size,n=>this._change({code_size:n}))}`:p}
      <h3>${t("party_guests")}</h3>
      ${this._switch(t("party_can_add"),e.can_add,n=>this._change({can_add:n}))}
      ${this._switch(t("party_can_boost"),e.can_boost,n=>this._change({can_boost:n}))}
      ${this._switch(t("party_can_skip"),e.can_skip,n=>this._change({can_skip:n}))}
      <h3>${t("party_settings")}</h3>
      ${this._naming?r`<input
            type="text"
            maxlength="60"
            aria-label=${t("party_name")}
            .value=${e.name}
            @blur=${this._rename}
            @keydown=${n=>{n.key==="Enter"&&(this._rename(n),this._focusOn(".name"))}}
          />`:r`<button class="setting name" @click=${()=>(this._naming=!0,this._focusOn("input"))}>
            <span>${t("party_name")}</span><span class="value">${e.name||t("party_nameless")}</span>
          </button>`}
      ${this._steps(t("party_ends_after"),i,t("party_idle_less"),t("party_idle_more"),n=>this._idle(e,n))}
      ${e.url?this._ending?r`<div class="ask" role="alertdialog" aria-label=${t("party_end_question")}>${t("party_end_hint")}</div>
              <div class="answers">
                <button class="wide stay" @click=${()=>this.back()}>${t("cancel")}</button>
                <button class="wide" @click=${()=>this._tell("mx-end")}>${t("party_end")}</button>
              </div>`:r`<button class="wide end" @click=${this._askEnd}>${t("party_end")}</button>`:p}`}_idle(e,t){let s=l=>l||1/0,i=s(e.idle_hours),n=e.idle_choices.map(s).sort((l,c)=>l-c),a=t>0?n.find(l=>l>i):n.reverse().find(l=>l<i);a!==void 0&&this._change({idle_hours:a===1/0?0:a})}_steps(e,t,s,i,n){return r`<div class="steps">
      <button class="round" aria-label=${s} title=${s} @click=${()=>n(-1)}>${u("minus")}</button>
      <span aria-live="polite"><small>${e}</small>${t}</span>
      <button class="round" aria-label=${i} title=${i} @click=${()=>n(1)}>${u("plus")}</button>
    </div>`}_choice(e,t,s,i){let n=x(this.hass);return r`<div class="choice" role="group" aria-label=${e}>
      ${t.map(([a,l])=>r`<button class=${a===s?"on":""} aria-pressed=${a===s?"true":"false"} @click=${()=>i(a)}>${n(l)}</button>`)}
    </div>`}_switch(e,t,s){return r`<button class="setting ${t?"on":""}" role="switch" aria-checked=${t?"true":"false"} @click=${()=>s(!t)}>
      <span>${e}</span><span class="toggle"><i></i></span>
    </button>`}};h([w({attribute:!1})],Ee.prototype,"hass",2),h([w({attribute:!1})],Ee.prototype,"party",2),h([w()],Ee.prototype,"view",2),h([w({attribute:!1})],Ee.prototype,"offset",2),h([w()],Ee.prototype,"error",2),h([g()],Ee.prototype,"_naming",2),h([g()],Ee.prototype,"_ending",2);customElements.get("cloudless-mixtape-party-panel")||customElements.define("cloudless-mixtape-party-panel",Ee);var Kn=[10,16,26,18,24,16,18,22,22,26],Gn=[1,1,1,2,2,4,4,4,5,5],Un=[26,44,70,100,134,172,196,242,292,346],Pr=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50]],li=new Uint8Array(255),oi=new Uint8Array(256);for(let d=0,o=1;d<255;d++)li[d]=o,oi[o]=d,o=o<<1^(o&128?285:0);var Fn=(d,o)=>d&&o?li[(oi[d]+oi[o])%255]:0;function Cr(d,o){let e=[1];for(let s=0;s<o;s++){let i=[...e,0];e.forEach((n,a)=>i[a+1]^=Fn(n,li[s])),e=i}let t=[...d,...new Array(o).fill(0)];return d.forEach((s,i)=>{let n=t[i];n&&e.forEach((a,l)=>t[i+l]^=Fn(a,n))}),t.slice(d.length)}function Rr(d,o){let[e,t,s]=[Kn[o-1],Gn[o-1],Un[o-1]],i=s-e*t,n=[],a=(f,$)=>{for(let k=$-1;k>=0;k--)n.push(f>>k&1)};for(a(4,4),a(d.length,o<10?8:16),d.forEach(f=>a(f,8)),a(0,Math.min(4,i*8-n.length));n.length%8;)n.push(0);let l=[];for(let f=0;f<n.length;f+=8)l.push(parseInt(n.slice(f,f+8).join(""),2));for(let f=236;l.length<i;f^=253)l.push(f);let c=Math.floor(i/t),_=i%t,m=[];for(let f=0,$=0;f<t;f++){let k=c+(f>=t-_?1:0);m.push(l.slice($,$+k)),$+=k}let v=m.map(f=>Cr(f,e)),b=[];for(let f=0;f<=c;f++)for(let $ of m)f<$.length&&b.push($[f]);for(let f=0;f<e;f++)for(let $ of v)b.push($[f]);return b}var Zn=[(d,o)=>(d+o)%2===0,(d,o)=>o%2===0,d=>d%3===0,(d,o)=>(d+o)%3===0,(d,o)=>(Math.floor(d/3)+Math.floor(o/2))%2===0,(d,o)=>d*o%2+d*o%3===0,(d,o)=>(d*o%2+d*o%3)%2===0,(d,o)=>((d+o)%2+d*o%3)%2===0];function Bn(d,o,e){let t=d,s=1<<e;for(let i=0;i<e;i++)t<<=1,t&s&&(t^=o);return d<<e|t}function Hr(d,o,e){let t=o*4+17,s=Array.from({length:t},()=>new Array(t).fill(!1)),i=Array.from({length:t},()=>new Array(t).fill(!1)),n=(b,f,$)=>{b<0||f<0||b>=t||f>=t||(s[f][b]=$,i[f][b]=!0)};for(let b=0;b<t;b++)n(6,b,b%2===0),n(b,6,b%2===0);let a=(b,f,$,k)=>{for(let C=-$;C<=$;C++)for(let A=-$;A<=$;A++)n(b+A,f+C,!k.includes(Math.max(Math.abs(A),Math.abs(C))))};a(3,3,4,[2,4]),a(t-4,3,4,[2,4]),a(3,t-4,4,[2,4]);let l=Pr[o-1],c=l.length-1;l.forEach((b,f)=>l.forEach(($,k)=>{f===0&&k===0||f===0&&k===c||f===c&&k===0||a(b,$,2,[1])}));let _=Bn(e,1335,10)^21522,m=(b,f)=>(b>>f&1)===1;for(let b=0;b<15;b++){let f=m(_,b);b<8?n(t-1-b,8,f):n(8,t-15+b,f),b<6?n(8,b,f):b<8?n(8,b+1,f):n(b===8?7:14-b,8,f)}if(n(8,t-8,!0),o>=7){let b=Bn(o,7973,12);for(let f=0;f<18;f++){let[$,k]=[t-11+f%3,Math.floor(f/3)];n($,k,m(b,f)),n(k,$,m(b,f))}}let v=0;for(let b=t-1;b>=1;b-=2){b===6&&(b=5);let f=(b+1&2)===0;for(let $=0;$<t;$++){let k=f?t-1-$:$;for(let C of[b,b-1]){if(i[k][C])continue;let A=v<d.length*8&&m(d[v>>3],7-(v&7));v++,s[k][C]=A!==Zn[e](C,k)}}}return s}function jn(d){let o=d.length,e=0,t=0,s=[...d,...d.map((i,n)=>d.map(a=>a[n]))];for(let i of s){let n=i.map(a=>a?"1":"0").join("");for(let a of n.match(/0{5,}|1{5,}/g)??[])e+=a.length-2;for(let a=0;a+11<=o;a++)/^(10111010000|00001011101)/.test(n.slice(a,a+11))&&(e+=40)}for(let i=0;i<o;i++)for(let n=0;n<o;n++)d[i][n]&&t++,n&&i&&d[i][n]===d[i-1][n]&&d[i][n]===d[i][n-1]&&d[i][n]===d[i-1][n-1]&&(e+=3);return e+Math.floor(Math.abs(t*20/(o*o)-10))*10}function zr(d,o){let e=new TextEncoder().encode(d),t=Un.findIndex((n,a)=>e.length+(a<9?2:3)<=n-Kn[a]*Gn[a])+1;if(!t)return null;let s=Rr(e,t);return(o===void 0?Zn.map((n,a)=>a):[o]).map(n=>Hr(s,t,n)).reduce((n,a)=>jn(a)<jn(n)?a:n)}function Yn(d){let o=zr(d);if(!o)return null;let e="";return o.forEach((t,s)=>{for(let i=0;i<t.length;i++){if(!t[i])continue;let n=i;for(;t[i+1];)i++;e+=`M${n},${s}h${i-n+1}v1h${n-i-1}z`}}),{path:e,size:o.length}}var qr={\u0430:"a",\u0431:"b",\u0432:"w",\u0433:"g",\u0434:"d",\u0435:"e",\u0451:"jo",\u0436:"sch",\u0437:"s",\u0438:"i",\u0439:"j",\u043A:"k",\u043B:"l",\u043C:"m",\u043D:"n",\u043E:"o",\u043F:"p",\u0440:"r",\u0441:"s",\u0442:"t",\u0443:"u",\u0444:"f",\u0445:"ch",\u0446:"z",\u0447:"tsch",\u0448:"sch",\u0449:"schtsch",\u044A:"",\u044B:"y",\u044C:"",\u044D:"e",\u044E:"ju",\u044F:"ja",\u0456:"i",\u0457:"ji",\u0454:"je",\u0491:"g",\u045E:"u"},Ir=new Set("\u0430\u0435\u0451\u0438\u043E\u0443\u044B\u044D\u044E\u044F\u0456\u0457\u0454\u044A\u044C"),pi=/[Ѐ-ӿ]/,Vr=/\p{L}/u;function Dr(d){if(!d||!pi.test(d))return d;let o="",e="",t=[...d];return t.forEach((s,i)=>{let n=s.toLowerCase(),a=qr[n];if(a===void 0)o+=s;else{if(n==="\u0435"&&(!Vr.test(e)||Ir.has(e.toLowerCase()))&&(a="je"),s!==n&&a){let l=t[i+1]??"";a=l!==l.toLowerCase()?a.toUpperCase():a[0].toUpperCase()+a.slice(1)}o+=a}e=s}),o}function di(d,o){if(o==="original"||typeof d!="string"||!pi.test(d))return d;let e=Dr(d);return o==="latin"?e:`${e} \xB7 ${d}`}var Or=new Set(["title","name","artist","album","album_artist","owner","label","version"]),Nr=new Set(["artists"]),Ts=new WeakMap;function it(d,o){if(o==="original"||d===null||typeof d!="object")return d;let e=Ts.get(d);if(e&&e.mode===o)return e.value;let t=!1,s;if(Array.isArray(d)){let i=d.map(n=>{let a=it(n,o);return a!==n&&(t=!0),a});s=t?i:d}else{let i={};for(let[n,a]of Object.entries(d)){let l=a;if(Or.has(n)&&typeof a=="string")l=di(a,o);else if(Nr.has(n)&&Array.isArray(a)){let c=a.map(_=>typeof _=="string"?di(_,o):_);l=c.some((_,m)=>_!==a[m])?c:a}else a!==null&&typeof a=="object"&&(l=it(a,o));l!==a&&(t=!0),i[n]=l}s=t?i:d}return Ts.set(d,{mode:o,value:s}),s}var Qn=["media_title","media_artist","media_album_name","media_album_artist"];function Wr(d,o){let e=d?.attributes;if(!e||!Qn.some(n=>typeof e[n]=="string"&&pi.test(e[n])))return d;let t=Ts.get(d);if(t&&t.mode===o)return t.value;let s={...e};for(let n of Qn)typeof s[n]=="string"&&(s[n]=di(s[n],o));let i={...d,attributes:s};return Ts.set(d,{mode:o,value:i}),i}var Jn=new WeakMap;function Xn(d,o){if(o==="original")return d;let e=Jn.get(d);if(e&&e.mode===o)return e.hass;let t=new Proxy(d.states,{get:(n,a)=>{let l=Reflect.get(n,a);return typeof a=="string"&&l&&typeof l=="object"?Wr(l,o):l}}),s=n=>d.callWS(n).then(a=>it(a,o)),i=new Proxy(d,{get:(n,a)=>{if(a==="states")return t;if(a==="callWS")return s;let l=Reflect.get(n,a,n);return typeof l=="function"?l.bind(n):l}});return Jn.set(d,{mode:o,hass:i}),i}var ci=class{constructor(o){this.connection=o;this.snapshot=null;this.error=null;this.listeners=new Set;this.unsubscribe=null;this.starting=!1}subscribe(o){return this.listeners.add(o),window.clearTimeout(this.linger),this.start(),()=>{this.listeners.delete(o),this.listeners.size||(this.linger=window.setTimeout(()=>this.stop(),5e3))}}async start(){if(!(this.unsubscribe||this.starting)){this.starting=!0,window.clearTimeout(this.retry);try{let o=await this.connection.subscribeMessage(e=>{this.snapshot=e,this.error=null,this.notify()},{type:"cloudless_mixtape/subscribe"});this.listeners.size?this.unsubscribe=o:o()}catch(o){this.error=String(o?.code??o?.message??o),this.snapshot=null,this.notify(),this.listeners.size&&(this.retry=window.setTimeout(()=>this.start(),1e4))}finally{this.starting=!1}}}stop(){this.listeners.size||(window.clearTimeout(this.retry),this.unsubscribe?.(),this.unsubscribe=null)}notify(){for(let o of[...this.listeners])o()}},ea=new WeakMap;function mt(d){let o=ea.get(d.connection);return o||(o=new ci(d.connection),ea.set(d.connection,o)),o}var Fr=3e4,Br=5e3,jr=2e4,Kr=12e4,Gr=9e3,Ur=6e5,Zr=[13,32,37,38,39,40],Yr=6e4,ta=[[0,0],[1,.6],[.4,-.8],[-.8,-.4],[-1,.8],[.2,1]],G=class extends T{constructor(){super(...arguments);this.config={};this.entity=null;this._snapshot=null;this._party=null;this._queue=null;this._accent=null;this._now=Date.now();this._awake=!1;this._swapped=!1;this._drift=0;this._look=null;this._wordless="";this._busy=!1;this._panel=!1;this._offset=null;this._pictures=[];this._fresh=new Set;this._size=[window.innerWidth,window.innerHeight];this._unsafe=0;this._error="";this._unsubscribe=null;this._timers=[];this._queueKey="";this._queueFailed=!1;this._accentFor="";this._pictureFor="";this._wishes=null;this._freshTimers=[];this._lookBefore="";this._coverBox=null;this._fitted="";this._asked=0;this._rows=null;this._greet=new Set;this._songBefore="";this._qrFor="";this._qr=null;this._fullscreen=!1;this._wakeLock=null;this._previousFocus=null;this._ticker=new De(()=>this._now=Date.now());this._onResize=()=>{this._size=[window.innerWidth,window.innerHeight];let e=getComputedStyle(this);this._unsafe=["--safe-top","--safe-bottom"].reduce((t,s)=>t+(parseFloat(e.getPropertyValue(s))||0),0)};this._onFullscreen=()=>{this._fullscreen&&!document.fullscreenElement&&this.close()};this._onVisible=()=>{document.hidden||(this._ask(),this._keepScreenOn())};this._wake=()=>{let e=!this._awake;this._awake=!0,window.clearTimeout(this._awakeTimer),this._awakeTimer=window.setTimeout(()=>{this._awake=!1,this._shutPanel(),this.focus({preventScroll:!0})},this._panel?Kr:this._closed?jr:Br),e&&(this._error="")};this._openPanel=()=>{this._panel=!0,this._error="",this._wake()};this._closePanel=()=>{this._error="",this._shutPanel(()=>{this._wake(),this._focusOn(".keys .gear")})};this._start=async()=>{let e=this._player;if(!e)return;let t=e.rotation?null:this._chosenFiller;await this._change({type:"cloudless_mixtape/party/start",player_id:e.player_id,preset:t})};this._end=async()=>{await this._change({type:"cloudless_mixtape/party/end"}),!this._error&&(this._shutPanel(),this.focus({preventScroll:!0}))};this._onKey=e=>{if(e.key==="Escape"){e.preventDefault(),e.stopImmediatePropagation();let s=this.renderRoot.querySelector("cloudless-mixtape-party-panel");s?s.back()||this._closePanel():this.close();return}let t=!this._awake;this._wake(),!(!t||!Zr.includes(e.keyCode))&&(e.preventDefault(),e.stopImmediatePropagation(),this._focusOn(this._closed?".go":".keys button"))}}static{this.styles=[z,I,E`
      :host {
        position: fixed;
        inset: 0;
        z-index: 1001;
        display: block;
        overflow: hidden;
        outline: none;
        background: #101014;
        color: #fff;
        font-family: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, "Roboto", system-ui, sans-serif));
        line-height: 1.2;
        user-select: none;
        -webkit-user-select: none;
        --mx-text: #fff;
        --mx-line: rgba(255, 255, 255, 0.14);
        --mx-on-accent: #101014;
        --mx-accent: hsl(252 85% 76%);
        --safe-top: 0px;
        --safe-right: 0px;
        --safe-bottom: 0px;
        --safe-left: 0px;
        animation: come 0.3s ease;
      }
      /* Room for the camera and the bars of a phone; the television's old engine knows nothing of it */
      @supports (top: env(safe-area-inset-top)) {
        :host {
          --safe-top: env(safe-area-inset-top, 0px);
          --safe-right: env(safe-area-inset-right, 0px);
          --safe-bottom: env(safe-area-inset-bottom, 0px);
          --safe-left: env(safe-area-inset-left, 0px);
        }
      }
      :host([lite]) {
        animation: none;
        --mx-motion: 0;
      }
      :host([asleep]) {
        cursor: none;
      }
      .backdrop {
        position: absolute;
        inset: -12%;
        background-size: cover;
        background-position: center;
        filter: blur(48px) saturate(1.4) brightness(0.36);
        transform: scale(1.1);
        animation: come calc(var(--mx-motion, 1) * 1.2s) ease;
      }
      .backdrop.plain {
        inset: 0;
        filter: none;
        transform: none;
        background: radial-gradient(120% 90% at 0% 0%, color-mix(in srgb, var(--mx-accent) 28%, transparent), transparent 60%), #121218;
      }
      .page {
        position: absolute;
        inset: 0;
        display: grid;
        grid-template-columns: minmax(0, 1fr) 48vmin;
        grid-template-rows: minmax(0, 1fr);
        grid-column-gap: 5.5vmin;
        padding: calc(6vmin + var(--safe-top)) calc(6vmin + var(--safe-right)) calc(6vmin + var(--safe-bottom)) calc(6vmin + var(--safe-left));
        transition:
          transform 3s ease,
          padding-top calc(var(--mx-motion, 1) * 0.4s) cubic-bezier(0.2, 0.8, 0.2, 1);
        --mx-lyrics-size: 6.4vmin;
      }
      .page.swap {
        grid-template-columns: 48vmin minmax(0, 1fr);
      }
      .page.tight {
        grid-template-columns: minmax(0, 1fr) 44vmin;
        --mx-lyrics-size: 5vmin;
      }
      .page.tight.swap {
        grid-template-columns: 44vmin minmax(0, 1fr);
      }
      .main,
      .side {
        grid-row: 1;
        display: flex;
        flex-direction: column;
        min-width: 0;
        min-height: 0;
      }
      .main {
        grid-column: 1;
        animation: come calc(var(--mx-motion, 1) * 0.5s) ease;
      }
      .side {
        grid-column: 2;
      }
      /* While the controls show, the list makes room for them */
      .keyed .side {
        padding-top: var(--keys);
      }
      .swap .main {
        grid-column: 2;
      }
      .swap .side {
        grid-column: 1;
      }

      /* The words of the song. Those marked data-fit shrink until they fit, see _fit() */
      [data-fit] {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      [data-fit].two {
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
        white-space: normal;
      }
      .name {
        flex: none;
        max-width: 100%;
        font-size: 7.4vmin;
        font-weight: 800;
        line-height: 1.2;
        letter-spacing: -0.03em;
        color: var(--mx-accent);
      }
      .title {
        flex: none;
        max-width: 100%;
        font-size: 6.4vmin;
        font-weight: 800;
        line-height: 1.12;
        letter-spacing: -0.03em;
      }
      .artist {
        flex: none;
        display: flex;
        align-items: center;
        max-width: 100%;
        margin-top: 0.8vmin;
        font-size: 3.5vmin;
        font-weight: 500;
        color: rgba(255, 255, 255, 0.75);
      }
      .artist > span:first-child {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .wish {
        flex: none;
        display: flex;
        align-items: center;
        margin-left: 2vmin;
        font-size: 0.8em;
        font-weight: 700;
        color: var(--mx-accent);
      }
      .wish .ic {
        width: 1.3em;
        height: 1.3em;
        margin-right: 0.3em;
      }
      .cover {
        flex: none;
        position: relative;
        display: grid;
        place-items: center;
        width: 50vmin;
        height: 50vmin;
        border-radius: 2.4vmin;
        overflow: hidden;
        background: rgba(255, 255, 255, 0.08);
        box-shadow: 0 1.5vmin 5vmin rgba(0, 0, 0, 0.45);
        transform-origin: 0 0;
      }
      .cover .ic {
        width: 36%;
        height: 36%;
        opacity: 0.5;
      }
      .cover img {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        animation: cover-in calc(var(--mx-motion, 1) * 0.9s) cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      .bar {
        flex: none;
        width: 100%;
        height: 0.8vmin;
        margin-top: 2.6vmin;
        border-radius: 1vmin;
        background: rgba(255, 255, 255, 0.2);
        overflow: hidden;
      }
      .bar div {
        height: 100%;
        border-radius: 1vmin;
        background: var(--mx-accent);
        transform-origin: left center;
      }
      cloudless-mixtape-lyrics {
        flex: 1 1 0;
        min-width: 0;
        min-height: 0;
      }
      cloudless-mixtape-lyrics[brief] {
        flex: none;
        margin-top: 3vmin;
        font-size: 4.6vmin;
      }
      .rest {
        flex: 1;
      }

      /* Cover: the song beside its words */
      .cover-look .name {
        margin-bottom: 3vmin;
      }
      .duo {
        flex: 1;
        display: flex;
        min-height: 0;
      }
      .now {
        display: flex;
        flex-direction: column;
        justify-content: center;
        width: 50vmin;
        min-width: 0;
      }
      .named .now {
        justify-content: flex-start;
      }
      .now .title {
        margin-top: 3vmin;
      }
      .duo cloudless-mixtape-lyrics {
        margin-left: 6vmin;
        --mx-lyrics-size: 4.7vmin;
      }
      .alone .name {
        text-align: center;
      }
      .alone .now {
        align-items: center;
        justify-content: center;
        width: 100%;
        text-align: center;
      }
      .alone .cover {
        width: 54vmin;
        height: 54vmin;
      }
      .alone .bar {
        width: 54vmin;
        max-width: 100%;
      }
      .tight .cover {
        width: 44vmin;
        height: 44vmin;
      }
      .tight .now {
        width: 100%;
      }

      /* Karaoke and stage: the song above, small or large, and its words over the whole width */
      .head {
        flex: none;
        display: flex;
        align-items: center;
      }
      .head .about {
        flex: 1;
        min-width: 0;
        margin-left: 2.6vmin;
      }
      .head + .bar {
        margin-bottom: 1.4vmin;
      }
      .karaoke-look .cover {
        width: 12vmin;
        height: 12vmin;
        border-radius: 1.4vmin;
      }
      .karaoke-look .title {
        font-size: 4.6vmin;
      }
      .karaoke-look .artist {
        font-size: 3vmin;
      }
      .karaoke-look .name {
        flex: 0 1 auto;
        max-width: 55%;
        margin-left: 4vmin;
      }
      .stage-look .cover {
        width: 32vmin;
        height: 32vmin;
      }
      .stage-look .about {
        margin-left: 4vmin;
      }
      .stage-look .title {
        margin-top: 1vmin;
        font-size: 14vmin;
        line-height: 1.08;
        letter-spacing: -0.045em;
      }

      /* Poster: the cover as large as the screen allows, everything else on it */
      .art {
        position: absolute;
        top: 0;
        bottom: 0;
        left: 0;
        width: calc(100% - 46vmin);
        overflow: hidden;
        -webkit-mask-image: linear-gradient(90deg, #000 72%, transparent);
        mask-image: linear-gradient(90deg, #000 72%, transparent);
      }
      .art.swap {
        left: auto;
        right: 0;
        -webkit-mask-image: linear-gradient(270deg, #000 72%, transparent);
        mask-image: linear-gradient(270deg, #000 72%, transparent);
      }
      .art div {
        position: absolute;
        inset: 0;
        background-size: cover;
        background-position: center;
        animation: come calc(var(--mx-motion, 1) * 1.2s) ease;
      }
      .art .shade {
        animation: none;
        background: linear-gradient(rgba(10, 8, 16, 0.5), transparent 26%, transparent 34%, rgba(10, 8, 16, 0.9) 82%);
      }
      .poster-look .name {
        color: #fff;
      }
      .poster-look .title {
        font-size: 16vmin;
        line-height: 1.08;
        letter-spacing: -0.05em;
      }
      .poster-look .artist {
        font-size: 4.2vmin;
        color: rgba(255, 255, 255, 0.85);
      }

      /* What comes next, and the way in */
      h2 {
        flex: none;
        display: flex;
        align-items: center;
        height: 4.6vmin;
        margin: 0;
        font-size: 2.6vmin;
        font-weight: 700;
      }
      .entry + h2 {
        margin-top: 2vmin;
      }
      h2 .ic {
        width: 3vmin;
        height: 3vmin;
        margin-right: 1.2vmin;
        color: var(--mx-accent);
      }
      .entry {
        flex: none;
        display: flex;
        align-items: center;
        position: relative;
        height: 7.5vmin;
        margin: 0 -1.2vmin;
        padding: 0 1.2vmin;
        border-radius: 1.4vmin;
        overflow: hidden;
        transition: color calc(var(--mx-motion, 1) * 0.9s) ease;
      }
      .entry > * {
        position: relative;
      }
      /* The colour of a new request comes and goes on a sheet of its own, and light runs over it */
      .entry::before {
        content: "";
        position: absolute;
        inset: 0;
        background: var(--mx-accent);
        opacity: 0;
        transform: scaleX(0.7);
        transform-origin: left center;
        transition:
          opacity calc(var(--mx-motion, 1) * 0.9s) ease,
          transform calc(var(--mx-motion, 1) * 0.9s) cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      .entry::after {
        content: "";
        position: absolute;
        top: 0;
        bottom: 0;
        left: 0;
        width: 40%;
        background: linear-gradient(100deg, transparent, rgba(255, 255, 255, 0.55), transparent);
        opacity: 0;
      }
      .entry.fresh {
        z-index: 1;
        color: var(--mx-on-accent);
      }
      .entry.fresh::before {
        opacity: 1;
        transform: none;
      }
      .entry.fresh::after {
        animation: shine calc(var(--mx-motion, 1) * 3.6s) ease-in-out 0.5s 2;
      }
      .entry.fresh .thumb {
        animation: beat calc(var(--mx-motion, 1) * 0.9s) ease-in-out 0.6s 3;
      }
      .thumb {
        flex: none;
        display: grid;
        place-items: center;
        width: 6vmin;
        height: 6vmin;
        border-radius: 0.8vmin;
        object-fit: cover;
        background: rgba(255, 255, 255, 0.08);
      }
      .thumb .ic {
        width: 3.4vmin;
        height: 3.4vmin;
        opacity: 0.5;
      }
      .words {
        flex: 1;
        min-width: 0;
        margin-left: 1.9vmin;
      }
      .words div {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .song {
        font-size: 2.8vmin;
        font-weight: 700;
      }
      .by {
        margin-top: 0.2vmin;
        font-size: 2.2vmin;
        color: rgba(255, 255, 255, 0.68);
      }
      /* Two lines in the place of one: who sings it, and above that what is new */
      .words .by {
        height: 1.25em;
        line-height: 1.25;
        transition: color calc(var(--mx-motion, 1) * 0.9s) ease;
      }
      .by.told div {
        transform: translateY(-100%);
        transition: transform calc(var(--mx-motion, 1) * 0.7s) cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      .by.told div:first-child {
        font-weight: 700;
      }
      .fresh .by {
        color: inherit;
      }
      .fresh .by.told div {
        transform: none;
      }
      /* What leaves the list, on its way out */
      .leaving {
        position: absolute;
        inset: 0;
        overflow: hidden;
        pointer-events: none;
      }
      .leaving > * {
        position: absolute;
        margin: 0;
        transform-origin: 0 0;
      }
      .spark {
        width: 1.1vmin;
        height: 1.1vmin;
        border-radius: 50%;
        background: var(--mx-accent);
      }
      .entry > .ic {
        width: 3.2vmin;
        height: 3.2vmin;
        margin-left: 1.4vmin;
        color: var(--mx-accent);
      }
      .entry.fresh > .ic {
        color: inherit;
      }
      .join {
        flex: none;
        display: flex;
        align-items: center;
        margin-top: auto;
      }
      .code {
        flex: none;
        display: block;
        border-radius: 1.4vmin;
        background: #fff;
      }
      .invite {
        min-width: 0;
        margin-left: 2.6vmin;
        font-size: 3vmin;
        font-weight: 700;
        line-height: 1.25;
        overflow-wrap: anywhere;
      }
      .join.big {
        margin-bottom: auto;
      }
      .join.wide .invite {
        margin-left: 2vmin;
        font-size: 2.6vmin;
      }
      .hint {
        margin-top: 2vmin;
        font-size: 3vmin;
        color: rgba(255, 255, 255, 0.7);
      }

      /* The party has not begun: what plays between the requests, and off it goes */
      .begin {
        justify-content: center;
      }
      .begin h2 {
        height: auto;
        margin: 4vmin 0 1.6vmin;
      }
      .invite-title {
        font-size: 5vmin;
        font-weight: 800;
      }
      .options {
        display: flex;
        flex-wrap: wrap;
        margin: -0.8vmin;
      }
      .options button,
      .go {
        max-width: 100%;
        min-height: 44px;
        padding: 1.4vmin 3vmin;
        border-radius: 6vmin;
        font-size: 2.6vmin;
        font-weight: 700;
        background: rgba(255, 255, 255, 0.14);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .options button {
        margin: 0.8vmin;
      }
      .options button.on {
        background: rgba(255, 255, 255, 0.9);
        color: #101014;
      }
      .go {
        margin-top: 4vmin;
        padding: 2vmin 5vmin;
        font-size: 3.4vmin;
        background: var(--mx-accent);
        color: var(--mx-on-accent);
      }
      .begin button:focus-visible {
        outline: 4px solid #fff;
        outline-offset: 3px;
      }

      /* An upright screen: one above the other */
      .page.upright {
        display: flex;
        flex-direction: column;
      }
      .upright .main {
        flex: 1;
      }
      .upright .side {
        flex: none;
        margin-top: 4vmin;
      }
      /* A phone is held in the hand but small: larger rows than its width would give. See _renderRows() */
      .upright h2 {
        height: 5.8vmin;
        font-size: 3.4vmin;
      }
      .upright .entry + h2 {
        margin-top: 2.5vmin;
      }
      .upright .entry {
        height: 9.4vmin;
      }
      .upright .thumb {
        width: 7.6vmin;
        height: 7.6vmin;
      }
      .upright .song {
        font-size: 3.7vmin;
      }
      .upright .by {
        font-size: 3vmin;
      }
      .upright .karaoke-look .wish {
        display: none;
      }
      .upright .join {
        margin-top: 3vmin;
      }
      .upright .now {
        justify-content: center;
      }
      .art.upright {
        right: 0;
        bottom: 34%;
        width: 100%;
        -webkit-mask-image: linear-gradient(#000 76%, transparent);
        mask-image: linear-gradient(#000 76%, transparent);
      }

      .keys {
        position: absolute;
        top: calc(6vmin + var(--safe-top));
        right: calc(6vmin + var(--safe-right));
        display: flex;
        transition:
          opacity 0.25s ease,
          visibility 0s;
      }
      .keys.swap {
        right: auto;
        left: calc(6vmin + var(--safe-left));
      }
      :host([asleep]) .keys {
        opacity: 0;
        visibility: hidden;
        transition:
          opacity 0.6s ease,
          visibility 0s linear 0.6s;
      }
      .keys button {
        display: grid;
        place-items: center;
        width: calc(var(--keys) - 16px);
        height: calc(var(--keys) - 16px);
        margin-right: 12px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.14);
      }
      .keys button:last-child {
        margin-right: 0;
      }
      .keys button:focus-visible {
        outline: 4px solid #fff;
        outline-offset: 3px;
      }
      .keys .ic {
        width: 30px;
        height: 30px;
      }
      @media (max-width: 560px), (max-height: 560px) {
        .keys button {
          margin-right: 6px;
        }
        .keys .ic {
          width: 24px;
          height: 24px;
        }
      }
      @keyframes come {
        from {
          opacity: 0;
        }
      }
      @keyframes cover-in {
        from {
          opacity: 0;
          transform: scale(1.08);
        }
      }
      @keyframes shine {
        0% {
          opacity: 1;
          transform: translateX(-100%);
        }
        40% {
          opacity: 1;
          transform: translateX(260%);
        }
        100% {
          opacity: 0;
          transform: translateX(260%);
        }
      }
      @keyframes beat {
        50% {
          transform: scale(1.1);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host {
          animation: none;
        }
        .page {
          transition: none;
        }
      }
    `]}set hass(e){let t=this._hass;if(this._hass=e,!e)return;this.isConnected&&this._connect();let s=this._player?.entity_id??this.entity;(!t||t.language!==e.language||s&&t.states[s]!==e.states[s])&&this.requestUpdate()}get hass(){return this._hass}connectedCallback(){super.connectedCallback(),this.setAttribute("role","dialog"),this.setAttribute("aria-modal","true"),this.setAttribute("aria-label",x(this._hass)("party_view")),this.setAttribute("asleep",""),this.toggleAttribute("lite",this._lite),this.tabIndex=-1,this._previousFocus=document.activeElement,window.addEventListener("keydown",this._onKey,!0),this.addEventListener("pointermove",this._wake),this.addEventListener("pointerdown",this._wake),document.addEventListener("fullscreenchange",this._onFullscreen),document.addEventListener("visibilitychange",this._onVisible),window.addEventListener("resize",this._onResize),this._onResize();let e=Date.now();this._timers=[window.setInterval(()=>void this._ask(),Fr),window.setInterval(()=>{this._guard&&(this._drift=(this._drift+1)%ta.length,this._swapped=Math.floor((Date.now()-e)/Ur)%2===1)},Yr)],this._connect(),this._ask(),this._keepScreenOn(),this._fillScreen(),this.focus({preventScroll:!0})}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey,!0),this.removeEventListener("pointermove",this._wake),this.removeEventListener("pointerdown",this._wake),document.removeEventListener("fullscreenchange",this._onFullscreen),document.removeEventListener("visibilitychange",this._onVisible),window.removeEventListener("resize",this._onResize),this._timers.forEach(e=>window.clearInterval(e)),this._freshTimers.forEach(e=>window.clearTimeout(e)),window.clearTimeout(this._awakeTimer),this._ticker.stop(),this._unsubscribe?.(),this._unsubscribe=null,this._wakeLock?.release().catch(()=>{}),this._wakeLock=null,this._fullscreen&&document.fullscreenElement&&document.exitFullscreen().catch(()=>{}),this.dispatchEvent(new CustomEvent("mx-closed")),this._previousFocus instanceof HTMLElement&&this._previousFocus.focus?.()}close(){this.remove()}_connect(){if(this._unsubscribe||!this._hass)return;let e=mt(this._hass),t=()=>this._snapshot=it(e.snapshot,K().script);this._unsubscribe=e.subscribe(t),t()}async _ask(){if(!this._hass||document.hidden)return;let e=++this._asked;this._queueFailed&&(this._queueKey="",this.requestUpdate());try{let t=await this._hass.callWS({type:"cloudless_mixtape/party",watching:!0});e===this._asked&&(this._party=t)}catch(t){e===this._asked&&t?.code==="unknown_command"&&(this._party=null)}}get _keys(){return Math.min(...this._size)<=560?60:78}get _keyed(){return this._awake&&!this._panel}get _swap(){return this._swapped&&this._guard&&this._shape!=="upright"}get _shape(){let e=this._size[0]/Math.max(1,this._size[1]);return e<1?"upright":e<1.56?"tight":""}_fillScreen(){this._hass?.mixtape_app||!document.fullscreenEnabled||document.fullscreenElement||this.requestFullscreen?.().then(()=>this._fullscreen=!0,()=>{})}async _keepScreenOn(){try{let e=await navigator.wakeLock?.request("screen");this.isConnected?this._wakeLock=e??null:e?.release()}catch{}}_shutPanel(e){let t=this.renderRoot.querySelector("cloudless-mixtape-party-panel"),s=()=>{this._panel=!1,e?.()};if(!t||!W(this))return s();let i=`translateX(${this._swap?-40:40}px)`,n=t.animate([{opacity:1,transform:"none"},{opacity:0,transform:i}],{duration:200,easing:"ease-in",fill:"forwards"});n.onfinish=s}_chooseLook(e){this._wordless="",this._party?.can_manage&&this._party.view?this._setUp({view:e}):this._look=e}async _setUp(e){if(!(!this._hass||!this._party)){this._asked+=1,this._party={...this._party,...e},this._error="",this._wake();try{await this._hass.callWS({type:"cloudless_mixtape/party/settings",...e})}catch(t){this._error=x(this._hass)("failed",{detail:t?.message??String(t)})}await this._ask()}}get _lyricsOffset(){return this._offset??this._player?.lyrics_offset??0}_shiftLyrics(e){let t=this._player?.player_id;if(!t)return;let s=ti(this._lyricsOffset,e);this._offset=s,this._error="",this._wake(),window.clearTimeout(this._offsetTimer),this._offsetTimer=window.setTimeout(async()=>{try{await this._hass?.callWS({type:"cloudless_mixtape/lyrics/offset",player_id:t,seconds:s})}catch(i){this._offset===s&&(this._offset=null),this._error=x(this._hass)("failed",{detail:i?.message??String(i)})}},600)}_focusOn(e){this.updateComplete.then(()=>this.renderRoot.querySelector(e)?.focus())}async _change(e){if(!(!this._hass||this._busy)){this._busy=!0,this._error="";try{await this._hass.callWS(e)}catch(t){let s=x(this._hass);this._error=t?.code==="party_missing"?s("party_missing"):s("failed",{detail:t?.message??String(t)})}await this._ask(),this._busy=!1}}_media(e){let t=this._entity?.entity_id;t&&this._hass?.callService("media_player",e,{entity_id:t}).catch(()=>{})}get _lite(){return he(this.config).effects==="lite"}get _guard(){return this._party?.burn_in_guard??!0}get _closed(){return!!this._party&&!this._party.url&&this._party.can_manage&&!!this._player}get _chosenFiller(){let e=this._snapshot?.presets??[];return this._filler===null||e.some(t=>t.id===this._filler)?this._filler??null:e[0]?.id??null}get _player(){let e=this._snapshot?.players??[],t=this._party?.player_id;return(t?e.find(s=>s.player_id===t):void 0)??e.find(s=>s.entity_id===this.entity)??e.find(s=>s.state==="playing")}get _entity(){let e=this._player?.entity_id??this.entity;return e?this._hass?.states[e]:void 0}_url(e){return e?/^(https?:|data:|blob:)/.test(e)?e:this._hass?.hassUrl?this._hass.hassUrl(e):e:""}async _loadQueue(){let e=this._player;if(!e||!this._hass)return;let t=[e.player_id,e.queue_revision,e.current_item_id,e.rotation?.auto_items.length].join("|");if(t!==this._queueKey){this._queueKey=t,this._queueFailed=!1;try{let s=await this._hass.callWS({type:"cloudless_mixtape/queue",player_id:e.player_id});if(t!==this._queueKey)return;this._queue=s,this._noteWishes(s)}catch{t===this._queueKey&&(this._queueFailed=!0)}}}_noteWishes(e){let t=new Map(e.items.filter(n=>n.guest).map(n=>[`${n.item_id}|${n.guest}`,n.item_id])),s=this._wishes?.player===e.player_id?this._wishes.seen:null;this._wishes={player:e.player_id,seen:new Set(t.keys())};let i=s?[...t].filter(([n])=>!s.has(n)).map(([,n])=>n):[];i.length&&(this._greet=new Set(i),this._fresh=new Set([...this._fresh,...i]),this._freshTimers.push(window.setTimeout(()=>this._fresh=new Set([...this._fresh].filter(n=>!i.includes(n))),Gr)))}_loadPicture(e){if(e===this._pictureFor)return;if(this._pictureFor=e,!e){this._pictures=[];return}let t=new Image;t.onload=()=>{e===this._pictureFor&&(this._pictures=[...this._pictures.filter(s=>s!==e).slice(-1),e])},t.onerror=()=>{e===this._pictureFor&&(this._pictures=[])},t.src=e}async _loadAccent(e){if(e===this._accentFor||he(this.config).accent_from_cover===!1)return;this._accentFor=e;let t=this._hass?.mixtape_app?.image_src,s=e&&t?await t(e).catch(()=>e):e,i=s?await ds(s):null;e===this._accentFor&&(this._accent=i)}willUpdate(e){this.toggleAttribute("asleep",!this._awake),["_queue","_fresh","_awake","_panel","_party","_size"].some(s=>e.has(s))&&(this._rows=this._measureRows());let t=`${this._shownLook}|${this._wordless===this._song}`;this._coverBox=this._lookBefore&&t!==this._lookBefore?this.renderRoot.querySelector(".cover")?.getBoundingClientRect()??null:null,this._lookBefore=t,this._offset!==null&&Math.abs((this._player?.lyrics_offset??0)-this._offset)<.01&&(this._offset=null)}updated(){this._moveRows(),this._bringSong(),this._loadQueue(),this._loadAccent(this._picture),this._loadPicture(this._picture),this._fit(),this._growCover(),this._ticker.run(this.isConnected&&this._entity?.state==="playing")}_measureRows(){let e=new Map;return this.renderRoot.querySelectorAll(".side [data-flip]").forEach(t=>{let s=t.querySelector(".thumb")?.getBoundingClientRect();e.set(t.dataset.flip,{element:t,box:t.getBoundingClientRect(),thumb:s})}),e}_moveRows(){let e=this._rows;this._rows=null;let t=this._greet;if(!e||(this._greet=new Set,!W(this)))return;let[s,i]=this._size,n=Math.min(s,i)/100,a="cubic-bezier(0.2, 0.8, 0.2, 1)",l=0,c=new Set;this.renderRoot.querySelectorAll(".side [data-flip]").forEach(m=>{let v=m.dataset.flip;c.add(v);let b=e.get(v),f=m.getBoundingClientRect(),$=t.has(v);if(b){let k=b.box.top-f.top;if(Math.abs(k)<1||Math.abs(k)>2e3)return;let C=`translateY(${k}px)`;m.animate($?[{transform:`${C} scale(1)`},{transform:`translateY(${k*.5}px) scale(1.09)`,offset:.45},{transform:"translateY(0px) scale(1)"}]:[{transform:C},{transform:"none"}],{duration:$?1e3:560,easing:$?"ease-in-out":a})}else m.animate([{opacity:0,transform:$?`translateX(${26*n}px) scale(1.06)`:`translateY(${1.6*n}px)`},{opacity:1,transform:"none"}],{duration:$?900:450,delay:$?180:40*l++,easing:a,fill:"backwards"});$&&this._sparkle(f,n)});let _=this.renderRoot.querySelector(".leaving");_&&e.forEach(({element:m,box:v,thumb:b},f)=>{if(c.has(f)||!v.width)return;let $=(M,L)=>{Object.assign(M.style,{left:`${L.left}px`,top:`${L.top}px`,width:`${L.width}px`,height:`${L.height}px`}),_.append(M)},k=m.cloneNode(!0);$(k,v);let C=this.renderRoot.querySelector(".cover")?.getBoundingClientRect(),A=f===this._queue?.current_item_id;if(A&&b&&C?.width){let M=k.querySelector(".thumb"),L=M.cloneNode(!0);M.style.visibility="hidden",$(L,b);let q=`translate(${C.left-b.left}px, ${C.top-b.top}px) scale(${C.width/b.width})`;L.animate([{opacity:1,transform:"none"},{opacity:1,transform:q,offset:.75},{opacity:0,transform:q}],{duration:1100,easing:"cubic-bezier(0.4, 0, 0.2, 1)",fill:"forwards"}).onfinish=()=>L.remove()}k.animate([{opacity:1,transform:"none"},{opacity:0,transform:A?`translateX(${-6*n}px)`:`translateY(${1.6*n}px)`}],{duration:320,easing:"ease-in",fill:"forwards"}).onfinish=()=>k.remove()})}_sparkle(e,t){let s=this.renderRoot.querySelector(".leaving");if(!s)return;let[i,n]=[e.left+4*t,e.top+e.height/2];for(let a=0;a<12;a+=1){let l=document.createElement("i");l.className="spark",Object.assign(l.style,{left:`${i}px`,top:`${n}px`}),s.append(l);let c=a/12*Math.PI*2+Math.random()*.4,_=(7+Math.random()*6)*t,[m,v]=[Math.cos(c)*_,Math.sin(c)*_];l.animate([{opacity:0,transform:"translate(0px, 0px) scale(0.4)"},{opacity:1,transform:`translate(${m*.6}px, ${v*.6}px) scale(1.2)`,offset:.4},{opacity:0,transform:`translate(${m}px, ${v+2*t}px) scale(0.2)`}],{duration:900+Math.random()*400,delay:750,easing:"ease-out",fill:"both"}).onfinish=()=>l.remove()}}_bringSong(){let e=this._song,t=this._songBefore;this._songBefore=e,!(!e||!t||e===t||!W(this))&&this.renderRoot.querySelectorAll(".main .title, .main .artist").forEach((s,i)=>{s.animate([{opacity:0,transform:"translateY(60%)"},{opacity:1,transform:"none"}],{duration:700,delay:120+i*110,easing:"cubic-bezier(0.2, 0.8, 0.2, 1)",fill:"backwards"})})}_fit(){let e=[...this.renderRoot.querySelectorAll("[data-fit]")],t=[this._shownLook,...this._size,this._wordless===this._song,...e.map(s=>s.textContent)].join("|");if(t!==this._fitted){this._fitted=t;for(let s of e)s.style.fontSize="",s.classList.remove("two");for(let s of e){let i=s.clientWidth/s.scrollWidth;if(!(i<1))continue;let n=i<.55,a=parseFloat(getComputedStyle(s).fontSize),l=Math.min(...this._size)*.036;s.style.fontSize=`${Math.floor(Math.max(l,a*(n?Math.min(.55,i*1.7):i*.99)))}px`,s.classList.toggle("two",n)}}}_growCover(){let e=this._coverBox;this._coverBox=null;let t=this.renderRoot.querySelector(".cover");if(!e||!t||!W(this))return;let s=t.getBoundingClientRect();s.width&&t.animate([{transform:`translate(${e.left-s.left}px, ${e.top-s.top}px) scale(${e.width/s.width})`},{transform:"none"}],{duration:600,easing:"cubic-bezier(0.2, 0.8, 0.2, 1)"})}get _hasTrack(){let e=this._entity;return!!e&&!["off","unavailable","unknown"].includes(e.state)&&!!e.attributes.media_title}get _picture(){let e=this._entity?.attributes;return this._hasTrack?this._url(e?.entity_picture_local??e?.entity_picture):""}get _song(){return this._hasTrack?this._player?.song?.uri??this._entity?.attributes.media_title??"":""}get _chosenLook(){return this._look??this._party?.view??(this._party?.karaoke?"karaoke":"cover")}get _shownLook(){let e=this._chosenLook;return!this._song||this._closed||e!=="poster"&&this._wordless===this._song?"cover":e}get _codeSize(){let e={small:12,medium:18,large:30}[this._party?.code_size??"medium"];return this._hasTrack?e:Math.max(e,30)}render(){let e=x(this._hass),t=this._entity,s=this._player,i=t?.state==="playing",n=this._queue&&this._queue.player_id===s?.player_id?this._queue:null,a=n&&n.current_item_id===s?.current_item_id?n.current_guest??null:null,l=this._shownLook,[c,_]=this._guard?ta[this._drift]:[0,0],m=this._swap?"swap":"",v=`${this._shape} ${m}`,b=this._keyed&&this._shape==="upright"?`;padding-top:calc(6vmin + var(--safe-top) + ${this._keys}px)`:"",f=l==="poster"&&this._pictures.length>0;return r`<div style="--keys:${this._keys}px${this._accent?`;--mx-accent:${this._accent}`:""}">
      ${this._lite||!this._pictures.length?r`<div class="backdrop plain"></div>`:D(this._pictures,$=>$,$=>r`<div class="backdrop" style="background-image:url('${$}')"></div>`)}
      ${f?r`<div class="art ${v}">
            ${D(this._pictures,$=>$,$=>r`<div style="background-image:url('${$}')"></div>`)}
            <div class="shade"></div>
          </div>`:p}
      <div class="page ${v} ${this._keyed&&this._shape!=="upright"?"keyed":""}" style="transform:translate(${c}vmin, ${_}vmin)${b}">
        ${this._renderMain(e,l,a,i)}${this._renderSide(e,n,l)}
      </div>
      <div class="leaving" aria-hidden="true"></div>
      ${this._panel?r`<cloudless-mixtape-party-panel
            ?left=${this._swap}
            .hass=${this._hass}
            .party=${this._party}
            .view=${this._chosenLook}
            .offset=${s?this._lyricsOffset:null}
            .error=${this._error}
            @mx-done=${this._closePanel}
            @mx-look=${$=>this._chooseLook($.detail)}
            @mx-shift=${$=>this._shiftLyrics($.detail)}
            @mx-change=${$=>void this._setUp($.detail)}
            @mx-end=${this._end}
          ></cloudless-mixtape-party-panel>`:p}
      <div class="keys ${m}" ?hidden=${this._panel}>
        <button aria-label=${e(i?"pause":"play")} title=${e(i?"pause":"play")} @click=${()=>this._media("media_play_pause")}>
          ${u(i?"pause":"play")}
        </button>
        <button aria-label=${e("next")} title=${e("next")} @click=${()=>this._media("media_next_track")}>${u("next")}</button>
        <button class="gear" aria-label=${e("party_panel")} title=${e("party_panel")} @click=${this._openPanel}>${u("settings")}</button>
        <button aria-label=${e("close")} title=${e("close")} @click=${this.close}>${u("close")}</button>
      </div>
    </div>`}_renderMain(e,t,s,i){let n=this._entity?.attributes??{},a=this._party?.name?r`<div class="name" data-fit>${this._party.name}</div>`:p;if(!this._hasTrack)return r`<div class="main cover-look alone">
        ${a}
        <div class="duo">
          <div class="now">
            ${this._renderCover()}
            <div class="title" data-fit>${e("nothing_playing")}</div>
            ${this._party?.url&&this._party.can_add?r`<div class="hint">${e("party_first")}</div>`:p}
          </div>
        </div>
      </div>`;let l=Number(n.media_duration)||0,c=Date.parse(n.media_position_updated_at??""),_=Mt(Number(n.media_position)||0,c,i,l,this._now),m=r`<div class="title" data-fit>${n.media_title}</div>`,v=r`<div class="artist">
      <span>${n.media_artist??""}</span>${s?r`<span class="wish">${u(s==="boost"?"playNext":"person")}${e(s==="boost"?"party_boost":"party_request")}</span>`:p}
    </div>`,b=l?r`<div class="bar"><div style="transform:scaleX(${(_/l).toFixed(4)})"></div></div>`:p,f=this._wordless!==this._song,$=k=>f&&this._player?r`<cloudless-mixtape-lyrics
            big
            ?brief=${k}
            .hass=${this._hass}
            .player=${this._player.player_id}
            .song=${this._song}
            .position=${Number(n.media_position)||0}
            .reportedAt=${c}
            .duration=${l}
            .playing=${i}
            .online=${he(this.config).lyrics_online!==!1}
            .offset=${this._lyricsOffset}
            .ahead=${this._party?.lyrics_ahead??!0}
            @mx-wordless=${()=>this._wordless=this._song}
          ></cloudless-mixtape-lyrics>`:p;switch(t){case"poster":return r`<div class="main poster-look">${a}<div class="rest"></div>${m}${v}${$(!0)}${b}</div>`;case"karaoke":return r`<div class="main karaoke-look">
          <div class="head">${this._renderCover()}<div class="about">${m}${v}</div>${a}</div>
          ${b}${$(!1)}
        </div>`;case"stage":return r`<div class="main stage-look">
          <div class="head">${this._renderCover()}<div class="about">${a}${m}${v}</div></div>
          ${b}${$(!1)}
        </div>`;default:{let k=this._shape===""&&f;return r`<div class="main cover-look ${k?"":"alone"} ${this._party?.name?"named":""}">
          ${a}
          <div class="duo">
            <div class="now">${this._renderCover()}${m}${v}${b}${k?p:$(!0)}</div>
            ${k?$(!1):p}
          </div>
        </div>`}}}_renderCover(){return r`<div class="cover">
      ${this._pictures.length?D(this._pictures,e=>e,e=>r`<img src=${e} alt="" draggable="false" />`):u("music")}
    </div>`}_renderSide(e,t,s){if(this._closed)return this._renderBegin(e);let i=this._renderCode(e),n=t?.items??[];return r`<div class="side">
      ${this._renderRows(e,n,i!==p,s)}
      ${i===p?this._party&&!this._party.url?r`<div class="hint">${e(this._party.can_manage?"party_no_player":"party_closed")}</div>`:p:r`<div class="join ${n.length?"":"big"} ${this._codeSize>20?"wide":""}">
            ${i}
            <div class="invite">${this._party?.text||e(this._party?.can_add?"party_invite":"party_join")}</div>
          </div>`}
      ${this._error&&!this._panel?r`<div class="hint">${this._error}</div>`:p}
    </div>`}_renderRows(e,t,s,i){let[n,a]=this._size,l=this._shape==="upright",c=l?{cover:98,poster:88,stage:84,karaoke:72}[i]:0,_=(a-this._unsafe-(this._keyed?this._keys:0))/Math.min(n,a)*100-12-c-(s?this._codeSize+(l?7:4):0),m=[],v=null;for(let $ of t){let k=$.guest?"party_requests":$.auto?"party_from_mix":"up_next",C=(7.5+(k===v?0:m.length?6.6:4.6))*(l?1.26:1);if(C>_)break;_-=C,m.push({item:$,heading:k===v?null:k}),v=k}let b=m[m.length-1],f=t.slice(m.length).find($=>this._fresh.has($.item_id));return b&&f&&!this._fresh.has(b.item.item_id)&&(b.item=f),D(m,({item:$})=>$.item_id,({item:$,heading:k})=>r`${k?r`<h2 data-flip="heading ${k}">${u(k==="party_requests"?"person":"music")}${e(k)}</h2>`:p}${this._renderRow(e,$)}`)}_renderBegin(e){let t=this._player,s=this._chosenFiller,i=(n,a)=>r`<button class=${s===n?"on":""} aria-pressed=${s===n?"true":"false"} @click=${()=>this._filler=n}>${a}</button>`;return r`<div class="side begin">
      <div class="invite-title">${e("party_begin")}</div>
      <div class="hint">${e("party_begin_hint",{player:t.name})}</div>
      ${t.rotation?r`<div class="hint">${e("party_rotation_on")}</div>`:r`<h2>${e("party_filler")}</h2>
            <div class="options">
              ${(this._snapshot?.presets??[]).map(n=>i(n.id,n.name))} ${i(null,e("party_filler_none"))}
            </div>`}
      <div><button class="go" ?disabled=${this._busy} @click=${this._start}>${e(this._busy?"party_starting":"party_start")}</button></div>
      ${this._error&&!this._panel?r`<div class="hint">${this._error}</div>`:p}
    </div>`}_renderRow(e,t){let s=this._fresh.has(t.item_id),i=t.artists.join(", ");return r`<div class="entry ${s?"fresh":""}" data-flip=${t.item_id}>
      ${t.image?r`<img class="thumb" src=${this._url(t.image)} alt="" draggable="false" />`:r`<span class="thumb">${u("music")}</span>`}
      <div class="words">
        <div class="song">${t.title}</div>
        <div class="by ${t.guest?"told":""}">
          ${t.guest?r`<div aria-hidden=${s?"false":"true"}>${e(t.guest==="boost"?"party_boost":"party_new_request")}</div>`:p}
          <div>${i}</div>
        </div>
      </div>
      ${t.guest==="boost"?u("playNext"):p}
    </div>`}_renderCode(e){let t=this._party?.url??"";if(t!==this._qrFor&&(this._qrFor=t,this._qr=t?Yn(t):null),!this._qr)return p;let s=this._qr.size+8,i=this._codeSize;return r`<svg
      class="code"
      style="width:${i}vmin;height:${i}vmin"
      viewBox="-4 -4 ${s} ${s}"
      shape-rendering="crispEdges"
      role="img"
      aria-label=${e("party_join")}
    >
      <path d=${this._qr.path} fill="#000"></path>
    </svg>`}};h([w({attribute:!1})],G.prototype,"config",2),h([w()],G.prototype,"entity",2),h([g()],G.prototype,"_snapshot",2),h([g()],G.prototype,"_party",2),h([g()],G.prototype,"_queue",2),h([g()],G.prototype,"_accent",2),h([g()],G.prototype,"_now",2),h([g()],G.prototype,"_awake",2),h([g()],G.prototype,"_swapped",2),h([g()],G.prototype,"_drift",2),h([g()],G.prototype,"_look",2),h([g()],G.prototype,"_wordless",2),h([g()],G.prototype,"_filler",2),h([g()],G.prototype,"_busy",2),h([g()],G.prototype,"_panel",2),h([g()],G.prototype,"_offset",2),h([g()],G.prototype,"_pictures",2),h([g()],G.prototype,"_fresh",2),h([g()],G.prototype,"_size",2),h([g()],G.prototype,"_unsafe",2),h([g()],G.prototype,"_error",2);customElements.get("cloudless-mixtape-party")||customElements.define("cloudless-mixtape-party",G);var Qr=[0,2,3,5],Jr=[60,80,100],We=class extends T{constructor(){super(...arguments);this.snapshot=null;this._list=null;this._busy=!1;this._removing=null;this._profileStamp=null}static{this.styles=[z,I,E`
      :host {
        display: grid;
        gap: 10px;
        color: var(--mx-text);
      }
      p {
        margin: 0;
      }
      .auto {
        display: grid;
        gap: 8px;
        justify-items: start;
      }
      .segmented {
        flex-wrap: wrap;
      }
      .artists {
        display: grid;
        gap: 2px;
        margin: 0 -8px;
      }
      .artist {
        display: flex;
        align-items: center;
        gap: 12px;
        min-height: 52px;
        padding: 4px 8px;
        border-radius: 12px;
      }
      .art {
        flex: none;
        width: 44px;
        height: 44px;
        border-radius: 50%;
        object-fit: cover;
        background: rgba(255, 255, 255, 0.08);
        display: grid;
        place-items: center;
      }
      .art .ic {
        width: 20px;
        height: 20px;
        opacity: 0.5;
      }
      .text {
        flex: 1;
        min-width: 0;
        display: grid;
      }
      .text span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .name {
        font-size: 14.5px;
        font-weight: 550;
      }
      .by {
        font-size: 12.5px;
        color: var(--mx-sub);
      }
      .news {
        flex: none;
        min-width: 22px;
        height: 22px;
        padding: 0 7px;
        border-radius: 999px;
        display: grid;
        place-items: center;
        font-size: 12px;
        font-weight: 700;
        color: var(--mx-on-accent, #111);
        background: var(--mx-accent);
      }
      .icon-btn {
        flex: none;
        width: 40px;
        height: 40px;
        display: grid;
        place-items: center;
        border-radius: 50%;
        color: var(--mx-sub);
      }
      .icon-btn:hover,
      .icon-btn:focus-visible {
        color: var(--mx-text);
        background: rgba(255, 255, 255, 0.08);
      }
      .icon-btn .ic {
        width: 20px;
        height: 20px;
      }
      .ask {
        display: grid;
        gap: 8px;
        padding: 4px 8px 10px;
      }
    `]}updated(){let e=this.snapshot?.profile?String(this.snapshot.profile.id):"";this.hass&&e!==this._profileStamp&&(this._profileStamp=e,this._load())}async _load(){try{let e=await this.hass.callWS({type:"cloudless_mixtape/follow/list"});this._list={artists:e?.artists??[],auto_min:e?.auto_min??0,auto_rating:e?.auto_rating??0,checked_at:e?.checked_at??null}}catch{this._list=this._list??{artists:[],auto_min:0,auto_rating:0,checked_at:null}}}render(){let e=x(this.hass),t=this._list;if(!t)return r`<p class="sub">${e("loading")}</p>`;let s=t.checked_at?new Date(t.checked_at*1e3).toLocaleString(this.hass?.language,{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}):null,i=this.snapshot?.settings,n=i?.rating_mode==="stars",a=t.auto_rating||i?.favorite_threshold||80,l=e(a>=100?"threshold_100":a<=60?"threshold_60":"threshold_80");return r`
      <div class="auto">
        <span>${e("follow_auto")}</span>
        <div class="segmented">
          ${Qr.map(c=>r`<button class=${t.auto_min===c?"on":""} ?disabled=${this._busy} @click=${()=>this._setAuto({auto_min:c})}>
                ${c?n?e("follow_songs",{n:c}):e("follow_auto_from",{n:c}):e("follow_off")}
              </button>`)}
        </div>
        ${n&&t.auto_min?r`<span>${e("follow_min_rating")}</span>
              <div class="segmented">
                ${Jr.map(c=>r`<button class=${a===c?"on":""} ?disabled=${this._busy} @click=${()=>this._setAuto({auto_rating:c})}>
                      ${e("stars_short",{n:c/20})}
                    </button>`)}
              </div>`:p}
      </div>
      <p class="sub">${n?e("follow_auto_hint_stars",{stars:l}):e("follow_auto_hint")}</p>
      <div class="artists">
        ${D(t.artists,c=>c.id,(c,_)=>this._renderArtist(e,c,_))}
      </div>
      ${t.artists.length?p:r`<p class="sub">${e("follow_none")}</p>`}
      <div class="row">
        <span class="sub">${s?e("follow_checked",{when:s}):e("follow_never_checked")}</span>
        <button class="pill" ?disabled=${this._busy||!t.artists.length} @click=${this._check}>
          ${u("refresh")}<span>${e(this._busy?"loading":"follow_check")}</span>
        </button>
      </div>
    `}_renderArtist(e,t,s){let i=this._removing===t.id;return r`<div class="mx-row-in" style="--i:${s}">
      <div class="artist">
        ${t.image?r`<img class="art" src=${t.image} alt="" loading="lazy" draggable="false" />`:r`<span class="art">${u("person")}</span>`}
        <span class="text">
          <span class="name">${t.name}</span>
          <span class="by">${[t.auto?e("follow_automatic"):"",t.new_releases?e("follow_new",{n:t.new_releases}):""].filter(Boolean).join(" \xB7 ")}</span>
        </span>
        ${t.new_releases?r`<span class="news" title=${e("follow_new",{n:t.new_releases})}>${t.new_releases}</span>`:p}
        <button class="icon-btn" aria-label=${e("unfollow")} title=${e("unfollow")} @click=${()=>this._removing=i?null:t.id}>
          ${u("close")}
        </button>
      </div>
      <cloudless-mixtape-fold
        .open=${i}
        .content=${()=>r`<div class="ask">
          <p>${e(t.auto?"unfollow_question_auto":"unfollow_question",{name:t.name})}</p>
          <div class="chips">
            <button class="pill danger" ?disabled=${this._busy} @click=${()=>this._remove(t)}>${e("unfollow")}</button>
            <button class="pill quiet" @click=${()=>this._removing=null}>${e("cancel")}</button>
          </div>
        </div>`}
      ></cloudless-mixtape-fold>
    </div>`}async _setAuto(e){let t=this._list;if(!(!this.hass||!t)&&!Object.entries(e).every(([s,i])=>t[s]===i)){this._list={...t,...e};try{await this.hass.callWS({type:"cloudless_mixtape/follow/settings",...e}),this._load()}catch(s){this._list=t,this._toast(x(this.hass)("failed",{detail:s?.message??String(s)}))}}}async _remove(e){if(!this.hass)return;let t=x(this.hass);this._busy=!0;try{await this.hass.callWS({type:"cloudless_mixtape/follow/remove",follow_id:e.id}),this._removing=null,this._list&&(this._list={...this._list,artists:this._list.artists.filter(s=>s.id!==e.id)}),this._toast(t("unfollowed",{name:e.name}))}catch(s){this._toast(t("failed",{detail:s?.message??String(s)}))}finally{this._busy=!1}}async _check(){if(!this.hass)return;let e=x(this.hass);this._busy=!0;try{let t=await this.hass.callWS({type:"cloudless_mixtape/follow/check"});this._toast(t?.new?e("follow_found",{n:t.new}):e("follow_nothing_new")),await this._load()}catch(t){this._toast(e("failed",{detail:t?.message??String(t)}))}finally{this._busy=!1}}_toast(e){this.dispatchEvent(new CustomEvent("mx-toast",{detail:{text:e},bubbles:!0,composed:!0}))}};h([w({attribute:!1})],We.prototype,"hass",2),h([w({attribute:!1})],We.prototype,"snapshot",2),h([g()],We.prototype,"_list",2),h([g()],We.prototype,"_busy",2),h([g()],We.prototype,"_removing",2);customElements.get("cloudless-mixtape-follow")||customElements.define("cloudless-mixtape-follow",We);var Xr=50,sa=350,eo=["removed","added","rating","plays","title"],to=["all","removed","never","old_library","mixtape_library"],so=[30,182,365,0],U=class extends T{constructor(){super(...arguments);this.snapshot=null;this.oldLibrary=0;this.mixtapeLibrary=0;this._sort="removed";this._filter="all";this._query="";this._rated=!1;this._items=null;this._total=0;this._more=!1;this._loading=!1;this._open=null;this._deleting=null;this._linking=null;this._linkQuery="";this._found=null;this._purge=null;this._busy=!1;this._key="";this._profileStamp=null}static{this.styles=[z,I,He,E`
      :host {
        display: grid;
        gap: 10px;
        color: var(--mx-text);
      }
      p {
        margin: 0;
      }
      .tools {
        display: grid;
        gap: 8px;
      }
      .tools input[type="text"] {
        width: 100%;
      }
      .tools .row select {
        max-width: 60%;
      }
      .segmented {
        flex-wrap: wrap;
      }
      .songs {
        display: grid;
        gap: 2px;
        margin: 0 -8px;
      }
      .song {
        border-radius: 12px;
        transition: background-color 0.2s;
      }
      .song.open {
        background: rgba(255, 255, 255, 0.06);
      }
      .line {
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
        padding: 6px 8px;
        text-align: left;
        border-radius: 12px;
      }
      .art {
        flex: none;
        width: 44px;
        height: 44px;
        border-radius: 8px;
        object-fit: cover;
        background: rgba(255, 255, 255, 0.08);
        display: grid;
        place-items: center;
      }
      .art .ic {
        width: 20px;
        height: 20px;
        opacity: 0.5;
      }
      .text {
        flex: 1;
        min-width: 0;
        display: grid;
      }
      .text span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .name {
        font-size: 14.5px;
        font-weight: 550;
      }
      .by,
      .when {
        font-size: 12.5px;
        color: var(--mx-sub);
      }
      .text span.when {
        font-size: 12px;
        font-variant-numeric: tabular-nums;
        white-space: normal;
      }
      .mark {
        flex: none;
        display: inline-flex;
        align-items: center;
        gap: 3px;
        font-size: 12.5px;
        font-variant-numeric: tabular-nums;
        color: var(--mx-sub);
      }
      .mark .ic {
        width: 14px;
        height: 14px;
        color: var(--mx-accent);
      }
      .actions {
        display: grid;
        gap: 10px;
        padding: 0 8px 10px;
      }
      .actions .chips {
        gap: 8px;
      }
      .finder {
        display: grid;
        gap: 6px;
      }
      .finder input {
        width: 100%;
      }
      .hit {
        display: flex;
        align-items: center;
        gap: 10px;
        width: 100%;
        padding: 6px 4px;
        border-radius: 10px;
        text-align: left;
      }
      .hit:hover {
        background: rgba(255, 255, 255, 0.06);
      }
      .hit .text span + span {
        font-size: 12.5px;
        color: var(--mx-sub);
      }
      .more {
        justify-self: center;
      }
      .question {
        display: grid;
        gap: 8px;
        padding: 12px 14px;
        border-radius: 14px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid var(--mx-line);
      }
      h4 {
        margin: 6px 0 0;
        font-size: 13.5px;
        font-weight: 650;
      }
    `]}disconnectedCallback(){super.disconnectedCallback(),window.clearTimeout(this._searchTimer),window.clearTimeout(this._linkTimer)}updated(){let e=this.snapshot?.profile,t=e?`${e.id}|${this.snapshot?.settings?.library_mode??""}`:"";this.hass&&t!==this._profileStamp&&(this._profileStamp=t,this._reload())}get _main(){return this.snapshot?.profile?.main!==!1}_reload(){this._key="",this._page(0)}async _page(e){if(!this.hass)return;let t={sort:this._sort,filter:this._filter,search:this._query.trim()||void 0,rated:this._rated||void 0},s=JSON.stringify(t);if(e===0)this._key=s,this._open=null;else if(s!==this._key)return;this._loading=!0;try{let i=await this.hass.callWS({type:"cloudless_mixtape/former",...t,limit:Xr,offset:e});if(s!==this._key)return;this._items=e?[...this._items??[],...i.items]:i.items,this._total=i.total,this._more=i.more}catch(i){s===this._key&&(this._items=this._items??[]),this._fail(i)}finally{s===this._key&&(this._loading=!1)}}render(){let e=x(this.hass),t=this._items;return r`
      <div class="tools">
        <input
          type="text"
          inputmode="search"
          autocomplete="off"
          placeholder=${e("former_search")}
          aria-label=${e("former_search")}
          .value=${this._query}
          @input=${s=>this._search(s.target.value)}
        />
        <div class="segmented" role="group" aria-label=${e("former_filter")}>
          ${to.filter(s=>this._shows(s)).map(s=>r`<button class=${this._filter===s?"on":""} aria-pressed=${this._filter===s?"true":"false"} @click=${()=>this._set({_filter:s})}>
                ${e(`former_filter_${s}`)}
              </button>`)}
        </div>
        <div class="row">
          <span>${e("former_sort")}</span>
          <select aria-label=${e("former_sort")} @change=${s=>this._set({_sort:s.target.value})}>
            ${eo.map(s=>r`<option value=${s} ?selected=${this._sort===s}>${e(`former_sort_${s}`)}</option>`)}
          </select>
        </div>
        <div class="row">
          <span>${e("former_rated")}</span>
          <button
            class="switch ${this._rated?"on":""}"
            role="switch"
            aria-checked=${this._rated?"true":"false"}
            aria-label=${e("former_rated")}
            @click=${()=>this._set({_rated:!this._rated})}
          ></button>
        </div>
      </div>
      ${t?t.length?r`<p class="sub">${e("former_count",{n:this._total.toLocaleString(this.hass?.language)})}</p>
              <div class="songs">
                ${D(t,s=>s.song_id,(s,i)=>this._renderSong(e,s,i))}
              </div>
              ${this._more?r`<button class="pill more" ?disabled=${this._loading} @click=${()=>this._page(t.length)}>
                    <span>${e(this._loading?"loading":"load_more")}</span>
                  </button>`:p}`:r`<p class="sub mx-fade-in">${e(this._query||this._rated||this._filter!=="all"?"former_none_found":"former_none")}</p>`:r`<div class="songs" aria-busy="true">
            ${Array.from({length:4},()=>r`<div class="skeleton"><i></i><span><b></b><b></b></span></div>`)}
          </div>`}
      ${this._renderPurge(e)}
    `}_shows(e){return e===this._filter?!0:e==="old_library"?this.oldLibrary>0:e==="mixtape_library"?this.mixtapeLibrary>0:!0}_renderSong(e,t,s){let i=this._open===t.song_id,a=this.snapshot?.settings.rating_mode==="stars"&&t.rating!==null?r`<span class="mark">${u("star")}${(t.rating/20).toLocaleString(this.hass?.language)}</span>`:t.favorite?r`<span class="mark">${u("heart")}</span>`:p;return r`<div class="song mx-row-in ${i?"open":""}" style="--i:${s}">
      <button class="line" aria-expanded=${i?"true":"false"} @click=${()=>this._toggle(t)}>
        ${t.image?r`<img class="art" src=${t.image} alt="" loading="lazy" draggable="false" />`:r`<span class="art">${u("music")}</span>`}
        <span class="text">
          <span class="name">${t.title}</span>
          <span class="by">${t.artists.join(", ")}</span>
          <span class="when">${this._when(e,t)}</span>
        </span>
        ${ht(t.tags,this.snapshot?.tags)} ${a}
      </button>
      <cloudless-mixtape-fold .open=${i} .content=${()=>this._renderActions(e,t)}></cloudless-mixtape-fold>
    </div>`}_when(e,t){let s=n=>new Date(n*1e3).toLocaleDateString(this.hass?.language,{day:"numeric",month:"short",year:"numeric"}),i=[];return t.added_at&&i.push(e("former_added",{date:s(t.added_at)})),i.push(t.removed_at?e("former_removed",{date:s(t.removed_at)}):e("former_never")),t.removed_reason&&i.push(e(`former_reason_${t.removed_reason}`)),i.push(e(t.plays===1?"former_play":"former_plays",{n:t.plays.toLocaleString(this.hass?.language)})),i.join(" \xB7 ")}_renderActions(e,t){let s=this._deleting===t.song_id,i=this._linking===t.song_id;return r`<div class="actions">
      <div class="chips">
        ${t.uri?r`<button class="pill" @click=${()=>this._listen(t)}>${u("play")}<span>${e("former_listen")}</span></button>`:p}
        <button class="pill primary" ?disabled=${this._busy||this._main&&!t.uri} @click=${()=>this._restore(t)}>
          ${u("libAdd")}<span>${e("former_restore")}</span>
        </button>
        ${this._main?r`<button class="pill ${i?"on":""}" @click=${()=>this._startLink(t)}>${u("link")}<span>${e("link_to")}</span></button>`:p}
        <button class="pill danger ${s?"on":""}" @click=${()=>this._deleting=s?null:t.song_id}>
          ${u("trash")}<span>${e("former_delete")}</span>
        </button>
      </div>
      <cloudless-mixtape-fold
        .open=${s}
        .content=${()=>r`<div class="question" role="alertdialog">
          <span>${e("former_delete_question",{title:t.title})}</span>
          <div class="chips">
            <button class="pill danger" ?disabled=${this._busy} @click=${()=>this._delete(t)}>${u("trash")}<span>${e("former_delete")}</span></button>
            <button class="pill quiet" @click=${()=>this._deleting=null}>${e("cancel")}</button>
          </div>
        </div>`}
      ></cloudless-mixtape-fold>
      <cloudless-mixtape-fold
        .open=${i}
        .content=${()=>r`<div class="finder">
          <p class="sub">${e("former_link_hint")}</p>
          <input
            type="text"
            inputmode="search"
            placeholder=${e("link_search")}
            aria-label=${e("link_search")}
            .value=${this._linkQuery}
            @input=${n=>this._findLink(n.target.value)}
          />
          ${(this._found??[]).map(n=>r`<button class="hit" @click=${()=>this._link(t,n)}>
                <span class="text"><span>${n.title}${n.version?` (${n.version})`:""}</span><span>${n.artists.join(", ")}${n.album?` \xB7 ${n.album}`:""}</span></span>
                <span class="sub">${n.duration?J(n.duration):""}</span>
              </button>`)}
        </div>`}
      ></cloudless-mixtape-fold>
    </div>`}_renderPurge(e){let t=this._purge;return r`<h4>${e("former_purge")}</h4>
      <p class="sub">${e("former_purge_hint")}</p>
      <div class="chips">
        ${so.map(s=>r`<button class="pill ${t?.days===s?"on":""}" ?disabled=${this._busy} @click=${()=>this._askPurge(s)}>
              <span>${e(s?`former_purge_${s}`:"former_purge_all")}</span>
            </button>`)}
      </div>
      <cloudless-mixtape-fold
        .open=${!!t}
        .content=${()=>{let s=this._purge?.count;return this._purge?r`<div class="question" role="alertdialog">
            ${s?s.songs?r`<span>${this._purgeQuestion(e,this._purge.filter,s.songs)}</span>
                    <span class="sub">${e("former_purge_loses",{rated:s.rated.toLocaleString(this.hass?.language),plays:s.plays.toLocaleString(this.hass?.language)})}</span>
                    <div class="chips">
                      <button class="pill danger" ?disabled=${this._busy} @click=${()=>this._runPurge()}>${u("trash")}<span>${e("former_delete")}</span></button>
                      <button class="pill quiet" @click=${()=>this._purge=null}>${e("cancel")}</button>
                    </div>`:r`<span>${e("former_purge_nothing")}</span>
                    <div class="chips"><button class="pill quiet" @click=${()=>this._purge=null}>${e("close")}</button></div>`:r`<span>${e("loading")}</span>`}
          </div>`:p}}
      ></cloudless-mixtape-fold>`}_purgeQuestion(e,t,s){let i=s.toLocaleString(this.hass?.language);if(t==="all")return s===1?e("former_purge_question_one"):e("former_purge_question",{n:i});let n=e(`former_filter_${t}`);return s===1?e("former_purge_question_one_in",{category:n}):e("former_purge_question_in",{n:i,category:n})}_set(e){Object.assign(this,e),e._filter!==void 0&&(this._purge=null),this._reload()}_search(e){this._query=e,window.clearTimeout(this._searchTimer),this._searchTimer=window.setTimeout(()=>this._reload(),sa)}_toggle(e){this._deleting=null,this._linking=null,this._open=this._open===e.song_id?null:e.song_id}_listen(e){if(!e.uri)return;let t={media_type:"track",uri:e.uri,item_id:String(e.song_id),provider:"mixtape",title:e.title,version:"",artists:e.artists,album:e.album,duration:e.duration,year:null,owner:"",image:e.image,favorite:e.favorite,in_library:!0,song_id:e.song_id,rating:e.rating,tags:e.tags};this.dispatchEvent(new CustomEvent("mx-sheet",{detail:{kind:"item",item:t},bubbles:!0,composed:!0}))}async _restore(e){if(!this.hass)return;let t=x(this.hass);this._busy=!0;try{let s=await this.hass.callWS({type:"cloudless_mixtape/former/restore",song_ids:[e.song_id]});if(s.failed?.includes(e.song_id)||!s.restored){this._toast(t("former_restore_failed",{title:e.title}));return}this._drop(e.song_id),this._toast(t("former_restored",{title:e.title}))}catch(s){this._fail(s)}finally{this._busy=!1}}async _delete(e){if(!this.hass)return;let t=x(this.hass);this._busy=!0;try{await this.hass.callWS({type:"cloudless_mixtape/former/delete",song_ids:[e.song_id]}),this._deleting=null,this._drop(e.song_id),this._toast(t("former_deleted",{title:e.title}))}catch(s){this._fail(s)}finally{this._busy=!1}}async _askPurge(e){if(!this.hass)return;if(this._purge?.days===e){this._purge=null;return}let t=e===0?this._filter:"all",s={days:e,filter:t,count:null};this._purge=s;try{let i=await this.hass.callWS({type:"cloudless_mixtape/former/delete",removed_days:e,filter:t,preview:!0});this._purge===s&&(this._purge={days:e,filter:t,count:i})}catch(i){this._purge===s&&(this._purge=null),this._fail(i)}}async _runPurge(){let e=this._purge;if(!e||!this.hass)return;let t=x(this.hass);this._busy=!0;try{let s=await this.hass.callWS({type:"cloudless_mixtape/former/delete",removed_days:e.days,filter:e.filter});this._purge=null,this._toast(t("former_purged",{n:(s?.songs??0).toLocaleString(this.hass.language)})),this._reload()}catch(s){this._fail(s)}finally{this._busy=!1}}_drop(e){this._items=(this._items??[]).filter(t=>t.song_id!==e),this._total=Math.max(0,this._total-1),this._open===e&&(this._open=null)}_startLink(e){if(this._deleting=null,this._linking===e.song_id){this._linking=null;return}this._linking=e.song_id,this._findLink(`${e.artists[0]??""} ${e.title}`.trim())}_findLink(e){if(this._linkQuery=e,window.clearTimeout(this._linkTimer),e.trim().length<2){this._found=[];return}this._linkTimer=window.setTimeout(async()=>{try{let t=await this.hass.callWS({type:"cloudless_mixtape/library/list",media_type:"track",search:e,limit:12});e===this._linkQuery&&(this._found=t.items)}catch{e===this._linkQuery&&(this._found=[])}},sa)}async _link(e,t){let s=x(this.hass);try{await this.hass.callWS({type:"cloudless_mixtape/link",song_id:e.song_id,uri:t.uri}),this._linking=null,this._drop(e.song_id),this._toast(s("linked",{title:e.title}))}catch(i){this._fail(i)}}_fail(e){this._toast(x(this.hass)("failed",{detail:e?.message??String(e)}))}_toast(e){this.dispatchEvent(new CustomEvent("mx-toast",{detail:{text:e},bubbles:!0,composed:!0}))}};h([w({attribute:!1})],U.prototype,"hass",2),h([w({attribute:!1})],U.prototype,"snapshot",2),h([w({type:Number})],U.prototype,"oldLibrary",2),h([w({type:Number})],U.prototype,"mixtapeLibrary",2),h([g()],U.prototype,"_sort",2),h([g()],U.prototype,"_filter",2),h([g()],U.prototype,"_query",2),h([g()],U.prototype,"_rated",2),h([g()],U.prototype,"_items",2),h([g()],U.prototype,"_total",2),h([g()],U.prototype,"_more",2),h([g()],U.prototype,"_loading",2),h([g()],U.prototype,"_open",2),h([g()],U.prototype,"_deleting",2),h([g()],U.prototype,"_linking",2),h([g()],U.prototype,"_linkQuery",2),h([g()],U.prototype,"_found",2),h([g()],U.prototype,"_purge",2),h([g()],U.prototype,"_busy",2);customElements.get("cloudless-mixtape-former")||customElements.define("cloudless-mixtape-former",U);var ia=100,hi=864e5,io=["today","week","month","all"],no=["rating","library","tag","preset","setting","playlist","link","profile","purge","undo"],ao=["card","voice","action","automation","sync","system","undo","legacy"],ro={rating:"star",library:"libAdd",preset:"tune",setting:"settings",playlist:"playlistAdd",link:"link",profile:"account",tag:"tag",purge:"trash",undo:"undo"},ee=class extends T{constructor(){super(...arguments);this.snapshot=null;this._range="week";this._kind="";this._origin="";this._everybody=!1;this._user="";this._people=new Map;this._forced=new Set;this._moment="";this._entries=null;this._more=!1;this._loading=!1;this._open=new Map;this._pending=null;this._busy=!1;this._key="";this._lastAnchor=null;this._shown=null;this._askMoment=()=>{let e=Math.floor(new Date(this._moment).getTime()/1e3);if(!Number.isFinite(e))return;let t=x(this.hass);this._ask({title:t("undo_from_here_title",{time:this._when(e)}),anchor:"shown",filter:this._sinceFilter(e)},!0)}}static{this.styles=[z,I,E`
      :host {
        display: block;
        color: var(--mx-text);
      }
      p {
        margin: 0;
      }
      .filters {
        display: grid;
        gap: 10px;
        margin-bottom: 12px;
      }
      .chips {
        flex-wrap: wrap;
      }
      .selects {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .selects select {
        flex: 1;
        min-width: 130px;
      }
      .moment {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        align-items: center;
      }
      .moment input {
        flex: 1;
        min-width: 180px;
        min-height: 36px;
        padding: 0 10px;
        border-radius: 10px;
        border: 1px solid var(--mx-line);
        background: rgba(255, 255, 255, 0.06);
        color: inherit;
        font: inherit;
        color-scheme: dark;
      }
      .conflicts {
        display: grid;
        gap: 4px;
        max-height: 220px;
        overflow-y: auto;
      }
      .conflict {
        display: flex;
        gap: 8px;
        align-items: center;
        font-size: 13.5px;
      }
      .warn {
        color: #ffb74d;
      }
      h4 {
        margin: 0;
        padding: 14px 0 4px;
        font-size: 12px;
        font-weight: 650;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--mx-sub);
      }
      .entry {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr) auto;
        gap: 10px;
        align-items: center;
        padding: 6px 0;
      }
      .entry > .ic {
        width: 20px;
        height: 20px;
        color: var(--mx-sub);
      }
      .text {
        display: grid;
        min-width: 0;
      }
      .text span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .what {
        font-size: 14px;
        font-weight: 550;
      }
      .how,
      .by {
        font-size: 12.5px;
        color: var(--mx-sub);
      }
      .undone .what,
      .undone .how {
        text-decoration: line-through;
        text-decoration-color: rgba(255, 255, 255, 0.45);
      }
      .actions {
        display: flex;
        gap: 2px;
      }
      .icon-btn {
        width: 36px;
        height: 36px;
        display: grid;
        place-items: center;
        border-radius: 50%;
        color: var(--mx-sub);
      }
      .icon-btn:hover,
      .icon-btn:focus-visible {
        color: var(--mx-text);
        background: rgba(255, 255, 255, 0.08);
      }
      .icon-btn .ic {
        width: 20px;
        height: 20px;
      }
      .fold .ic {
        transform: rotate(-90deg);
        transition: transform calc(var(--mx-t) * 0.2s) var(--mx-ease);
      }
      .fold.open .ic {
        transform: none;
      }
      .parts {
        margin: 0 0 6px 30px;
        padding-left: 10px;
        border-left: 2px solid var(--mx-line);
      }
      .parts .entry {
        grid-template-columns: minmax(0, 1fr);
        padding: 3px 0;
      }
      .confirm {
        display: grid;
        gap: 8px;
        margin: 6px 0 10px;
        padding: 12px 14px;
        border-radius: 14px;
        background: rgba(34, 34, 42, 0.98);
        border: 1px solid var(--mx-line);
        box-shadow: 0 8px 28px rgba(0, 0, 0, 0.45);
        font-size: 14px;
      }
      .more {
        justify-self: center;
        margin-top: 10px;
      }
      .list {
        display: grid;
      }
    `]}updated(){this._load()}_query(){let e={},t=this._since();return t!==null&&(e.since=t),this._kind&&(e.kind=this._kind),this._origin&&(e.origin=this._origin),this._user&&(e.user_id=this._user),this._everybody&&(e.all=!0),e}_sinceFilter(e){return{since:e,...this._user?{user_id:this._user}:{},...this._everybody?{all:!0}:{}}}_since(){let e=new Date;return e.setHours(0,0,0,0),this._range==="today"?Math.floor(e.getTime()/1e3):this._range==="week"?Math.floor((e.getTime()-6*hi)/1e3):this._range==="month"?Math.floor((e.getTime()-29*hi)/1e3):null}_load(e=!1){if(!this.hass)return;let t=JSON.stringify(this._query());t===this._key&&!e||(this._key=t,this._entries=null,this._open=new Map,this._page(t,null))}async _page(e,t){this._loading=!0;try{let s=await this.hass.callWS({type:"cloudless_mixtape/changes",limit:ia,...this._query(),...t?{before_id:t}:{}});if(e!==this._key)return;this._entries=t?[...this._entries??[],...s]:s;let i=new Map(this._people);for(let n of s)n.user_id&&n.user_name&&i.set(n.user_id,n.user_name);i.size!==this._people.size&&(this._people=i),this._more=s.length>=ia}catch(s){e===this._key&&(this._entries=this._entries??[]),this._fail(s)}finally{e===this._key&&(this._loading=!1)}}async _toggle(e){let t=new Map(this._open);if(t.has(e.id)){t.delete(e.id),this._open=t;return}t.set(e.id,null),this._open=t;try{let s=await this.hass.callWS({type:"cloudless_mixtape/changes/parts",change_id:e.id,...this._everybody?{all:!0}:{}});this._open=new Map(this._open).set(e.id,s)}catch(s){this._fail(s)}}render(){let e=x(this.hass),t=!!this.hass?.user?.is_admin,s=this._entries,i=this._range!=="all"||!!this._kind||!!this._origin||!!this._user;return r`
      <div class="filters">
        <div class="chips">
          ${io.map(n=>r`<button class="pill ${this._range===n?"on":""}" @click=${()=>this._range=n}>
                <span>${e(`range_${n}`)}</span>
              </button>`)}
        </div>
        <div class="selects">
          <select aria-label=${e("filter_kind")} @change=${n=>this._kind=n.target.value}>
            <option value="" ?selected=${!this._kind}>${e("all_kinds")}</option>
            ${no.map(n=>r`<option value=${n} ?selected=${this._kind===n}>${e(`kind_${n}`)}</option>`)}
          </select>
          <select aria-label=${e("filter_origin")} @change=${n=>this._origin=n.target.value}>
            <option value="" ?selected=${!this._origin}>${e("all_origins")}</option>
            ${ao.map(n=>r`<option value=${n} ?selected=${this._origin===n}>${e(`origin_${n}`)}</option>`)}
          </select>
          ${this._people.size>1||this._user?r`<select aria-label=${e("filter_person")} @change=${n=>this._user=n.target.value}>
                <option value="" ?selected=${!this._user}>${e("all_people")}</option>
                ${[...this._people].map(([n,a])=>r`<option value=${n} ?selected=${this._user===n}>${a}</option>`)}
              </select>`:p}
        </div>
        ${t?r`<div class="row">
              <span>${e("all_profiles")}</span>
              <button
                class="switch ${this._everybody?"on":""}"
                role="switch"
                aria-checked=${this._everybody?"true":"false"}
                aria-label=${e("all_profiles")}
                @click=${()=>this._everybody=!this._everybody}
              ></button>
            </div>`:p}
        ${i&&s?.length?r`<div class="chips">
              <button class="pill" ?disabled=${this._busy} @click=${()=>this._ask({title:e("undo_shown"),anchor:"shown",filter:this._query()})}>
                ${u("undo")}<span>${e("undo_shown")}</span>
              </button>
            </div>`:p}
        <div class="moment">
          <input
            type="datetime-local"
            aria-label=${e("undo_moment_pick")}
            .value=${this._moment}
            @change=${n=>this._moment=n.target.value}
          />
          <button class="pill quiet" ?disabled=${this._busy||!this._moment} @click=${this._askMoment}>
            ${u("clock")}<span>${e("undo_moment")}</span>
          </button>
        </div>
        ${this._question(e,"shown")}
      </div>
      ${s?s.length?r`<div class="list">
              ${this._days(e,s)}
              ${this._more?r`<button class="pill more" ?disabled=${this._loading} @click=${()=>this._page(this._key,s[s.length-1].id)}>
                    <span>${e(this._loading?"loading":"load_more")}</span>
                  </button>`:p}
            </div>`:r`<p class="sub mx-fade-in">${e("history_empty")}</p>`:r`<p class="sub">${e("loading")}</p>`}
    `}_question(e,t){let s=this._pending?.anchor===t;return s&&(this._lastAnchor=t),r`<cloudless-mixtape-fold
      data-anchor=${String(t)}
      .open=${s}
      .content=${()=>this._lastAnchor===t?this._renderPending(e):p}
    ></cloudless-mixtape-fold>`}_days(e,t){let s=new Map;for(let i of t){let n=this._dayLabel(e,i.at);s.set(n,[...s.get(n)??[],i])}return[...s].map(([i,n])=>r`<h4>${i}</h4>
          ${D(n,a=>a.id,a=>this._renderEntry(e,a))}`)}_dayLabel(e,t){let s=new Date(t*1e3);s.setHours(0,0,0,0);let i=new Date;i.setHours(0,0,0,0);let n=Math.round((i.getTime()-s.getTime())/hi);return n===0?e("today"):n===1?e("yesterday"):s.toLocaleDateString(this.hass?.language,{weekday:"short",day:"numeric",month:"long"})}_renderEntry(e,t){let s=this._open.get(t.id),i=!!t.undone_by,n=!i&&t.kind!=="link"&&t.kind!=="purge"&&!(t.kind==="profile"&&(t.old===null||t.new===null)),a=new Date(t.at*1e3).toLocaleTimeString(this.hass?.language,{hour:"2-digit",minute:"2-digit"}),l=t.user_name||e(`origin_${t.origin}`),c=this._everybody&&t.profile_name?` \xB7 ${t.profile_name}`:"";return r`<div class="entry mx-row-in ${i?"undone":""}">
        ${u(ro[t.kind]??"music")}
        <span class="text">
          <span class="what">${this._what(e,t)}</span>
          <span class="how">${this._how(e,t)}</span>
          <span class="by">${a} · ${l}${t.user_name&&t.origin!=="card"?` (${e(`origin_${t.origin}`)})`:""}${c}${i?` \xB7 ${e("undone_mark")}`:""}</span>
        </span>
        <span class="actions">
          ${t.parts?r`<button
                class="icon-btn fold ${s===void 0?"":"open"}"
                aria-expanded=${s===void 0?"false":"true"}
                aria-label=${e("show_parts",{n:t.parts})}
                title=${e("show_parts",{n:t.parts})}
                @click=${()=>this._toggle(t)}
              >
                ${u("chevron")}
              </button>`:p}
          ${n?r`<button class="icon-btn" aria-label=${e("undo_change")} title=${e("undo_change")} @click=${()=>this._ask({title:this._what(e,t),anchor:t.id,ids:[t.id],at:t.at})}>
                ${u("undo")}
              </button>`:p}
        </span>
      </div>
      ${this._question(e,t.id)}
      ${s!==void 0?r`<div class="parts">
            ${s===null?r`<p class="sub">${e("loading")}</p>`:s.map(_=>r`<div class="entry ${_.undone_by?"undone":""}">
                    <span class="text"><span class="what">${this._what(e,_)}</span><span class="how">${this._how(e,_)}</span></span>
                  </div>`)}
          </div>`:p}`}_what(e,t){return t.kind==="undo"?e("undo_entry",{n:t.label||"0"}):t.kind==="setting"?e("kind_setting"):t.kind==="link"&&t.subject==="songs"?e("same_recordings",{n:t.new?.merged??0}):t.kind==="purge"?e("purge_entry",{n:t.new?.songs??t.new?.deleted??t.parts??0}):t.kind==="library"&&t.subject.startsWith("profile:")?t.new?.copied_from!==void 0?e("library_copied",{name:t.label}):e("kind_library"):t.label||e(`kind_${t.kind}`)}_how(e,t){let s=t.old??{},i=t.new??{};switch(t.kind){case"rating":return`${this._rating(e,t.old)} \u2192 ${this._rating(e,t.new)}`;case"library":{let n=i.songs??s.songs,a=i.in_library===!0;return n?e(a?"songs_in":"songs_out",{n}):e(a?"library_in":"library_out")}case"preset":return e(t.old===null?"preset_created":t.new===null?"preset_deleted":"preset_changed");case"setting":return Object.keys(i).map(n=>`${this._setting(e,n,s[n])} \u2192 ${this._setting(e,n,i[n])}`).join(", ");case"playlist":return e("playlist_added",{n:(i.uris??[]).length});case"link":return t.subject==="songs"?e("same_recordings_detail"):e("linked_with",{title:s.label??""});case"profile":return t.subject.startsWith("user:")?e("user_assigned"):t.old===null?e("profile_created"):t.new===null?e("profile_deleted"):`${s.name??""} \u2192 ${i.name??""}`;case"tag":return this._tagChange(e,t);case"purge":return e("not_undoable");case"undo":return"";default:return""}}_tagChange(e,t){let s=t.old??{},i=t.new??{};if(t.subject.startsWith("tag:")){if(t.old===null)return e("tag_entry_created");if(t.new===null)return e("tag_entry_deleted");let a=[];return s.name!==i.name&&a.push(`${s.name??""} \u2192 ${i.name??""}`),s.color!==i.color&&i.color&&a.push(e(`color_${i.color}`)),s.shared!==i.shared&&i.shared!==void 0&&a.push(i.shared?e("tag_shared"):`${e("tag_shared")}: ${e("off")}`),a.join(", ")}if(Array.isArray(s.tags)||Array.isArray(i.tags)){let a=(s.tags??[]).map(String),l=(i.tags??[]).map(String),c=l.filter(m=>!a.includes(m)).map(m=>`+${m}`),_=a.filter(m=>!l.includes(m)).map(m=>`\u2212${m}`);return[...c,..._].join(" ")||"\u2013"}let n=i.songs??s.songs??t.parts;return n?e("tag_entry_songs",{n}):""}_rating(e,t){if(!t)return e("unrated");let s=[];return t.rating!==null&&t.rating!==void 0&&s.push(`\u2605 ${(t.rating/20).toLocaleString(this.hass?.language)}`),t.favorite&&s.push("\u2665"),s.join(" ")||e("unrated")}_setting(e,t,s){return t==="rating_mode"?e(s==="stars"?"mode_stars":"mode_heart"):t==="favorite_threshold"?e(s===100?"threshold_100":s===60?"threshold_60":"threshold_80"):t==="half_stars"?`${e("half_stars")}: ${e(s?"on":"off")}`:String(s)}_renderPending(e){let t=this._pending??this._shown;if(!t)return p;let s=t.preview;if(!s)return r`<div class="confirm"><span>${e("loading")}</span></div>`;let i=s.conflicts,n=s.impossible.length,a=i.filter(c=>this._forced.has(c.id)).length,l=!!t.filter?.all||!!t.ids&&this._everybody;return r`<div class="confirm" role="alertdialog">
      <strong>${t.title}</strong>
      <span>${s.steps?e("undo_will",{n:s.steps}):e("undo_nothing")}</span>
      ${l?r`<span class="sub warn">${e("undo_all_profiles")}</span>`:p}
      ${i.length?r`<span class="sub">${e("undo_conflicts_pick",{n:i.length})}</span>
            <div class="conflicts">
              ${i.map(c=>r`<label class="conflict">
                  <input
                    type="checkbox"
                    .checked=${this._forced.has(c.id)}
                    @change=${_=>this._force(c.id,_.target.checked)}
                  />
                  <span>${c.label||e("undo_conflict_unnamed")}</span>
                </label>`)}
            </div>`:p}
      ${n?r`<span class="sub">${e("undo_impossible",{n})}</span>`:p}
      ${s.outside?r`<span class="sub">${e("undo_outside")}</span>`:p}
      <div class="chips">
        ${s.steps||a?r`<button class="pill primary" ?disabled=${this._busy} @click=${()=>this._undo(!1)}>
              ${u("undo")}<span>${e(i.length&&a<i.length?"undo_without_changed":"undo_change")}</span>
            </button>`:p}
        ${i.length&&a<i.length?r`<button class="pill danger" ?disabled=${this._busy} @click=${()=>this._undo(!0)}><span>${e("undo_anyway")}</span></button>`:p}
        ${t.ids&&t.at?r`<button
              class="pill quiet"
              ?disabled=${this._busy}
              @click=${()=>this._ask({title:e("undo_from_here_title",{time:this._when(t.at)}),anchor:t.anchor,filter:this._sinceFilter(t.at)},!0)}
            >
              ${u("clock")}<span>${e("undo_from_here")}</span>
            </button>`:p}
        <button class="pill quiet" @click=${()=>this._pending=null}>${e("cancel")}</button>
      </div>
    </div>`}_force(e,t){let s=new Set(this._forced);t?s.add(e):s.delete(e),this._forced=s}_when(e){return new Date(e*1e3).toLocaleString(this.hass?.language,{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}async _ask(e,t=!1){if(this._pending?.anchor===e.anchor&&!t){this._pending=null;return}this._forced=new Set,this._pending={...e,preview:null},this._shown=this._pending,this.updateComplete.then(()=>this.renderRoot.querySelector(`[data-anchor="${e.anchor}"]`)?.scrollIntoView({block:"nearest",behavior:"smooth"}));try{let s=await this.hass.callWS(this._undoMessage(e,!1,!0));this._pending?.anchor===e.anchor&&(this._pending={...e,preview:s},this._shown=this._pending,await this.updateComplete,this.renderRoot.querySelector(`[data-anchor="${e.anchor}"]`)?.scrollIntoView({block:"nearest",behavior:"smooth"}))}catch(s){this._pending=null,this._fail(s)}}_undoMessage(e,t,s){return{type:"cloudless_mixtape/changes/undo",...e.ids?{ids:e.ids}:e.filter??{},...this._everybody&&e.ids?{all:!0}:{},force:t,...!t&&!s&&this._forced.size?{force_ids:[...this._forced]}:{},preview:s}}async _undo(e){let t=this._pending;if(!t||!this.hass)return;let s=x(this.hass);this._busy=!0;try{let i=await this.hass.callWS(this._undoMessage(t,e,!1));this._pending=null,this._toast(i.failed.length?s("undone_failed",{n:i.steps,failed:i.failed.length}):s("undone_done",{n:i.steps})),this._load(!0)}catch(i){this._fail(i)}finally{this._busy=!1}}_fail(e){this._toast(x(this.hass)("failed",{detail:e?.message??String(e)}))}_toast(e){this.dispatchEvent(new CustomEvent("mx-toast",{detail:{text:e},bubbles:!0,composed:!0}))}};h([w({attribute:!1})],ee.prototype,"hass",2),h([w({attribute:!1})],ee.prototype,"snapshot",2),h([g()],ee.prototype,"_range",2),h([g()],ee.prototype,"_kind",2),h([g()],ee.prototype,"_origin",2),h([g()],ee.prototype,"_everybody",2),h([g()],ee.prototype,"_user",2),h([g()],ee.prototype,"_people",2),h([g()],ee.prototype,"_forced",2),h([g()],ee.prototype,"_moment",2),h([g()],ee.prototype,"_entries",2),h([g()],ee.prototype,"_more",2),h([g()],ee.prototype,"_loading",2),h([g()],ee.prototype,"_open",2),h([g()],ee.prototype,"_pending",2),h([g()],ee.prototype,"_busy",2);customElements.get("cloudless-mixtape-history")||customElements.define("cloudless-mixtape-history",ee);var Es=d=>d.effective_direction!=="read",be=class extends T{constructor(){super(...arguments);this.state=null;this.warnings=!1;this._own=null;this._asking=!1;this._busy=!1;this._left=null;this._showLeft=!1;this._loading=!1;this._toggleLeft=async()=>{if(this._showLeft){this._showLeft=!1;return}if(this.hass)try{this._left=await this.hass.callWS({type:"cloudless_mixtape/library_mode/left"}),this._showLeft=!0}catch(e){this._toast(x(this.hass)("failed",{detail:e?.message??String(e)}))}};this._align=async()=>{if(!this.hass||this._busy)return;let e=x(this.hass);this._busy=!0;try{let t=await this.hass.callWS({type:"cloudless_mixtape/library_mode/align"});this._asking=!1,this._toast(t.queued?e("al_started",{n:t.queued.toLocaleString(this.hass.language)}):e("al_started_catalog")),this.dispatchEvent(new CustomEvent("mx-aligned",{bubbles:!0,composed:!0})),this.state||await this.reload()}catch(t){this._toast(e("failed",{detail:t?.message??String(t)}))}finally{this._busy=!1}}}static{this.styles=[z,E`
      :host {
        display: grid;
        gap: 8px;
        color: var(--mx-text);
      }
      :host([hidden]) {
        display: none;
      }
      p {
        margin: 0;
        font-size: 12.5px;
      }
      .sub {
        color: var(--mx-text-2, var(--secondary-text-color));
      }
      .warn {
        display: flex;
        align-items: flex-start;
        gap: 8px;
      }
      .warn .ic {
        flex: none;
        width: 18px;
        height: 18px;
        color: #ffcc80;
      }
      ul {
        margin: 0;
        padding-left: 18px;
        font-size: 12.5px;
        max-height: 320px;
        overflow: auto;
      }
      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
    `]}async reload(){if(!(!this.hass||this._loading)){this._loading=!0;try{this._own=await this.hass.callWS({type:"cloudless_mixtape/library_mode"})}catch{}finally{this._loading=!1}}}updated(){this.hass&&!this.state&&!this._own&&this.reload()}get _state(){return this.state??this._own}willUpdate(){let e=this._state;this.hidden=!e||e.mode!=="mixtape"||!this._extra(e)&&!this._removing(e)&&!this._leftCount(e)&&!(this.warnings&&e.accounts.some(Es))}_extra(e){return e.accounts.filter(Es).reduce((t,s)=>t+(s.extra??0),0)}_removing(e){return e.accounts.reduce((t,s)=>t+(s.removing??0),0)}_leftCount(e){return e.accounts.reduce((t,s)=>t+(s.left??0),0)}_warned(e){return e.accounts.filter(t=>t.imports&&(t.imports.album_tracks||t.imports.playlist_tracks.length))}render(){let e=this._state;if(!e||this.hidden)return p;let t=x(this.hass),s=c=>c.toLocaleString(this.hass?.language),i=this._extra(e),n=this._removing(e),l=e.accounts.filter(c=>Es(c)&&(c.extra??0)>0).map(c=>c.name||ie(t,c.provider)).join(", ");return r`
      ${this.warnings?this._warned(e).map(c=>this._renderWarning(t,c)):p}
      ${i>0||this.warnings&&e.accounts.some(Es)?r`<p>${i===0?t("al_none"):i===1?t("al_extra_one",{where:l}):t("al_extra",{n:s(i),where:l})}</p>
            <p class="sub">${t("al_hint")}</p>
            ${this._asking?r`<p class="warn">${u("alert")}<span>${i?t("al_confirm",{n:s(i)}):t("al_confirm_catalog")}</span></p>
                  <div class="chips">
                    <button class="pill danger" ?disabled=${this._busy} @click=${this._align}>${u("trash")}<span>${t("al_remove")}</span></button>
                    <button class="pill quiet" @click=${()=>this._asking=!1}>${t("cancel")}</button>
                  </div>`:r`<div class="chips">
                  <button class="pill" @click=${()=>this._asking=!0}>${u("trash")}<span>${t("al_remove")}</span></button>
                </div>`}`:p}
      ${n>0?r`<p class="sub">${t("al_removing",{n:s(n)})}</p>`:p}
      ${this._renderLeft(t,e)}
    `}_renderLeft(e,t){let s=this._leftCount(t);if(!s)return p;let i=a=>a.toLocaleString(this.hass?.language),n=t.accounts.filter(a=>(a.left??0)>0).map(a=>a.name||ie(e,a.provider)).join(", ");return r`<p>${s===1?e("al_left_one",{where:n}):e("al_left",{n:i(s),where:n})}</p>
      <p class="sub">${e("al_left_hint",{where:n})}</p>
      <div class="chips">
        <button class="pill quiet" @click=${this._toggleLeft}>${e(this._showLeft?"al_left_hide":"al_left_show")}</button>
      </div>
      ${this._showLeft&&this._left?r`<ul>
            ${this._left.map(a=>r`<li>${a.title} – ${a.artists.join(", ")}${a.album?r` <span class="sub">(${a.album})</span>`:p}</li>`)}
          </ul>`:p}`}_renderWarning(e,t){let s=t.name||ie(e,t.provider),i=t.imports;return r`${i.album_tracks?r`<p class="warn">${u("alert")}<span>${e("al_warn_albums",{name:s})}</span></p>`:p}
    ${i.playlist_tracks.length?r`<p class="warn">${u("alert")}<span>${e("al_warn_playlists",{name:s,playlists:i.playlist_tracks.join(", ")})}</span></p>`:p}`}_toast(e){this.dispatchEvent(new CustomEvent("mx-toast",{detail:{text:e},bubbles:!0,composed:!0}))}};h([w({attribute:!1})],be.prototype,"hass",2),h([w({attribute:!1})],be.prototype,"state",2),h([w({type:Boolean})],be.prototype,"warnings",2),h([g()],be.prototype,"_own",2),h([g()],be.prototype,"_asking",2),h([g()],be.prototype,"_busy",2),h([g()],be.prototype,"_left",2),h([g()],be.prototype,"_showLeft",2);customElements.get("cloudless-mixtape-align")||customElements.define("cloudless-mixtape-align",be);var na="/api/cloudless_mixtape/import",oo=["single_plays","tag_details","playlists","presets","profiles","settings","history"],lo={library:!0,known:!1,ratings:!0,tags:!0,plays:"sum",presets:!0,followed:!0,rules:!0,settings:!1},aa={conflicts:"newer",plays:!0,tags:!0,blocked:!0},po=["title","artist","album","version","duration","isrc","spotify","apple_music","url","added","rating","loved","plays","skips","last_played","played_at","ms_played","playlist","tags","musicbrainz"],ui=E`
  :host {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
    color: var(--mx-text);
  }
  p {
    margin: 0;
  }
  h4 {
    margin: 4px 0 0;
    font-size: 12px;
    font-weight: 650;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--mx-sub);
  }
  .box {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 10px;
    padding: 12px;
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid var(--mx-line);
  }
  .box-head {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 14.5px;
    font-weight: 650;
  }
  .box-head > span {
    flex: 1;
    min-width: 0;
  }
  .box-head .ic {
    width: 22px;
    height: 22px;
    color: var(--mx-accent);
  }
  .field > .head {
    font-size: 14px;
  }
  .segmented.wide {
    display: flex;
    width: 100%;
  }
  .segmented.wide button {
    flex: 1 1 0;
    min-width: 0;
    padding: 0 8px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .lines {
    display: grid;
    gap: 3px;
    font-size: 13.5px;
  }
  .lines .sub {
    font-size: 12.5px;
  }
  .path {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 11.5px;
    color: var(--mx-sub);
    overflow-wrap: anywhere;
  }
  .warn {
    display: flex;
    align-items: flex-start;
    gap: 8px;
  }
  .warn .ic {
    width: 18px;
    height: 18px;
    color: #ffcc80;
  }
  .error {
    color: var(--mx-danger, #ff8a80);
    font-size: 13px;
  }
  .spin {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 13.5px;
  }
  .bar {
    flex: 1;
    height: 6px;
    border-radius: 3px;
    background: rgba(255, 255, 255, 0.12);
    overflow: hidden;
  }
  .bar > span {
    display: block;
    height: 100%;
    background: var(--mx-accent);
    transition: width 0.2s;
  }
  .dots::after {
    content: "";
    display: inline-block;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    border: 2px solid var(--mx-sub);
    border-top-color: transparent;
    animation: mx-turn 0.8s linear infinite;
  }
  @keyframes mx-turn {
    to {
      transform: rotate(360deg);
    }
  }
  .row select {
    max-width: 58%;
  }
  .row input[type="text"] {
    max-width: 62%;
  }
`;function co(d,o){return d<1024*1024?`${Math.max(1,Math.round(d/1024)).toLocaleString(o)} KB`:`${(d/1024/1024).toLocaleString(o,{maximumFractionDigits:1})} MB`}function ra(d,o,e=!0){return new Date(d*1e3).toLocaleString(o,e?{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}:{day:"numeric",month:"long",year:"numeric"})}function Ae(d,o){return d("failed",{detail:o?.message??String(o)})}function _e(d,o){d.dispatchEvent(new CustomEvent("mx-toast",{detail:o,bubbles:!0,composed:!0}))}function de(d,o,e,t=!1){return r`<div class="row">
    <span>${d}</span>
    <button
      class="switch ${o?"on":""}"
      role="switch"
      aria-checked=${o?"true":"false"}
      aria-label=${d}
      ?disabled=${t}
      @click=${()=>e(!o)}
    ></button>
  </div>`}var ye=class extends T{constructor(){super(...arguments);this._format="oml";this._playlists="jspf";this._contents={...lo};this._everyone=!1;this._packed=!1;this._busy=!1;this._result=null;this._export=async()=>{if(!this.hass||this._busy)return;let e=x(this.hass),t=this._format==="playlists"?this._playlists:this._format,s={type:"cloudless_mixtape/export",format:t,contents:this._contents};this.hass.user?.is_admin&&this._everyone&&(s.everyone=!0),t==="oml"&&this._packed&&(s.packed=!0),this._busy=!0,this._result=null;try{this._result=await this.hass.callWS(s)}catch(i){_e(this,{text:Ae(e,i)})}finally{this._busy=!1}}}static{this.styles=[z,I,ui]}render(){let e=x(this.hass),t=!!this.hass?.user?.is_admin,s=this._format,i=this._contents,n=c=>this._change(()=>this._contents={...this._contents,...c}),a=[["oml","exp_f_oml"],["csv","exp_f_csv"],["csv_plays","exp_f_csv_plays"],["playlists","exp_f_playlists"]],l=(this._result?.omitted.length?this._result.omitted:oo).map(c=>e(`exp_omit_${c}`)).join(", ");return r`
      <div class="field">
        <div class="head"><span>${e("exp_format")}</span></div>
        <div class="chips" role="radiogroup" aria-label=${e("exp_format")}>
          ${a.map(([c,_])=>r`<button class="pill ${s===c?"on":""}" role="radio" aria-checked=${s===c?"true":"false"} @click=${()=>this._change(()=>this._format=c)}>
                ${e(_)}
              </button>`)}
        </div>
      </div>
      <p class="sub">${e(`exp_hint_${s}`)}</p>
      ${s==="csv"?r`<p class="sub">${e("exp_lacks",{list:l})}</p>`:p}
      ${s==="playlists"?r`<div class="row">
            <span>${e("exp_playlist_format")}</span>
            <div class="segmented">
              ${["jspf","m3u8","xspf"].map(c=>r`<button class=${this._playlists===c?"on":""} @click=${()=>this._change(()=>this._playlists=c)}>${c.toUpperCase()}</button>`)}
            </div>
          </div>`:p}
      ${s!=="csv_plays"?r`<div class="field">
            <div class="head"><span>${e("exp_scope")}</span></div>
            <div class="segmented wide" role="radiogroup" aria-label=${e("exp_scope")}>
              ${[!1,!0].map(c=>r`<button role="radio" aria-checked=${i.known===c?"true":"false"} class=${i.known===c?"on":""} @click=${()=>n({known:c})}>
                    ${e(c?"exp_scope_known":"exp_scope_library")}
                  </button>`)}
            </div>
          </div>`:p}
      ${s==="oml"?r`${de(e("exp_ratings"),i.ratings,c=>n({ratings:c}))} ${de(e("exp_tags"),i.tags,c=>n({tags:c}))}
            <div class="row">
              <span>${e("exp_plays")}</span>
              <div class="segmented">
                ${["none","sum","all"].map(c=>r`<button class=${i.plays===c?"on":""} @click=${()=>n({plays:c})}>${e(`exp_plays_${c}`)}</button>`)}
              </div>
            </div>
            ${de(e("exp_presets"),i.presets,c=>n({presets:c}))}
            ${de(e("exp_followed"),i.followed,c=>n({followed:c}))} ${de(e("exp_rules"),i.rules,c=>n({rules:c}))}
            ${de(e("exp_settings"),i.settings,c=>n({settings:c}))}
            ${de(e("exp_packed"),this._packed,c=>this._change(()=>this._packed=c))}`:p}
      ${t?de(e("exp_everyone"),this._everyone,c=>this._change(()=>this._everyone=c)):p}
      <div class="chips">
        <button class="pill primary" ?disabled=${this._busy} @click=${this._export}>
          ${u("save")}<span>${this._busy?e("exp_working"):e("exp_go")}</span>
        </button>
      </div>
      ${this._result?this._renderResult(e,this._result):p}
    `}_renderResult(e,t){let s=this.hass?.language,i=[t.songs?e("exp_songs",{n:t.songs.toLocaleString(s)}):"",t.plays?e("exp_plays_n",{n:t.plays.toLocaleString(s)}):""].filter(Boolean).join(" \xB7 ");return r`<div class="box mx-fade-in">
      <div class="box-head">${u("check")}<span>${e("exp_done",{size:co(t.size,s)})}</span></div>
      <div class="lines">
        ${i?r`<span>${i}</span>`:p}
        <span class="path">${e("exp_on_ha",{path:t.path})}</span>
      </div>
      <div class="chips">
        <button class="pill primary" @click=${()=>void ho(this,this.hass,t.url,t.name)}>
          ${u("download")}<span>${e("exp_download")}</span>
        </button>
      </div>
    </div>`}_change(e){e(),this._result=null}};h([w({attribute:!1})],ye.prototype,"hass",2),h([g()],ye.prototype,"_format",2),h([g()],ye.prototype,"_playlists",2),h([g()],ye.prototype,"_contents",2),h([g()],ye.prototype,"_everyone",2),h([g()],ye.prototype,"_packed",2),h([g()],ye.prototype,"_busy",2),h([g()],ye.prototype,"_result",2);async function ho(d,o,e,t){let s=i=>{let n=document.createElement("a");n.href=i,n.download=t,n.rel="noopener",n.style.display="none",document.body.append(n),n.click(),n.remove()};try{let i=await o.callWS({type:"auth/sign_path",path:e,expires:300});s(o.hassUrl(i.path));return}catch{}try{if(!o.fetchWithAuth)throw new Error("no fetch");let i=await o.fetchWithAuth(e);if(!i.ok)throw new Error(String(i.status));let n=URL.createObjectURL(await i.blob());s(n),window.setTimeout(()=>URL.revokeObjectURL(n),6e4)}catch(i){_e(d,{text:Ae(x(o),i)})}}var qe=class extends T{constructor(){super(...arguments);this._state=null;this._folder=null;this._keep=null;this._folderError=!1;this._busy=!1;this._loaded=!1;this._saveKeep=async()=>{let e=this._state;if(this._keep===null||!e)return;let t=Math.round(Number(this._keep));if(!Number.isFinite(t)||t<1||t>365||t===e.keep){this._keep=null;return}await this._set({keep:t})&&(this._keep=null)};this._saveFolder=async()=>{let e=this._state;this._folder===null||!e||await this._set({folder:this._folder.trim()})&&(this._folder=null)};this._run=async()=>{if(!this.hass)return;let e=x(this.hass);this._busy=!0;try{let t=await this.hass.callWS({type:"cloudless_mixtape/export/auto/run"});_e(this,{text:e("auto_ran",{name:t.name})}),this._show(await this.hass.callWS({type:"cloudless_mixtape/export/auto"}))}catch(t){t?.code==="folder_not_allowed"&&(this._folderError=!0),_e(this,{text:Ae(e,t)})}finally{this._busy=!1}}}static{this.styles=[z,I,ui]}updated(){this.hass&&!this._loaded&&(this._loaded=!0,this._load())}render(){let e=x(this.hass),t=this._state;if(!t)return r`<p class="sub">${e("loading")}</p>`;let s=this.hass?.language,i=this._folder??t.folder,n=this._keep??String(t.keep),a=t.files.length;return r`
      <p class="sub">${e("auto_hint")}</p>
      ${de(e("auto_enabled"),t.enabled,l=>void this._set({enabled:l}),this._busy)}
      <div class="row">
        <span>${e("auto_keep")}</span>
        <input
          type="number"
          min="1"
          max="365"
          inputmode="numeric"
          aria-label=${e("auto_keep")}
          .value=${n}
          @input=${l=>this._keep=l.target.value}
          @change=${this._saveKeep}
          @keydown=${l=>l.key==="Enter"&&this._saveKeep()}
        />
      </div>
      ${de(e("auto_monthly"),t.monthly,l=>void this._set({monthly:l}),this._busy)}
      <p class="sub">${e("auto_monthly_hint")}</p>
      ${de(e("exp_everyone"),t.everyone,l=>void this._set({everyone:l}),this._busy)}
      <p class="sub">${e("auto_everyone_hint")}</p>
      <div class="field">
        <div class="head"><span>${e("auto_folder")}</span></div>
        <div class="row">
          <input
            type="text"
            style="max-width:none"
            spellcheck="false"
            autocomplete="off"
            aria-label=${e("auto_folder")}
            placeholder=${t.default_folder}
            .value=${i}
            @input=${l=>{this._folder=l.target.value,this._folderError=!1}}
            @keydown=${l=>l.key==="Enter"&&this._saveFolder()}
          />
          <button class="pill" ?disabled=${this._busy||i.trim()===t.folder} @click=${this._saveFolder}>${e("save")}</button>
        </div>
        ${this._folderError?r`<p class="error" role="alert">${e("auto_folder_not_allowed")}</p>`:r`<p class="sub">${e("auto_folder_hint")}</p>`}
      </div>
      <div class="row">
        <span>${e("auto_last")}</span>
        <span class="sub">${t.last?ra(t.last.at,s):e("auto_never")}</span>
      </div>
      ${t.last||a?r`<div class="lines">
            ${t.last?r`<span class="path">${t.last.folder.replace(/\/$/,"")}/${t.last.name}</span>`:p}
            ${a?r`<span class="sub">${a===1?e("auto_file_one"):e("auto_files",{n:a.toLocaleString(s)})}</span>`:p}
          </div>`:p}
      <div class="chips">
        <button class="pill" ?disabled=${this._busy} @click=${this._run}>${u("save")}<span>${e("auto_run")}</span></button>
      </div>
    `}async _load(){try{this._show(await this.hass.callWS({type:"cloudless_mixtape/export/auto"}))}catch(e){_e(this,{text:Ae(x(this.hass),e)})}}_show(e){this._state=e,this.dispatchEvent(new CustomEvent("mx-auto-export",{detail:e,bubbles:!0,composed:!0}))}async _set(e){if(!this.hass)return!1;let t=x(this.hass);this._busy=!0;try{return this._show(await this.hass.callWS({type:"cloudless_mixtape/export/auto/set",...e})),_e(this,{text:t("auto_saved")}),!0}catch(s){return s?.code==="folder_not_allowed"||s?.message==="folder_not_allowed"?this._folderError=!0:_e(this,{text:Ae(t,s)}),!1}finally{this._busy=!1}}};h([w({attribute:!1})],qe.prototype,"hass",2),h([g()],qe.prototype,"_state",2),h([g()],qe.prototype,"_folder",2),h([g()],qe.prototype,"_keep",2),h([g()],qe.prototype,"_folderError",2),h([g()],qe.prototype,"_busy",2);var uo=[{key:"apple_file",icon:"music",accept:".xml",many:!1,history:!1},{key:"csv",icon:"queue",accept:".csv,.tsv,.txt,text/csv,text/plain",many:!0,history:!1},{key:"spotify",icon:"headphones",accept:".zip,.json,application/zip,application/json",many:!0,history:!0},{key:"listens",icon:"chart",accept:"",many:!0,history:!0},{key:"oml",icon:"save",accept:"",many:!1,history:!1}],_o=[{title:"imp_src_apple_app",desc:"imp_src_apple_app_desc"},{title:"imp_src_apple_online",desc:"imp_src_later_desc"},{title:"imp_src_spotify_online",desc:"imp_src_later_desc"},{title:"imp_src_sync",desc:"imp_src_sync_desc"}],re=class extends T{constructor(){super(...arguments);this._source=null;this._step="rules";this._rules={...aa};this._progress=null;this._preview=null;this._mapping={};this._profile=null;this._error=null;this._jobs=null;this._undoing=null;this._busy=!1;this._files=[];this._upload=null;this._loaded=!1;this._cancel=async()=>{let e=this._preview?.job_id;if(this._source=null,this._preview=null,this._files=[],this._upload=null,this._error=null,e){try{await this.hass?.callWS({type:"cloudless_mixtape/import/discard",job_id:e})}catch{}this._loadJobs()}};this._chosen=e=>{let t=e.target,s=Array.from(t.files??[]);t.value="",s.length&&(this._files=s,this._mapping={},this._profile=null,this._send())};this._apply=async()=>{let e=this._preview?.job_id;if(!this.hass||!e)return;let t=x(this.hass);this._step="applying",this._busy=!0;try{let i=(await this.hass.callWS({type:"cloudless_mixtape/import/apply",job_id:e})).questions??0;this._source=null,this._preview=null,this._files=[],_e(this,{text:i===0?t("imp_done"):i===1?t("imp_done_question_one"):t("imp_done_questions",{n:i.toLocaleString(this.hass.language)}),undo:()=>void this._undo(e),actions:i?[{label:t("imp_show_questions"),run:()=>this._showQuestions(e),primary:!0}]:void 0}),this._loadJobs(),this.renderRoot.querySelector("cloudless-mixtape-align")?.reload()}catch(s){this._step="preview",this._error=Ae(t,s)}finally{this._busy=!1}};this._discard=async()=>{let e=this._preview?.job_id;await this._cancel(),e&&_e(this,{text:x(this.hass)("imp_discarded")})}}static{this.styles=[z,I,ui,E`
      .src {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        width: 100%;
        padding: 10px 12px;
        border-radius: 12px;
        text-align: left;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid transparent;
      }
      .src:not(:disabled):hover,
      .src:not(:disabled):focus-visible {
        background: rgba(255, 255, 255, 0.08);
        border-color: var(--mx-line);
      }
      .src > .ic {
        width: 22px;
        height: 22px;
        margin-top: 1px;
        color: var(--mx-accent);
      }
      .src:disabled > .ic,
      .src > .ic.turn {
        color: var(--mx-sub);
      }
      .src > .ic.turn {
        align-self: center;
        width: 18px;
        height: 18px;
        transform: rotate(-90deg);
        transition: transform 0.2s;
      }
      .src.on {
        background: rgba(255, 255, 255, 0.08);
        border-color: var(--mx-accent);
      }
      .src.on > .ic.turn {
        transform: none;
      }
      .src .text {
        flex: 1;
        min-width: 0;
        display: grid;
        gap: 2px;
      }
      .src .name {
        font-size: 14.5px;
        font-weight: 600;
      }
      .src .desc {
        font-size: 12.5px;
        color: var(--mx-sub);
        line-height: 1.35;
      }
      .src:disabled {
        opacity: 0.55;
      }
      .list {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 6px;
      }
      .table {
        overflow-x: auto;
        border-radius: 10px;
        border: 1px solid var(--mx-line);
      }
      table {
        border-collapse: collapse;
        font-size: 12px;
        min-width: 100%;
      }
      th,
      td {
        padding: 5px 8px;
        text-align: left;
        white-space: nowrap;
        max-width: 180px;
        overflow: hidden;
        text-overflow: ellipsis;
        border-bottom: 1px solid var(--mx-line);
      }
      th {
        color: var(--mx-sub);
        font-weight: 650;
      }
      tr:last-child td {
        border-bottom: 0;
      }
      .map {
        display: grid;
        gap: 2px;
      }
      .map .row > span b {
        color: var(--mx-accent);
      }
      .job {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 6px;
        padding: 10px 12px;
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.04);
      }
      .job-head {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 10px;
      }
      .job-head b {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 14px;
        font-weight: 600;
      }
      .state {
        flex: none;
        font-size: 11.5px;
        font-weight: 650;
        letter-spacing: 0.03em;
        text-transform: uppercase;
        color: var(--mx-sub);
      }
      .state.applied {
        color: var(--mx-accent);
      }
      .job .pill,
      .pill.small {
        min-height: 32px;
        padding: 0 12px;
        font-size: 13px;
      }
      input[type="file"] {
        display: none;
      }
    `]}updated(){this.hass&&!this._loaded&&(this._loaded=!0,this._loadJobs())}render(){let e=x(this.hass),t=this._source,s=!t||this._step==="rules";return r`<cloudless-mixtape-align .hass=${this.hass}></cloudless-mixtape-align>
      ${s?this._renderSources(e,t):this._renderFlow(e,t)} ${this._renderJobs(e)}`}_renderSources(e,t){return r`<div class="list">
      ${uo.map(s=>{let i=s===t;return r`<button class="src ${i?"on":""}" aria-expanded=${i?"true":"false"} @click=${()=>i?void this._cancel():this._pick(s)}>
            ${u(s.icon)}
            <span class="text">
              <span class="name">${e(`imp_src_${s.key}`)}</span>
              <span class="desc">${e(`imp_src_${s.key}_desc`)}</span>
            </span>
            ${u("chevron","turn")}
          </button>
          ${i?this._renderFlow(e,s,!0):p}`})}
      ${_o.map(s=>r`<button class="src" disabled aria-disabled="true">
          ${u("clock")}
          <span class="text">
            <span class="name">${e(s.title)}</span>
            <span class="desc">${e(s.desc)}</span>
          </span>
        </button>`)}
    </div>`}_pick(e){this._source=e,this._step="rules",this._rules={...aa},this._error=null,this._preview=null,this._profile=null,this._files=[],this._upload=null}_renderFlow(e,t,s=!1){let i=this._step,n=i==="uploading"||i==="reading"||i==="applying";return r`<div class="box mx-fade-in">
      ${s?p:r`<div class="box-head">
            ${u(t.icon)}
            <span>${e(`imp_src_${t.key}`)}</span>
            ${n?p:r`<button class="pill quiet small" @click=${this._cancel}>${e("cancel")}</button>`}
          </div>`}
      ${i==="rules"?this._renderRules(e,t):p}
      ${i==="uploading"?r`<div class="spin" role="status">
            ${this._progress===null?r`<span class="dots"></span><span>${e("imp_uploading_plain")}</span>`:r`<span>${e("imp_uploading",{p:this._progress})}</span><span class="bar"><span style="width:${this._progress}%"></span></span>`}
          </div>`:p}
      ${i==="reading"?r`<div class="spin" role="status"><span class="dots"></span><span>${e("imp_reading")}</span></div>`:p}
      ${i==="applying"?r`<div class="spin" role="status"><span class="dots"></span><span>${e("imp_applying")}</span></div>`:p}
      ${i==="mapping"&&this._preview?this._renderMapping(e,this._preview):p}
      ${i==="preview"&&this._preview?this._renderPreview(e,this._preview):p}
      ${this._error?r`<p class="error" role="alert">${this._error}</p>`:p}
    </div>`}_renderRules(e,t){let s=this._rules,i=n=>this._rules={...this._rules,...n};return r`
      ${t.history?r`${de(e("imp_rule_plays"),s.plays,n=>i({plays:n}))}
            <p class="sub">${e("imp_history_only")}</p>`:r`<div class="field">
              <div class="head"><span>${e("imp_conflicts")}</span></div>
              <div class="segmented wide" role="radiogroup" aria-label=${e("imp_conflicts")}>
                ${["newer","ask"].map(n=>r`<button role="radio" aria-checked=${s.conflicts===n?"true":"false"} class=${s.conflicts===n?"on":""} @click=${()=>i({conflicts:n})}>
                      ${e(`imp_conflicts_${n}`)}
                    </button>`)}
              </div>
            </div>
            <p class="sub">${e("imp_conflicts_hint")}</p>
            ${de(e("imp_rule_plays"),s.plays,n=>i({plays:n}))} ${de(e("imp_rule_tags"),s.tags,n=>i({tags:n}))}
            ${de(e("imp_rule_blocked"),s.blocked,n=>i({blocked:n}))}
            ${t.key==="oml"?r`<p class="sub">${e("imp_oml_profiles")}</p>`:p}`}
      <input type="file" accept=${t.accept} ?multiple=${t.many} @change=${this._chosen} />
      <div class="chips">
        <button class="pill primary" @click=${()=>this.renderRoot.querySelector("input[type=file]")?.click()}>
          ${u("upload")}<span>${e(t.many?"imp_pick_many":"imp_pick")}</span>
        </button>
      </div>
    `}_renderMapping(e,t){let s=t.info,i=s.columns??[],n=(s.sample??[]).slice(0,5),a=!!this._mapping.title&&!!this._mapping.artist;return r`
      <h4>${e("imp_map_title")}</h4>
      <p class="sub">${e("imp_map_hint")}</p>
      ${s.rows?r`<p class="sub">${s.files.join(", ")} · ${e("imp_map_rows",{n:s.rows.toLocaleString(this.hass?.language)})}</p>`:p}
      ${n.length?r`<div class="table">
            <table>
              <thead>
                <tr>
                  ${i.map(l=>r`<th>${l}</th>`)}
                </tr>
              </thead>
              <tbody>
                ${n.map(l=>r`<tr>${i.map((c,_)=>r`<td title=${l[_]??""}>${l[_]??""}</td>`)}</tr>`)}
              </tbody>
            </table>
          </div>`:p}
      <div class="map">
        ${po.map(l=>{let c=l==="title"||l==="artist",_=e(`imp_field_${l}`);return r`<div class="row">
            <span>${_}${c?r` <b aria-hidden="true">*</b>`:p}</span>
            <select
              aria-label=${_}
              @change=${m=>{let v=m.target.value,b={...this._mapping};v?b[l]=v:delete b[l],this._mapping=b}}
            >
              <option value="" ?selected=${!this._mapping[l]}>${e("imp_map_none")}</option>
              ${i.map(m=>r`<option value=${m} ?selected=${this._mapping[l]===m}>${m}</option>`)}
            </select>
          </div>`})}
      </div>
      <div class="chips">
        <button class="pill primary" ?disabled=${!a||this._busy} @click=${()=>void this._read()}>${e("imp_map_go")}</button>
      </div>
    `}_renderPreview(e,t){let s=t.stats,i=t.info,n=i.profiles??[],a=this._profile??n[0]?.id??"",l=t.format??i.format,c=mo(e,s,this.settings,this.hass?.language),_=s.unsure+s.missing+s.outside+s.conflicts;return r`
      <div class="lines">
        <span>${e(`imp_format_${l}`)}</span>
        <span class="sub">${i.files.join(", ")}</span>
      </div>
      ${n.length>1?r`<div class="row">
            <span>${e("imp_source_profile")}</span>
            <select ?disabled=${this._busy} @change=${m=>void this._switchProfile(m.target.value)}>
              ${n.map(m=>r`<option value=${m.id} ?selected=${m.id===a}>${m.name||m.id}</option>`)}
            </select>
          </div>`:p}
      <div class="lines">${c.length?c.map(m=>r`<span>${m}</span>`):r`<span>${e("imp_st_nothing")}</span>`}</div>
      ${_?r`<p class="sub">${_===1?e("imp_st_question_one"):e("imp_st_questions",{n:_.toLocaleString(this.hass?.language)})}</p>`:p}
      ${s.missing?r`<p class="sub">${e("imp_st_search")}</p>`:p}
      ${(t.warnings??[]).map(m=>r`<p class="sub warn">${u("alert")}<span>${m==="local_time"?e("imp_warn_local_time"):m}</span></p>`)}
      <div class="chips">
        <button class="pill primary" ?disabled=${this._busy||!c.length} @click=${this._apply}>${u("check")}<span>${e("imp_apply")}</span></button>
        <button class="pill" ?disabled=${this._busy} @click=${this._discard}>${e("imp_discard")}</button>
      </div>
    `}_renderJobs(e){let t=(this._jobs??[]).filter(i=>i.job_id!==this._preview?.job_id);if(!t.length)return p;let s=this.hass?.language;return r`<h4>${e("imp_history")}</h4>
      <div class="list">
        ${t.map(i=>{let n=i.stats,a=[n.sure?e("imp_st_found",{n:n.sure.toLocaleString(s)}):"",n.found_later?e("imp_st_found_later",{n:n.found_later.toLocaleString(s)}):"",n.ratings?e("imp_st_ratings",{n:n.ratings.toLocaleString(s)}):"",n.plays?e("imp_st_plays",{n:n.plays.toLocaleString(s)}):""].filter(Boolean).join(" \xB7 ");return r`<div class="job">
            <div class="job-head">
              <b title=${i.name}>${i.name||e(`imp_format_${i.format}`)}</b>
              <span class="state ${i.state}">${e(`imp_state_${i.state}`)}</span>
            </div>
            <span class="sub">${ra(i.applied_at??i.created_at,s)} · ${e(`imp_format_${i.format}`)}</span>
            ${a?r`<span class="sub">${a}</span>`:p}
            ${i.questions?r`<span class="sub">${i.questions===1?e("imp_job_question_one"):e("imp_job_questions",{n:i.questions.toLocaleString(s)})}</span>`:p}
            ${i.questions||i.state!=="undone"?r`<div class="chips">
                  ${i.questions?r`<button class="pill" @click=${()=>this._showQuestions(i.job_id)}>${e("imp_show_questions")}</button>`:p}
                  ${i.state==="applied"&&this._undoing!==i.job_id?r`<button class="pill quiet" @click=${()=>this._undoing=i.job_id}>${u("undo")}<span>${e("imp_undo")}</span></button>`:p}
                  ${i.state==="preview"?r`<button class="pill quiet" ?disabled=${this._busy} @click=${()=>void this._discardJob(i.job_id)}>${e("imp_discard")}</button>`:p}
                </div>`:p}
            <cloudless-mixtape-fold
              .open=${this._undoing===i.job_id}
              .content=${()=>r`<div class="lines" style="gap:8px;padding-top:4px">
                <p>${e("imp_undo_question")}</p>
                <div class="chips">
                  <button class="pill danger" ?disabled=${this._busy} @click=${()=>void this._undo(i.job_id)}>${u("undo")}<span>${e("imp_undo")}</span></button>
                  <button class="pill quiet" @click=${()=>this._undoing=null}>${e("cancel")}</button>
                </div>
              </div>`}
            ></cloudless-mixtape-fold>
          </div>`})}
      </div>`}async _send(e){let t=x(this.hass);this._error=null,this._step="uploading",this._progress=null;try{this._upload=await this._post(this._files)}catch(s){this._step="rules",this._error=s?.status===413?t("imp_too_large"):s?.status===400?t("imp_no_file"):Ae(t,s);return}await this._read(e)}async _post(e){let t=this.hass,s=new FormData;for(let l of e)s.append("file",l,l.name);let i=(l,c)=>Object.assign(new Error(c||String(l)),{status:l}),n=t.auth;if(n?.data?.access_token)return n.expired&&n.refreshAccessToken&&await n.refreshAccessToken(),new Promise((l,c)=>{let _=new XMLHttpRequest;_.open("POST",t.hassUrl(na)),_.setRequestHeader("Authorization",`Bearer ${n.data.access_token}`),_.upload.onprogress=m=>{m.lengthComputable&&(this._progress=Math.min(100,Math.round(m.loaded/m.total*100)))},_.onload=()=>{if(_.status>=200&&_.status<300)try{l(JSON.parse(_.responseText).upload)}catch(m){c(m)}else c(i(_.status,_.statusText))},_.onerror=()=>c(i(0,"network")),_.send(s)});if(!t.fetchWithAuth)throw new Error("no upload");let a=await t.fetchWithAuth(na,{method:"POST",body:s});if(!a.ok)throw i(a.status,a.statusText);return(await a.json()).upload}async _read(e){if(!this.hass||!this._upload)return;let t=x(this.hass),s={type:"cloudless_mixtape/import/preview",upload:this._upload,rules:this._rules};Object.keys(this._mapping).length&&(s.mapping=this._mapping),e&&(s.source_profile=e),this._step="reading",this._error=null,this._busy=!0;try{let i=await this.hass.callWS(s);this._preview=i,i.job_id===null&&i.info.needs_mapping?(Object.keys(this._mapping).length||(this._mapping={...i.info.mapping??{}}),this._step="mapping"):(this._upload=null,this._step="preview",this._loadJobs())}catch(i){this._step=this._preview?.info.needs_mapping?"mapping":"rules",this._error=Ae(t,i)}finally{this._busy=!1}}async _switchProfile(e){let t=this._preview?.job_id;if(this._profile=e,t)try{await this.hass.callWS({type:"cloudless_mixtape/import/discard",job_id:t})}catch{}this._preview=null,await this._send(e)}async _discardJob(e){let t=x(this.hass);this._busy=!0;try{await this.hass.callWS({type:"cloudless_mixtape/import/discard",job_id:e}),_e(this,{text:t("imp_discarded")})}catch(s){_e(this,{text:Ae(t,s)})}finally{this._busy=!1}this._loadJobs()}async _undo(e){if(!this.hass)return;let t=x(this.hass);this._busy=!0;try{await this.hass.callWS({type:"cloudless_mixtape/import/undo",job_id:e}),this._undoing=null,_e(this,{text:t("imp_undone")})}catch(s){_e(this,{text:Ae(t,s)})}finally{this._busy=!1}this._loadJobs()}_showQuestions(e){this.dispatchEvent(new CustomEvent("mx-open-questions",{detail:{origin:`import:${e}`},bubbles:!0,composed:!0}))}async _loadJobs(){if(this.hass)try{let e=await this.hass.callWS({type:"cloudless_mixtape/import/jobs"});this._jobs=Array.isArray(e)?e:[]}catch{this._jobs=this._jobs??[]}}};h([w({attribute:!1})],re.prototype,"hass",2),h([w({attribute:!1})],re.prototype,"settings",2),h([g()],re.prototype,"_source",2),h([g()],re.prototype,"_step",2),h([g()],re.prototype,"_rules",2),h([g()],re.prototype,"_progress",2),h([g()],re.prototype,"_preview",2),h([g()],re.prototype,"_mapping",2),h([g()],re.prototype,"_profile",2),h([g()],re.prototype,"_error",2),h([g()],re.prototype,"_jobs",2),h([g()],re.prototype,"_undoing",2),h([g()],re.prototype,"_busy",2);function mo(d,o,e,t){let s=l=>l.toLocaleString(t),i=[],n=[d("imp_st_found",{n:s(o.sure)}),o.unsure?d("imp_st_unsure",{n:s(o.unsure)}):"",o.missing?d("imp_st_missing",{n:s(o.missing)}):""].filter(Boolean).join(" \xB7 "),a=[];return o.into_library&&a.push(d("imp_st_into_library",{n:s(o.into_library)})),o.outside&&a.push(d("imp_st_outside",{n:s(o.outside)})),o.ratings&&a.push(e?.rating_mode==="heart"&&o.hearts?`${d("imp_st_ratings",{n:s(o.ratings)})}, ${d("imp_st_hearts",{n:s(o.hearts)})}`:d("imp_st_ratings",{n:s(o.ratings)})),o.conflicts&&a.push(d("imp_st_conflicts",{n:s(o.conflicts)})),(o.plays||o.plays_known)&&a.push([d("imp_st_plays",{n:s(o.plays)}),o.plays_known?d("imp_st_plays_known",{n:s(o.plays_known)}):""].filter(Boolean).join(" \xB7 ")),o.counts&&a.push(d("imp_st_counts",{n:s(o.counts)})),o.added&&a.push(d("imp_st_added",{n:s(o.added)})),o.blocked&&a.push(d("imp_st_blocked",{n:s(o.blocked)})),o.tags&&a.push(d("imp_st_tags",{n:s(o.tags)})),o.playlists&&a.push(d("imp_st_playlists",{n:s(o.playlists)})),!a.length&&!o.unsure&&!o.missing?[]:(i.push(d("imp_st_entries",{n:s(o.entries)}),n,...a),i)}customElements.get("cloudless-mixtape-export")||customElements.define("cloudless-mixtape-export",ye);customElements.get("cloudless-mixtape-auto-export")||customElements.define("cloudless-mixtape-auto-export",qe);customElements.get("cloudless-mixtape-import")||customElements.define("cloudless-mixtape-import",re);var go=["read","both","mirror","catalog"],fo=["report","remove","readd"];function _i(d,o){return!(d==="read"&&o==="readd")&&!(d==="mirror"&&o==="remove")}var oa=d=>d==="mirror"?"readd":"report",pe=class extends T{constructor(){super(...arguments);this.snapshot=null;this._state=null;this._switching=!1;this._how="take";this._onlyMixtape="keep";this._onlyBackend="show";this._share="everyone";this._shareWith=new Set;this.profiles=null;this._busy=!1;this._saving=null;this._stamp=null;this._toggleSwitch=()=>{if(this._switching){this._switching=!1;return}this._how="take",this._share="everyone",this._shareWith=new Set,this._onlyMixtape="keep",this._onlyBackend="show",this._switching=!0,this._load()}}static{this.styles=[z,I,E`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 10px;
        color: var(--mx-text);
      }
      :host([hidden]) {
        display: none;
      }
      p {
        margin: 0;
      }
      .panel {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 10px;
        padding: 12px;
        border-radius: 14px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid var(--mx-line);
      }
      h4 {
        margin: 2px 0 0;
        font-size: 12px;
        font-weight: 650;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--mx-sub);
      }
      .choices {
        display: grid;
        gap: 6px;
      }
      .choice {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        width: 100%;
        padding: 9px 12px;
        text-align: left;
        border-radius: 12px;
        border: 1px solid var(--mx-line);
        background: rgba(255, 255, 255, 0.03);
        transition:
          background-color 0.2s,
          border-color 0.2s;
      }
      .choice.on {
        border-color: var(--mx-accent);
        background: rgba(255, 255, 255, 0.08);
      }
      .choice .dot {
        flex: none;
        width: 18px;
        height: 18px;
        margin-top: 1px;
        border-radius: 50%;
        border: 2px solid var(--mx-sub);
      }
      .choice.on .dot {
        border-color: var(--mx-accent);
        background: radial-gradient(circle, var(--mx-accent) 0 42%, transparent 48%);
      }
      .choice .text {
        flex: 1;
        min-width: 0;
        display: grid;
        gap: 1px;
        font-size: 14px;
        font-weight: 600;
      }
      .choice .text .sub {
        font-size: 12.5px;
        font-weight: 400;
      }
      .choice.next {
        border-color: var(--mx-accent);
        border-style: dashed;
      }
      .choice:disabled {
        opacity: 0.55;
        cursor: default;
      }
      .leads .choice {
        padding: 12px 14px;
      }
      .leads .title {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 15px;
      }
      .leads .active {
        padding: 1px 8px;
        border-radius: 999px;
        font-size: 11.5px;
        font-weight: 700;
        background: var(--mx-accent);
        color: var(--mx-on-accent);
      }
      .leads .go {
        margin-top: 4px;
        font-size: 13px;
        font-weight: 600;
        color: var(--mx-accent);
      }
      .account {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 6px;
        padding: 10px 12px;
        border-radius: 14px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid var(--mx-line);
      }
      .account .head {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .account .head .ic {
        width: 22px;
        height: 22px;
        color: var(--mx-sub);
      }
      .account .head .text {
        flex: 1;
        min-width: 0;
        display: grid;
      }
      .account .head .text span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .account .head .name {
        font-size: 14.5px;
        font-weight: 550;
      }
      .account .head .by {
        font-size: 12.5px;
        color: var(--mx-sub);
      }
      .account .row select {
        max-width: 58%;
      }
      .account .row > span:first-child {
        font-size: 13.5px;
      }
      .account .sub {
        font-size: 12.5px;
      }
      .warn {
        display: flex;
        align-items: flex-start;
        gap: 8px;
      }
      .warn .ic {
        width: 18px;
        height: 18px;
        color: #ffcc80;
      }
      @media (max-width: 420px) {
        .account .row {
          flex-direction: column;
          align-items: stretch;
          gap: 4px;
        }
        .account .row select {
          max-width: none;
          width: 100%;
        }
      }
    `]}updated(){let e=this.snapshot,t=e?`${e.profile?.id??""}|${e.settings?.library_mode??""}|${e.open_items??0}`:null;this.hass&&t!==null&&t!==this._stamp&&(this._stamp=t,this._load())}async _load(){if(this.hass)try{let e=await this.hass.callWS({type:"cloudless_mixtape/library_mode"});this._state=e,this.dispatchEvent(new CustomEvent("mx-library-mode",{detail:e}))}catch{}}willUpdate(){let e=this._state;this.hidden=!e||!(e.can_switch||e.mode==="mixtape")}render(){let e=this._state;if(!e||this.hidden)return p;let t=x(this.hass),s=e.mode==="mixtape";return r`
      <h4>${t("lm_question")}</h4>
      <div class="choices leads" role="radiogroup" aria-label=${t("lm_question")}>
        ${this._renderLead(t,e,"ma")} ${this._renderLead(t,e,"mixtape")}
      </div>
      <cloudless-mixtape-fold
        .open=${this._switching}
        .content=${()=>this._state?this._state.mode==="mixtape"?this._renderToMa(t,this._state):this._renderToMixtape(t,this._state):p}
      ></cloudless-mixtape-fold>
      ${s?this._renderAccounts(t,e):p}
    `}_renderLead(e,t,s){let i=t.mode===s,n=!i&&this._switching,a=!i&&!t.can_switch;return r`<button
      class="choice ${i?"on":""} ${n?"next":""}"
      role="radio"
      aria-checked=${i?"true":"false"}
      aria-expanded=${i?p:this._switching?"true":"false"}
      ?disabled=${this._busy||a}
      @click=${()=>i?this._switching=!1:this._toggleSwitch()}
    >
      <span class="dot"></span>
      <span class="text">
        <span class="title">${e(s==="mixtape"?"lm_mixtape":"lm_ma")} ${i?r`<span class="active">${e("lm_active")}</span>`:p}</span>
        <span class="sub">${e(s==="mixtape"?"lm_hint_mixtape":"lm_hint_ma")}</span>
        ${!i&&!a&&!this._switching?r`<span class="go">${e(s==="mixtape"?"lm_switch_to_mixtape":"lm_switch_to_ma")}</span>`:p}
      </span>
    </button>`}_choice(e,t,s,i,n){let a=e===t;return r`<button class="choice ${a?"on":""}" role="radio" aria-checked=${a?"true":"false"} @click=${()=>n(t)}>
      <span class="dot"></span>
      <span class="text"><span>${s}</span><span class="sub">${i}</span></span>
    </button>`}_renderToMixtape(e,t){let s=a=>a.toLocaleString(this.hass?.language),i=a=>this._how=a,n=this._how==="resume"&&!t.saved?"take":this._how;return r`<div class="panel" role="group" aria-label=${e("lm_to_mixtape")}>
      <h4>${e("lm_to_mixtape")}</h4>
      <div class="choices" role="radiogroup" aria-label=${e("lm_to_mixtape")}>
        ${this._choice(n,"take",e("lm_take"),e("lm_take_hint",{n:s(t.songs)}),i)}
        ${this._choice(n,"empty",e("lm_empty"),e("lm_empty_hint",{n:s(t.songs)}),i)}
        ${t.saved>0?this._choice(n,"resume",e("lm_resume"),e("lm_resume_hint",{n:s(t.saved)}),i):p}
      </div>
      <p class="sub">${e("lm_to_mixtape_note")}</p>
      ${this._renderShare(e)}
      <div class="chips">
        <button class="pill primary" ?disabled=${this._busy} @click=${()=>this._switch("mixtape",n)}>${u("swap")}<span>${e("lm_switch_to_mixtape")}</span></button>
        <button class="pill quiet" @click=${()=>this._switching=!1}>${e("cancel")}</button>
      </div>
    </div>`}_renderShare(e){let t=this.snapshot?.profile?.id,s=(this.profiles??[]).filter(a=>a.id!==t);if(!s.length)return p;let i=a=>this._share=a,n=a=>{let l=new Set(this._shareWith);l.has(a)?l.delete(a):l.add(a),this._shareWith=l};return r`<h4>${e("lm_share_title")}</h4>
      <div class="choices" role="radiogroup" aria-label=${e("lm_share_title")}>
        ${this._choice(this._share,"everyone",e("lm_share_everyone"),e("lm_share_everyone_hint"),i)}
        ${this._choice(this._share,"some",e("lm_share_some"),e("lm_share_some_hint"),i)}
        ${this._choice(this._share,"none",e("lm_share_none"),e("lm_share_none_hint"),i)}
      </div>
      ${this._share==="some"?r`<div class="chips">
            ${s.map(a=>r`<button class="pill ${this._shareWith.has(a.id)?"primary":"quiet"}" role="checkbox" aria-checked=${this._shareWith.has(a.id)?"true":"false"} @click=${()=>n(a.id)}>${a.name}</button>`)}
          </div>`:p}
      <p class="sub">${e("lm_share_later")}</p>`}_renderToMa(e,t){let s=_=>_.toLocaleString(this.hass?.language),i=t.accounts[0],n=i?i.name||ie(e,i.provider):"",a=_=>this._onlyMixtape=_,l=_=>this._onlyBackend=_,c=!t.only_mixtape&&!t.only_backend;return r`<div class="panel" role="group" aria-label=${e("lm_to_ma")}>
      <h4>${e("lm_to_ma")}</h4>
      <p class="sub">${c?e("lm_counts_same"):e("lm_counts",{songs:s(t.songs),there:s(t.at_accounts)})}</p>
      ${t.only_mixtape>0?r`<h4>${e("lm_only_mixtape",{n:s(t.only_mixtape)})}</h4>
            <div class="choices" role="radiogroup" aria-label=${e("lm_only_mixtape",{n:s(t.only_mixtape)})}>
              ${n?this._choice(this._onlyMixtape,"add",e("lm_om_add"),e("lm_om_add_hint",{name:n}),a):p}
              ${this._choice(this._onlyMixtape,"keep",e("lm_om_keep"),e("lm_om_keep_hint"),a)}
              ${this._choice(this._onlyMixtape,"discard",e("lm_om_discard"),e("lm_om_discard_hint"),a)}
            </div>`:p}
      ${t.only_backend>0?r`<h4>${e("lm_only_backend",{n:s(t.only_backend)})}</h4>
            <div class="choices" role="radiogroup" aria-label=${e("lm_only_backend",{n:s(t.only_backend)})}>
              ${this._choice(this._onlyBackend,"show",e("lm_ob_show"),e("lm_ob_show_hint"),l)}
              ${this._choice(this._onlyBackend,"remove",e("lm_ob_remove"),e("lm_ob_remove_hint"),l)}
            </div>`:p}
      <p class="sub">${e("lm_saved_note")}</p>
      <div class="chips">
        <button class="pill primary" ?disabled=${this._busy} @click=${()=>this._switch("ma")}>${u("swap")}<span>${e("lm_switch_to_ma")}</span></button>
        <button class="pill quiet" @click=${()=>this._switching=!1}>${e("cancel")}</button>
      </div>
    </div>`}_renderAccounts(e,t){let s=t.failed_pushes;return r`<h4>${e("lm_accounts")}</h4>
      <cloudless-mixtape-align warnings .hass=${this.hass} .state=${t} @mx-aligned=${()=>void this._load()}></cloudless-mixtape-align>
      ${t.accounts.map(i=>this._renderAccount(e,i))}
      ${s>0?r`<p class="sub warn">${u("alert")}<span>${s===1?e("lm_failed_push_one"):e("lm_failed_pushes",{n:s.toLocaleString(this.hass?.language)})}</span></p>`:p}`}_renderAccount(e,t){let s=this._saving===t.id,i=t.default_direction,n=ie(e,t.provider),a=t.name||n,l=t.direction??i,c=oa(l),_=t.on_removed&&_i(l,t.on_removed)?t.on_removed:null,m=e("lm_account_songs",{provider:n,n:t.songs.toLocaleString(this.hass?.language)});return r`<div class="account" aria-busy=${s?"true":"false"}>
      <div class="head">
        ${u("account")}
        <span class="text">
          <span class="name">${a}</span>
          <span class="by">${m}</span>
        </span>
      </div>
      <div class="row">
        <span>${e("lm_direction")}</span>
        <select
          aria-label="${e("lm_direction")}: ${a}"
          ?disabled=${s}
          @change=${v=>{let b=v.target.value;this._sync(t,b||null,_)}}
        >
          <option value="" ?selected=${!t.direction}>${e("lm_default",{value:e(`lm_dir_${i}`)})}</option>
          ${go.map(v=>r`<option value=${v} ?selected=${t.direction===v}>${e(`lm_dir_${v}`)}</option>`)}
        </select>
      </div>
      <p class="sub">${e(`lm_dir_hint_${l}`)}</p>
      ${t.can_remove===!1&&l!=="read"&&l!=="catalog"?r`<p class="sub">${e("lm_cannot_remove",{name:a})}</p>`:p}
      ${l==="catalog"?p:this._renderOnRemoved(e,t,a,s,l,_,c)}
    </div>`}_renderOnRemoved(e,t,s,i,n,a,l){return r`<div class="row">
        <span>${e("lm_on_removed")}</span>
        <select
          aria-label="${e("lm_on_removed")}: ${s}"
          ?disabled=${i}
          @change=${c=>{let _=c.target.value;this._sync(t,t.direction,_||null)}}
        >
          <option value="" ?selected=${!a}>${e("lm_default",{value:e(`lm_rem_${l}`)})}</option>
          ${fo.filter(c=>_i(n,c)).map(c=>r`<option value=${c} ?selected=${a===c}>${e(`lm_rem_${c}`)}</option>`)}
        </select>
      </div>`}async _switch(e,t="take"){if(!this.hass||this._busy)return;let s=x(this.hass);this._busy=!0;try{await this.hass.callWS(e==="mixtape"?{type:"cloudless_mixtape/library_mode/set",mode:e,how:t,...(this.profiles??[]).some(i=>i.id!==this.snapshot?.profile?.id)?{share:this._share,share_profiles:[...this._shareWith]}:{}}:{type:"cloudless_mixtape/library_mode/set",mode:e,only_mixtape:this._onlyMixtape,only_backend:this._onlyBackend}),this._switching=!1,this._toast(s(e==="mixtape"?"lm_switched_mixtape":"lm_switched_ma")),await this._load()}catch(i){this._fail(i)}finally{this._busy=!1}}async _sync(e,t,s){if(!this.hass)return;let i=x(this.hass),n=t??e.default_direction,a=s&&_i(n,s)?s:null,l=this._state;if(l){let c={...e,direction:t,effective_direction:n,on_removed:a,effective_on_removed:a??oa(n)};this._state={...l,accounts:l.accounts.map(_=>_.id===e.id?c:_)}}this._saving=e.id;try{await this.hass.callWS({type:"cloudless_mixtape/accounts/sync",account:e.id,direction:t,on_removed:a}),this._toast(i("applied"))}catch(c){this._fail(c)}finally{this._saving=null,this._load()}}_fail(e){this._toast(x(this.hass)("failed",{detail:e?.message??String(e)}))}_toast(e){this.dispatchEvent(new CustomEvent("mx-toast",{detail:{text:e},bubbles:!0,composed:!0}))}};h([w({attribute:!1})],pe.prototype,"hass",2),h([w({attribute:!1})],pe.prototype,"snapshot",2),h([g()],pe.prototype,"_state",2),h([g()],pe.prototype,"_switching",2),h([g()],pe.prototype,"_how",2),h([g()],pe.prototype,"_onlyMixtape",2),h([g()],pe.prototype,"_onlyBackend",2),h([g()],pe.prototype,"_share",2),h([g()],pe.prototype,"_shareWith",2),h([w({attribute:!1})],pe.prototype,"profiles",2),h([g()],pe.prototype,"_busy",2),h([g()],pe.prototype,"_saving",2);customElements.get("cloudless-mixtape-library-mode")||customElements.define("cloudless-mixtape-library-mode",pe);var vo={merge:"open_merged",apart:"open_kept_apart",later:"open_put_off",ignore:"open_ignored",theirs:"open_took_theirs",ours:"open_kept_ours",add:"open_added",done:"open_done",remove:"open_removed",keep:"open_kept",readd:"open_readded"},la="account",da="catalog",pa=20,Le=class extends T{constructor(){super(...arguments);this.count=0;this.origin="";this._items=null;this._busy=null;this._limit={};this._loadedAt=null;this._clearFilter=()=>{this.origin="",this.dispatchEvent(new CustomEvent("mx-open-filter",{detail:{origin:""},bubbles:!0,composed:!0}))}}static{this.styles=[z,I,E`
      :host {
        display: grid;
        gap: 10px;
        color: var(--mx-text);
      }
      p {
        margin: 0;
      }
      .item {
        display: grid;
        gap: 8px;
        padding: 10px 12px 12px;
        border-radius: 14px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid var(--mx-line);
      }
      .item-head {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 10px;
        font-size: 13.5px;
        font-weight: 650;
      }
      .item-head .sub {
        font-size: 12.5px;
        font-weight: 400;
        font-variant-numeric: tabular-nums;
      }
      .song {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .art {
        flex: none;
        width: 40px;
        height: 40px;
        border-radius: 8px;
        object-fit: cover;
        background: rgba(255, 255, 255, 0.08);
        display: grid;
        place-items: center;
      }
      .art .ic {
        width: 18px;
        height: 18px;
        opacity: 0.5;
      }
      .text {
        flex: 1;
        min-width: 0;
        display: grid;
      }
      .text span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .name {
        font-size: 14px;
        font-weight: 550;
      }
      .by {
        font-size: 12.5px;
        color: var(--mx-sub);
      }
      .icon-btn {
        flex: none;
        width: 38px;
        height: 38px;
        display: grid;
        place-items: center;
        border-radius: 50%;
        color: var(--mx-sub);
      }
      .icon-btn:hover,
      .icon-btn:focus-visible {
        color: var(--mx-text);
        background: rgba(255, 255, 255, 0.08);
      }
      .icon-btn .ic {
        width: 20px;
        height: 20px;
      }
      .item .chips {
        gap: 6px;
      }
      .item .pill {
        min-height: 34px;
        padding: 0 12px;
        font-size: 13px;
      }
      .origin {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-top: 4px;
        font-size: 12px;
        font-weight: 650;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--mx-sub);
      }
      .origin .pill {
        min-height: 30px;
        padding: 0 12px;
        font-size: 12.5px;
        letter-spacing: 0;
        text-transform: none;
      }
      .file {
        display: grid;
        gap: 1px;
        padding: 8px 10px;
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.04);
        border: 1px dashed var(--mx-line);
      }
      .file .label,
      .compare .label {
        font-size: 11px;
        font-weight: 650;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--mx-sub);
      }
      .file .name,
      .file .by {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .compare {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }
      .compare > div {
        display: grid;
        gap: 4px;
        padding: 8px 10px;
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.04);
      }
      .stars {
        display: inline-flex;
        align-items: center;
        gap: 1px;
        min-height: 20px;
        color: var(--mx-accent);
        font-size: 13px;
      }
      .stars .ic {
        width: 17px;
        height: 17px;
      }
      .stars.none {
        color: var(--mx-sub);
      }
      .item a.pill {
        text-decoration: none;
        color: inherit;
      }
      .more {
        justify-self: start;
      }
      .later {
        font-size: 11.5px;
        font-weight: 600;
        color: var(--mx-sub);
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
    `]}updated(){this.hass&&this._loadedAt!==this.count&&(this._loadedAt=this.count,this._load())}render(){let e=x(this.hass),t=this._items;if(!t)return r`<p class="sub">${e("loading")}</p>`;let s=this.origin?t.filter(l=>l.origin===this.origin):t,i=this.origin?r`<div class="origin">
          <span>${this._originName(e,this.origin,s)}</span>
          <button class="pill quiet" @click=${this._clearFilter}>${e("open_filter_clear")}</button>
        </div>`:p;if(!s.length)return r`${i}<p class="sub mx-fade-in">${e("open_items_none")}</p>`;let n=[];for(let l of s){let c=l.kind==="account_removed"?la:l.kind==="catalog_match"?da:l.origin,_=n.find(m=>m.key===c);_?_.items.push(l):n.push({key:c,items:[l]})}let a=!this.origin&&(n.length>1||n[0].key!=="sync");return r`${i}
    ${n.map(l=>{let c=this._limit[l.key]??pa,_=l.items.length-c;return r`${a?r`<div class="origin"><span>${this._originName(e,l.key,l.items)}</span></div>`:p}
      ${D(l.items.slice(0,c),m=>m.id,(m,v)=>this._renderItem(e,m,v))}
      ${_>0?r`<button class="pill quiet more" @click=${()=>this._limit={...this._limit,[l.key]:c+pa*2}}>
            ${e("open_more",{n:_.toLocaleString(this.hass?.language)})}
          </button>`:p}`})}`}_originName(e,t,s){if(t===la)return e("open_from_accounts");if(t===da)return e("open_from_catalog");if(!t.startsWith("import:"))return e("open_from_sync");let i=Math.min(...s.map(a=>a.created_at).filter(Boolean)),n=Number.isFinite(i)?new Date(i*1e3).toLocaleDateString(this.hass?.language,{day:"numeric",month:"long",year:"numeric"}):t.slice(7);return e("open_from_import",{date:n})}_renderItem(e,t,s){let i=this._busy===t.id,n=t.state==="later"?r`<span class="later">${e("open_later_mark")}</span>`:p,a=(m,v,b="",f,$=!1)=>r`<button class="pill ${b}" ?disabled=${i||$} @click=${()=>this._answer(t,m)}>
        ${f?u(f):p}<span>${e(v)}</span>
      </button>`,l=t.state==="later"?p:a("later","open_later","quiet"),c=(m,v=p)=>r`<div class="item-head">
        <span>${e(m)} ${n}</span>
        ${v?r`<span class="sub">${v}</span>`:p}
      </div>`,_;switch(t.kind){case"import_conflict":_=r`${c("open_conflict")} ${this._renderSong(e,t.song)}
          <div class="compare">
            <div><span class="label">${e("open_in_mixtape")}</span>${this._rating(e,t.data.ours??null)}</div>
            <div><span class="label">${e("open_in_file")}</span>${this._rating(e,t.data.theirs??null)}</div>
          </div>
          <div class="chips">
            ${a("theirs","open_theirs","primary",void 0,!t.song)} ${a("ours","open_ours")} ${l}
          </div>`;break;case"import_match":_=r`${c("open_match")} ${this._renderFile(e,t.data,!0)} ${this._renderSong(e,t.song)}
          <div class="chips">
            ${a("merge","open_match_yes","primary","merge",!t.song)} ${a("apart","open_match_no","","linkOff")} ${l}
          </div>`;break;case"import_missing":{let m=[(t.data.artists??[]).join(" "),t.data.title??""].join(" ").trim();_=r`${c("open_missing")} ${this._renderFile(e,t.data,!1)}
          <p class="sub">${e("open_missing_hint")}${t.data.searched_at?r` ${e("open_missing_searched")}`:p}</p>
          <div class="chips">
            ${m?r`<a class="pill" href="https://www.youtube.com/results?search_query=${encodeURIComponent(m)}" target="_blank" rel="noopener noreferrer">
                  ${u("search")}<span>${e("open_youtube")}</span>
                </a>`:p}
            ${a("done","open_done")} ${l}
          </div>`;break}case"import_add":_=r`${c("open_add")} ${this._renderSong(e,t.song)}
          <div class="chips">
            ${a("add","open_add_go","primary","libAdd",!t.song?.uri)} ${a("done","open_not_wanted")} ${l}
          </div>`;break;case"account_removed":{let m=typeof t.data.name=="string"&&t.data.name?t.data.name:e("open_account_service");_=r`${c("open_account_removed")} ${this._renderSong(e,t.song)}
          <p class="sub">${e("open_account_removed_text",{name:m})}</p>
          <div class="chips">
            ${a("remove","open_remove","","libRemove",!t.song)} ${a("keep","open_keep","primary")}
            ${a("readd","open_readd","","libAdd",!t.song||!t.data.account)} ${l}
          </div>`;break}case"catalog_match":{let m=ie(e,String(t.data.account||t.data.provider||""));_=r`${c("open_catalog_match")} ${this._renderSong(e,t.song)} ${this._renderFound(e,t.data,m)}
          <p class="sub">${t.data.reason==="unavailable"?e("open_catalog_unavailable"):e("open_catalog_mirror",{service:m})}</p>
          <div class="chips">
            ${a("merge","open_catalog_yes","primary","merge",!t.song)} ${a("apart","open_catalog_no","","linkOff")} ${l}
          </div>`;break}default:{let m=Math.round(Math.abs(t.data?.gap??0)),v=!!t.song&&!!t.other;_=r`${c("open_same_recording",m?e("open_gap",{n:m}):e("open_gap_none"))} ${this._renderSong(e,t.song)}
          ${this._renderSong(e,t.other)}
          <div class="chips">
            ${v?r`${a("merge","open_merge","primary","merge")} ${a("apart","open_apart","","linkOff")} ${l}`:a("ignore","open_done","primary")}
          </div>`}}return r`<div class="item mx-row-in" style="--i:${Math.min(s,12)}">${_}</div>`}_renderFile(e,t,s){let i=this.hass?.language,n=t.version?`${t.title??""} (${t.version})`:t.title??"",a=[(t.artists??[]).join(", "),t.album??"",t.duration?J(t.duration):""].filter(Boolean).join(" \xB7 "),l=s?t.values:void 0,c=l?.rating!==void 0&&l?.rating!==null?l.rating:l?.loved?this.settings?.favorite_threshold??80:null;return r`<div class="file">
      <span class="label">${e("open_in_file")}</span>
      <span class="name">${n}</span>
      ${a?r`<span class="by">${a}</span>`:p}
      ${l&&(c!==null||l.plays)?r`<span class="by" style="display:flex;gap:8px;align-items:center">
            ${c!==null?this._rating(e,c):p}
            ${l.plays?r`<span>${e("open_file_plays",{n:l.plays.toLocaleString(i)})}</span>`:p}
          </span>`:p}
    </div>`}_renderFound(e,t,s){let i=t.version?`${t.title??""} (${t.version})`:t.title??"",n=[(t.artists??[]).join(", "),t.album??"",t.duration?J(t.duration):""].filter(Boolean).join(" \xB7 ");return r`<div class="file">
      <span class="label">${e("open_catalog_found",{service:s})}</span>
      <span class="name">${i}</span>
      ${n?r`<span class="by">${n}</span>`:p}
    </div>`}_rating(e,t){let s=this.settings;if(t==null)return r`<span class="stars none">${e("open_no_rating")}</span>`;if(s?.rating_mode==="heart"){let n=t>=(s.favorite_threshold??80);return r`<span class="stars ${n?"":"none"}" aria-label=${String(t/20)}>${u(n?"heart":"heartOutline")}</span>`}let i=t/20;return r`<span class="stars" aria-label=${String(i)} title=${String(i)}>
      ${[1,2,3,4,5].map(n=>u(i>=n?"star":i>=n-.5?"starHalf":"starOutline"))}
    </span>`}_renderSong(e,t){if(!t)return r`<div class="song"><span class="art">${u("music")}</span><span class="text"><span class="by">${e("open_song_gone")}</span></span></div>`;let s=t.version?`${t.title} (${t.version})`:t.title,i=[t.artists.join(", "),t.album,t.duration?J(t.duration):""].filter(Boolean).join(" \xB7 ");return r`<div class="song">
      ${t.image?r`<img class="art" src=${t.image} alt="" loading="lazy" draggable="false" />`:r`<span class="art">${u("music")}</span>`}
      <span class="text">
        <span class="name">${s}</span>
        <span class="by">${i}</span>
      </span>
      ${t.uri?r`<button class="icon-btn" aria-label="${e("former_listen")}: ${s}" title=${e("former_listen")} @click=${()=>this._listen(t,s)}>
            ${u("play")}
          </button>`:p}
    </div>`}_listen(e,t){let s={media_type:"track",uri:e.uri??"",item_id:"",provider:"",title:t,version:"",artists:e.artists,album:e.album,duration:e.duration,year:null,owner:"",image:e.image,favorite:!1,in_library:!0,song_id:e.song_id};this.dispatchEvent(new CustomEvent("mx-sheet",{detail:{kind:"item",item:s},bubbles:!0,composed:!0}))}async _load(){if(this.hass)try{let e=await this.hass.callWS({type:"cloudless_mixtape/open_items"});this._items=Array.isArray(e)?e:[]}catch(e){this._items=this._items??[],this._fail(e)}}async _answer(e,t){if(!this.hass||this._busy!==null)return;let s=x(this.hass);this._busy=e.id;try{await this.hass.callWS({type:"cloudless_mixtape/open_items/resolve",item_id:e.id,action:t})}catch(i){return this._busy=null,this._fail(i)}this._busy=null,this._items=t==="later"?(this._items??[]).map(i=>i.id===e.id?{...i,state:"later"}:i):(this._items??[]).filter(i=>i.id!==e.id),this._toast(s(t==="merge"&&(e.kind==="import_match"||e.kind==="catalog_match")?"open_matched":vo[t]))}_fail(e){this._toast(x(this.hass)("failed",{detail:e?.message??String(e)}))}_toast(e){this.dispatchEvent(new CustomEvent("mx-toast",{detail:{text:e},bubbles:!0,composed:!0}))}};h([w({attribute:!1})],Le.prototype,"hass",2),h([w({type:Number})],Le.prototype,"count",2),h([w()],Le.prototype,"origin",2),h([w({attribute:!1})],Le.prototype,"settings",2),h([g()],Le.prototype,"_items",2),h([g()],Le.prototype,"_busy",2),h([g()],Le.prototype,"_limit",2);customElements.get("cloudless-mixtape-open-items")||customElements.define("cloudless-mixtape-open-items",Le);var vt=[z,E`
    :host {
      display: block;
      color: var(--mx-text);
    }
    p {
      margin: 0;
    }
    .group:first-child {
      border-top: 0;
      padding-top: 0;
    }
    .row > span:first-child {
      display: grid;
      gap: 2px;
    }
    .row .sub {
      font-size: 12.5px;
    }
    .row select {
      max-width: 55%;
    }
  `];function Ft(d,o){d.dispatchEvent(new CustomEvent("mx-toast",{detail:{text:o},bubbles:!0,composed:!0}))}function xe(d,o,e,t="",s=!1){return r`<div class="row">
    <span><span>${d}</span>${t?r`<span class="sub">${t}</span>`:p}</span>
    <button
      class="switch ${o?"on":""}"
      role="switch"
      aria-checked=${o?"true":"false"}
      aria-label=${d}
      ?disabled=${s}
      @click=${()=>e(!o)}
    ></button>
  </div>`}var gt=class extends T{constructor(){super(...arguments);this.config={};this._display=K().display}static{this.styles=vt}connectedCallback(){super.connectedCallback(),this._stop=Oe(()=>this._display=K().display)}disconnectedCallback(){super.disconnectedCallback(),this._stop?.()}render(){let e=x(this.hass),t={...this.config,...this._display},s=Object.keys(this._display).length>0,i=n=>le("display",{...this._display,...n});return r`<div class="group">
        ${xe(e("disp_lite"),t.effects==="lite",n=>i({effects:n?"lite":"full"}),e("disp_lite_hint"))}
        ${xe(e("disp_accent"),t.accent_from_cover!==!1,n=>i({accent_from_cover:n}))}
        ${xe(e("disp_lyrics_online"),t.lyrics_online!==!1,n=>i({lyrics_online:n}),e("disp_lyrics_online_hint"))}
        ${xe(e("disp_pause"),t.pause_view!=="none",n=>i({pause_view:n?"overlay":"none"}),e("disp_pause_hint"))}
      </div>
      ${s?r`<div class="group">
            <p class="sub">${e("disp_own")}</p>
            <div class="chips"><button class="pill quiet" @click=${()=>le("display",{})}>${e("disp_reset")}</button></div>
          </div>`:p}`}};h([w({attribute:!1})],gt.prototype,"hass",2),h([w({attribute:!1})],gt.prototype,"config",2),h([g()],gt.prototype,"_display",2);function ca(d){let o=K().display;return Object.keys(o).length?o.effects==="lite"?d("disp_lite_on"):d("disp_own_short"):d("disp_card")}var nt=class extends T{constructor(){super(...arguments);this._state=null;this._failed=!1;this._busy=!1;this._loaded=!1}static{this.styles=vt}updated(){this.hass&&!this._loaded&&(this._loaded=!0,this._send({}))}render(){let e=x(this.hass),t=this._state;if(!t)return r`<p class="sub">${e(this._failed?"not_ready":"loading")}</p>`;let s=this._busy;return r`<div class="group">
        ${xe(e("notify_releases"),t.releases,i=>this._send({releases:i}),e("notify_releases_hint"),s)}
        ${xe(e("notify_changes"),t.changes,i=>this._send({changes:i}),e("notify_changes_hint"),s)}
      </div>
      <div class="group">
        <div class="row">
          <span>${e("notify_target")}</span>
          <select ?disabled=${s||!t.releases&&!t.changes} @change=${i=>this._send({target:i.target.value})}>
            <option value="ha" ?selected=${t.target==="ha"}>${e("notify_target_ha")}</option>
            ${t.targets.map(i=>r`<option value=${i.service} ?selected=${t.target===i.service}>${i.name||i.service}</option>`)}
          </select>
        </div>
        <p class="sub">${e(t.target==="ha"?"notify_target_ha_hint":"notify_target_phone_hint")}</p>
      </div>`}async _send(e){if(!this.hass)return;let t=this._state;t&&(this._state={...t,...e}),this._busy=!0;try{this._state=await this.hass.callWS({type:"cloudless_mixtape/settings/notify",...e})}catch(s){this._state=t,t?Ft(this,x(this.hass)("failed",{detail:s?.message??String(s)})):this._failed=!0}finally{this._busy=!1}}};h([w({attribute:!1})],nt.prototype,"hass",2),h([g()],nt.prototype,"_state",2),h([g()],nt.prototype,"_failed",2),h([g()],nt.prototype,"_busy",2);var ft=class extends T{constructor(){super(...arguments);this._state=null;this._failed=!1;this._loaded=!1}static{this.styles=vt}updated(){this.hass&&!this._loaded&&(this._loaded=!0,this._send())}render(){let e=x(this.hass),t=this._state;if(!t)return r`<p class="sub">${e(this._failed?"not_ready":"loading")}</p>`;let s=new Set(t.hidden);return r`<div class="group">
      ${t.families.map(i=>{let n=e(`disc_fam_${i}`),a=e(`disc_fam_${i}_hint`);return xe(n.startsWith("disc_fam_")?i:n,!s.has(i),l=>this._send(l?t.hidden.filter(c=>c!==i):[...t.hidden,i]),a.startsWith("disc_fam_")?"":a)})}
    </div>`}async _send(e){if(!this.hass)return;let t=this._state;t&&e&&(this._state={...t,hidden:e});try{this._state=await this.hass.callWS({type:"cloudless_mixtape/settings/discover",...e?{hidden:e}:{}})}catch(s){this._state=t,t?Ft(this,x(this.hass)("failed",{detail:s?.message??String(s)})):this._failed=!0}}};h([w({attribute:!1})],ft.prototype,"hass",2),h([g()],ft.prototype,"_state",2),h([g()],ft.prototype,"_failed",2);var Wt=class extends T{constructor(){super(...arguments);this._state=null;this._loaded=!1}static{this.styles=[...vt,E`
      .row {
        padding-bottom: 12px;
        margin-bottom: 14px;
        border-bottom: 1px solid var(--mx-line);
      }
    `]}updated(){this.hass&&!this._loaded&&(this._loaded=!0,this._send(void 0))}render(){let e=this._state;if(!e)return p;let t=x(this.hass),s=!!this.hass?.user?.is_admin,i=a=>a%365===0?t(a===365?"hist_keep_year":"hist_keep_years",{n:a/365}):a%30===0?t(a===30?"hist_keep_month":"hist_keep_months",{n:a/30}):t("days",{n:a}),n=e.choices.includes(e.days)?e.choices:[...e.choices,e.days].sort((a,l)=>a-l);return r`<div class="row">
      <span>${t("hist_keep")}</span>
      ${s?r`<select aria-label=${t("hist_keep")} @change=${a=>void this._send(Number(a.target.value))}>
            ${n.map(a=>r`<option value=${String(a)} ?selected=${a===e.days}>${i(a)}</option>`)}
          </select>`:r`<span class="sub">${i(e.days)}</span>`}
    </div>`}async _send(e){if(this.hass)try{this._state=await this.hass.callWS({type:"cloudless_mixtape/changes/days",...e!==void 0?{days:e}:{}})}catch(t){e!==void 0&&Ft(this,x(this.hass)("failed",{detail:t?.message??String(t)}))}}};h([w({attribute:!1})],Wt.prototype,"hass",2),h([g()],Wt.prototype,"_state",2);var at=class extends T{constructor(){super(...arguments);this._failed=!1;this._busy=!1;this._loaded=!1}static{this.styles=[...vt,E`
      input {
        width: 100%;
      }
      label {
        display: grid;
        gap: 6px;
        font-size: 14px;
      }
    `]}updated(){this.hass&&!this._loaded&&(this._loaded=!0,this._load())}render(){let e=x(this.hass),t=this._state;if(t===void 0)return r`<p class="sub">${e(this._failed?"not_ready":"loading")}</p>`;if(t===null)return r`<p class="sub">${e("party_none")}</p>`;if(!t.can_manage)return r`<p class="sub">${e("party_denied")}</p>`;let s=this._busy,i=c=>c===0?e("party_idle_never"):c===1?e("hour_one"):e("hours",{n:c}),n=t.idle_choices.includes(t.idle_hours)?t.idle_choices:[t.idle_hours,...t.idle_choices],a=(c,_,m)=>r`<label
      ><span>${_}</span>
      <input
        type="text"
        maxlength=${m}
        .value=${t[c]}
        ?disabled=${s}
        @change=${v=>this._send({[c]:v.target.value.trim()})}
    /></label>`,l=(c,_,m,v)=>r`<div class="row">
      <span>${c}</span>
      <select aria-label=${c} ?disabled=${s} @change=${b=>v(b.target.value)}>
        ${_.map(([b,f])=>r`<option value=${b} ?selected=${b===m}>${e(f)}</option>`)}
      </select>
    </div>`;return r`<div class="group">
        <div class="row">
          <span>${e("party_idle")}</span>
          <select aria-label=${e("party_idle")} ?disabled=${s} @change=${c=>this._send({idle_hours:Number(c.target.value)})}>
            ${n.map(c=>r`<option value=${String(c)} ?selected=${c===t.idle_hours}>${i(c)}</option>`)}
          </select>
        </div>
        <p class="sub">${e("party_idle_hint")}</p>
      </div>
      <div class="group">
        <h3>${e("party_guests")}</h3>
        ${xe(e("party_can_add"),t.can_add,c=>this._send({can_add:c}),"",s)}
        ${xe(e("party_can_boost"),t.can_boost,c=>this._send({can_boost:c}),"",s)}
        ${xe(e("party_can_skip"),t.can_skip,c=>this._send({can_skip:c}),"",s)}
      </div>
      <div class="group">
        <h3>${e("party_view")}</h3>
        ${a("name",e("party_name"),60)} ${a("text",e("party_text"),120)}
        ${l(e("party_look"),ai,t.view??"cover",c=>this._send({view:c}))}
        ${l(e("party_code"),ri,t.code_size??"medium",c=>this._send({code_size:c}))}
      </div>`}async _load(){try{this._state=await this.hass.callWS({type:"cloudless_mixtape/party"})}catch{this._failed=!0}}async _send(e){let t=this._state;if(!(!this.hass||!t)){this._state={...t,...e},this._busy=!0;try{await this.hass.callWS({type:"cloudless_mixtape/party/settings",...e})}catch(s){this._state=t,Ft(this,x(this.hass)("failed",{detail:s?.message??String(s)}))}finally{this._busy=!1}}}};h([w({attribute:!1})],at.prototype,"hass",2),h([g()],at.prototype,"_state",2),h([g()],at.prototype,"_failed",2),h([g()],at.prototype,"_busy",2);var Fe=class extends T{constructor(){super(...arguments);this.profiles=[];this._denied=null;this._failed=!1;this._busy=!1;this._loaded=!1}static{this.styles=vt}updated(){this.hass&&!this._loaded&&(this._loaded=!0,this._send())}render(){let e=x(this.hass),t=this._denied;return t?r`<div class="group">
      <h3>${e("rights_party")}</h3>
      ${this.profiles.map(s=>xe(s.name,!t.includes(s.id),i=>this._send(i?t.filter(n=>n!==s.id):[...t,s.id]),(s.users??[]).map(i=>i.name).filter(i=>i!==s.name).join(", "),this._busy))}
    </div>`:r`<p class="sub">${e(this._failed?"not_ready":"loading")}</p>`}async _send(e){if(!this.hass)return;let t=this._denied;e&&(this._denied=e),this._busy=!0;try{this._denied=(await this.hass.callWS({type:"cloudless_mixtape/party/rights",...e?{denied:e}:{}})).denied}catch(s){this._denied=t,t?Ft(this,x(this.hass)("failed",{detail:s?.message??String(s)})):this._failed=!0}finally{this._busy=!1}}};h([w({attribute:!1})],Fe.prototype,"hass",2),h([w({attribute:!1})],Fe.prototype,"profiles",2),h([g()],Fe.prototype,"_denied",2),h([g()],Fe.prototype,"_failed",2),h([g()],Fe.prototype,"_busy",2);customElements.get("cloudless-mixtape-party-prefs")||customElements.define("cloudless-mixtape-party-prefs",at);customElements.get("cloudless-mixtape-rights")||customElements.define("cloudless-mixtape-rights",Fe);customElements.get("cloudless-mixtape-display-prefs")||customElements.define("cloudless-mixtape-display-prefs",gt);customElements.get("cloudless-mixtape-notify-prefs")||customElements.define("cloudless-mixtape-notify-prefs",nt);customElements.get("cloudless-mixtape-discover-prefs")||customElements.define("cloudless-mixtape-discover-prefs",ft);customElements.get("cloudless-mixtape-history-days")||customElements.define("cloudless-mixtape-history-days",Wt);var bo=["none","all","some"],Me=class extends T{constructor(){super(...arguments);this.snapshot=null;this.profiles=null;this._state=null;this._picking=new Set;this._saving=null;this._busy=!1;this._stamp=null}static{this.styles=[z,I,E`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 10px;
        color: var(--mx-text);
      }
      p {
        margin: 0;
      }
      h4 {
        margin: 2px 0 0;
        font-size: 12px;
        font-weight: 650;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--mx-sub);
      }
      .order {
        display: grid;
        gap: 4px;
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .svc {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 4px 4px 4px 12px;
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid var(--mx-line);
      }
      .svc .rank {
        flex: none;
        min-width: 16px;
        font-size: 13px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        color: var(--mx-sub);
      }
      .text {
        flex: 1;
        min-width: 0;
        display: grid;
      }
      .text span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .name {
        font-size: 14.5px;
        font-weight: 550;
      }
      .by {
        font-size: 12.5px;
        color: var(--mx-sub);
      }
      .icon-btn {
        flex: none;
        width: 36px;
        height: 36px;
        display: grid;
        place-items: center;
        border-radius: 50%;
        color: var(--mx-sub);
      }
      .icon-btn:hover:not(:disabled),
      .icon-btn:focus-visible {
        color: var(--mx-text);
        background: rgba(255, 255, 255, 0.08);
      }
      .icon-btn:disabled {
        opacity: 0.3;
      }
      .icon-btn .ic {
        width: 20px;
        height: 20px;
      }
      .account {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 8px;
        padding: 10px 12px;
        border-radius: 14px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid var(--mx-line);
      }
      .account .head {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .account .head .ic {
        width: 22px;
        height: 22px;
        color: var(--mx-sub);
      }
      .account .question {
        font-size: 13.5px;
      }
      .segmented {
        display: flex;
        width: 100%;
      }
      .segmented button {
        flex: 1 1 auto;
        min-width: 0;
        padding: 0 10px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    `]}updated(){let e=this.snapshot,t=e?`${e.profile?.id??""}|${e.settings?.library_mode??""}`:null;this.hass&&t!==null&&t!==this._stamp&&(this._stamp=t,this._load())}async _load(){if(this.hass)try{this._state=await this.hass.callWS({type:"cloudless_mixtape/sources"})}catch{}}render(){let e=this._state;if(!e)return p;let t=x(this.hass);return r`${this._renderOrder(t,e)} ${e.own.length?this._renderSharing(t,e):p}`}_renderOrder(e,t){let s=t.order;return r`<h4>${e("src_heading")}</h4>
      <div class="row">
        <span>${e("src_order")}</span>
        ${t.custom_order?r`<button class="pill quiet" ?disabled=${this._busy} @click=${()=>this._saveOrder(null)}>${u("undo")}<span>${e("src_reset")}</span></button>`:p}
      </div>
      ${s.length?r`<ol class="order" aria-label=${e("src_order")}>
            ${D(s,i=>i,(i,n)=>{let a=ie(e,i);return r`<li class="svc">
                  <span class="rank" aria-hidden="true">${n+1}</span>
                  <span class="text">
                    <span class="name">${a}</span>
                    <span class="by">${this._whose(e,t,i)}</span>
                  </span>
                  <button
                    class="icon-btn"
                    aria-label="${e("src_up")}: ${a}"
                    title=${e("src_up")}
                    ?disabled=${this._busy||n===0}
                    @click=${()=>this._move(n,-1)}
                  >
                    ${u("arrowUp")}
                  </button>
                  <button
                    class="icon-btn"
                    aria-label="${e("src_down")}: ${a}"
                    title=${e("src_down")}
                    ?disabled=${this._busy||n===s.length-1}
                    @click=${()=>this._move(n,1)}
                  >
                    ${u("arrowDown")}
                  </button>
                </li>`})}
          </ol>`:r`<p class="sub">${e("src_none")}</p>`}
      <p class="sub">${e("src_order_hint")}</p>`}_whose(e,t,s){let i=t.usable.filter(a=>a.provider===s);if(i.some(a=>a.own))return e("src_own");let n=[...new Set(i.map(a=>this.profiles?.find(l=>l.id===a.owner)?.name??"").filter(Boolean))];return n.length?e("src_from",{names:n.join(", ")}):""}_renderSharing(e,t){let s=this.snapshot?.profile?.id,i=(this.profiles??[]).filter(n=>n.id!==s);return r`<h4>${e("share_heading")}</h4>
      <p class="sub">${e("share_hint")}</p>
      ${t.own.map(n=>this._renderAccount(e,n,i))}`}_renderAccount(e,t,s){let i=this._shareOf(t),n=this._saving===t.id,a=ie(e,t.provider),l=t.name||a;return r`<div class="account" aria-busy=${n?"true":"false"}>
      <div class="head">
        ${u("account")}
        <span class="text">
          <span class="name">${l}</span>
          ${t.name?r`<span class="by">${a}</span>`:p}
        </span>
      </div>
      <span class="question">${e("share_question")}</span>
      <div class="segmented" role="radiogroup" aria-label="${e("share_question")}: ${l}">
        ${bo.map(c=>r`<button role="radio" aria-checked=${i===c?"true":"false"} class=${i===c?"on":""} ?disabled=${n} @click=${()=>this._pickShare(t,c)}>
              ${e(`share_${c}`)}
            </button>`)}
      </div>
      <cloudless-mixtape-fold
        .open=${i==="some"}
        .content=${()=>s.length?r`<div class="chips" role="group" aria-label=${e("share_some")}>
                ${s.map(c=>{let _=t.profiles.includes(c.id);return r`<button class="pill ${_?"on":""}" role="checkbox" aria-checked=${_?"true":"false"} ?disabled=${n} @click=${()=>this._toggleProfile(t,c.id)}>
                    ${_?u("check"):p}<span>${c.name}</span>
                  </button>`})}
              </div>`:r`<p class="sub">${e("share_no_profiles")}</p>`}
      ></cloudless-mixtape-fold>
    </div>`}_shareOf(e){return e.everyone?"all":e.profiles.length||this._picking.has(e.id)?"some":"none"}_move(e,t){let s=[...this._state?.order??[]],i=e+t;i<0||i>=s.length||([s[e],s[i]]=[s[i],s[e]],this._saveOrder(s))}async _saveOrder(e){if(!this.hass||!this._state)return;let t=x(this.hass);e&&(this._state={...this._state,order:e,custom_order:!0}),this._busy=!0;try{await this.hass.callWS({type:"cloudless_mixtape/sources/order",providers:e}),this._toast(t("applied"))}catch(s){this._fail(s)}finally{this._busy=!1,await this._load()}}_pickShare(e,t){let s=new Set(this._picking);t==="some"?s.add(e.id):s.delete(e.id),this._picking=s,t!==this._shareOf(e)&&(t==="all"?this._share(e,!0,e.profiles):t==="none"?this._share(e,!1,[]):e.everyone&&this._share(e,!1,e.profiles))}_toggleProfile(e,t){let s=e.profiles.includes(t)?e.profiles.filter(i=>i!==t):[...e.profiles,t];this._share(e,!1,s)}async _share(e,t,s){if(!this.hass||!this._state)return;let i=x(this.hass),n={...e,everyone:t,profiles:s};this._state={...this._state,own:this._state.own.map(a=>a.id===e.id?n:a)},this._saving=e.id;try{await this.hass.callWS({type:"cloudless_mixtape/accounts/share",account:e.id,everyone:t,profiles:s}),this._toast(i("applied"))}catch(a){this._fail(a)}finally{this._saving=null,await this._load()}}_fail(e){this._toast(x(this.hass)("failed",{detail:e?.message??String(e)}))}_toast(e){this.dispatchEvent(new CustomEvent("mx-toast",{detail:{text:e},bubbles:!0,composed:!0}))}};h([w({attribute:!1})],Me.prototype,"hass",2),h([w({attribute:!1})],Me.prototype,"snapshot",2),h([w({attribute:!1})],Me.prototype,"profiles",2),h([g()],Me.prototype,"_state",2),h([g()],Me.prototype,"_picking",2),h([g()],Me.prototype,"_saving",2),h([g()],Me.prototype,"_busy",2);customElements.get("cloudless-mixtape-sources")||customElements.define("cloudless-mixtape-sources",Me);var rt=class extends T{constructor(){super(...arguments);this._stats=null;this._failed=!1;this._hover=null;this._loading=!1}static{this.styles=[z,I,E`
      /* Bars grow out of the axis, the numbers fade in */
      .bar i {
        transform-origin: bottom;
        animation: mx-grow-y calc(var(--mx-t) * 0.5s) var(--mx-ease) both;
        animation-delay: calc(var(--mx-t) * var(--i, 0) * 18ms);
        transition: height calc(var(--mx-t) * 0.4s) var(--mx-ease);
      }
      .rating-row .track i {
        transform-origin: left;
        animation: mx-grow-x calc(var(--mx-t) * 0.55s) var(--mx-ease) both;
        animation-delay: calc(var(--mx-t) * var(--i, 0) * 40ms);
        transition: width calc(var(--mx-t) * 0.4s) var(--mx-ease);
      }
      .tile {
        animation: mx-row-in calc(var(--mx-t) * 0.32s) var(--mx-ease) both;
        animation-delay: calc(var(--mx-t) * var(--i, 0) * 35ms);
      }
      .stats-skeleton {
        display: grid;
        gap: 12px;
      }
      .stats-skeleton .tiles-sk {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
        gap: 10px;
      }
      .stats-skeleton b {
        display: block;
        height: 64px;
        border-radius: 12px;
        background: linear-gradient(90deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0.12) 50%, rgba(255, 255, 255, 0.06) 100%);
        background-size: 200% 100%;
        animation: mx-shimmer calc(var(--mx-t) * 1.3s + (1 - var(--mx-t)) * 1000s) linear infinite;
      }
      .stats-skeleton b.wide {
        height: 120px;
      }
      @keyframes mx-grow-y {
        from {
          transform: scaleY(0);
        }
      }
      @keyframes mx-grow-x {
        from {
          transform: scaleX(0);
        }
      }
    `,E`
      :host {
        display: block;
        color: var(--mx-text);
      }
      .tiles {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
        gap: 8px;
      }
      .tile {
        display: grid;
        gap: 2px;
        padding: 12px 14px;
        border-radius: 14px;
        background: rgba(255, 255, 255, 0.06);
      }
      .tile b {
        font-size: 22px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        letter-spacing: -0.01em;
      }
      .tile span {
        font-size: 12.5px;
        color: var(--mx-sub);
      }
      .bars {
        position: relative;
        display: grid;
        align-items: end;
        gap: 2px;
        height: 120px;
        padding-top: 18px;
        border-bottom: 1px solid var(--mx-line);
      }
      .bar {
        position: relative;
        height: 100%;
        display: flex;
        align-items: flex-end;
        cursor: default;
      }
      .bar i {
        display: block;
        width: 100%;
        min-height: 2px;
        border-radius: 4px 4px 0 0;
        background: var(--mx-accent);
        opacity: 0.85;
        transition:
          opacity 0.15s,
          height calc(var(--mx-t) * 0.4s) var(--mx-ease);
      }
      .bar.empty i {
        background: rgba(255, 255, 255, 0.18);
      }
      .bars.hovering .bar:not(.on) i {
        opacity: 0.4;
      }
      .tip {
        position: absolute;
        top: -2px;
        transform: translateX(-50%);
        padding: 3px 8px;
        border-radius: 8px;
        font-size: 12px;
        white-space: nowrap;
        background: rgba(34, 34, 42, 0.98);
        border: 1px solid var(--mx-line);
        pointer-events: none;
        z-index: 1;
      }
      .axis {
        display: flex;
        justify-content: space-between;
        margin-top: 4px;
        font-size: 11.5px;
        color: var(--mx-sub);
      }
      .ratings {
        display: grid;
        gap: 6px;
      }
      .rating-row {
        display: grid;
        grid-template-columns: 3.2em minmax(0, 1fr) 3.4em;
        align-items: center;
        gap: 10px;
        font-size: 13px;
      }
      .rating-row .label {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        color: var(--mx-sub);
        font-variant-numeric: tabular-nums;
      }
      .rating-row .label .ic {
        width: 13px;
        height: 13px;
        color: var(--mx-accent);
      }
      .rating-row .track {
        height: 10px;
      }
      .rating-row .track i {
        display: block;
        height: 100%;
        min-width: 2px;
        border-radius: 0 4px 4px 0;
        background: var(--mx-accent);
        opacity: 0.85;
      }
      .rating-row .count {
        text-align: right;
        font-variant-numeric: tabular-nums;
        color: var(--mx-sub);
      }
      ol {
        list-style: none;
        margin: 0;
        padding: 0;
        display: grid;
        gap: 2px;
      }
      li {
        display: grid;
        grid-template-columns: 1.6em minmax(0, 1fr) auto;
        gap: 10px;
        align-items: center;
        padding: 6px 0;
        font-size: 14px;
      }
      li .pos {
        color: var(--mx-sub);
        font-variant-numeric: tabular-nums;
        text-align: right;
      }
      li .text {
        min-width: 0;
        display: grid;
      }
      li .text span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      li .by {
        font-size: 12.5px;
        color: var(--mx-sub);
      }
      li .value {
        font-size: 12.5px;
        color: var(--mx-sub);
        font-variant-numeric: tabular-nums;
      }
      .head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      p {
        margin: 0;
      }
    `]}connectedCallback(){super.connectedCallback(),this._stats||this._load()}async _load(){if(!(!this.hass||this._loading)){this._loading=!0;try{this._stats=await this.hass.callWS({type:"cloudless_mixtape/statistics"}),this._failed=!1}catch{this._failed=!0}finally{this._loading=!1}}}updated(){!this._stats&&!this._failed&&this.hass&&this._load()}render(){let e=x(this.hass),t=this._stats;if(!t)return this._failed?r`<p class="sub">${e("not_ready")}</p>`:r`<div class="stats-skeleton" aria-busy="true">
        <div class="tiles-sk">${Array.from({length:5},()=>r`<b></b>`)}</div>
        <b class="wide"></b>
        <b class="wide"></b>
      </div>`;let s=n=>n.toLocaleString(this.hass?.language),i=Math.round(t.seconds/3600);return r`
      <div class="group">
        <div class="head">
          <h3>${e("stats_overview")}</h3>
          <button class="pill quiet" @click=${()=>this._load()}><span>${e("refresh")}</span></button>
        </div>
        <div class="tiles">
          ${this._tile(s(t.songs),e("stats_songs"),0)} ${this._tile(s(t.rated),e("stats_rated"),1)}
          ${this._tile(s(t.favorites),e("stats_favorites"),2)} ${this._tile(s(t.plays),e("stats_plays"),3)}
          ${this._tile(s(i),e("stats_hours"),4)}
        </div>
      </div>
      <div class="group">
        <h3>${e("stats_days")}</h3>
        ${this._renderDays(e,t.days)}
      </div>
      <div class="group">
        <h3>${e("stats_ratings")}</h3>
        ${this._renderRatings(e,t.ratings)}
      </div>
      ${this._renderList(e("stats_top_month"),t.top_month,n=>e("stats_times",{n:n.plays}))}
      ${this._renderList(e("stats_top_ever"),t.top_ever,n=>e("stats_times",{n:n.plays}))}
      ${this._renderList(e("stats_forgotten"),t.forgotten,n=>this._date(n.last_played),e("stats_forgotten_hint"))}
    `}_tile(e,t,s){return r`<div class="tile" style="--i:${s}"><b>${e}</b><span>${t}</span></div>`}_renderDays(e,t){let s=Math.max(1,...t),i=this._hover?.chart==="days"?this._hover.index:null,n=a=>{let l=t.length-1-a;return l===0?e("stats_today"):l===1?e("stats_yesterday"):e("stats_days_ago",{n:l})};return t.some(Boolean)?r`<div>
      <div
        class="bars ${i!==null?"hovering":""}"
        style="grid-template-columns: repeat(${t.length}, minmax(0, 1fr))"
        @pointerleave=${()=>this._hover=null}
      >
        ${t.map((a,l)=>r`<div
              class="bar ${a?"":"empty"} ${i===l?"on":""}"
              aria-label="${n(l)}: ${e("stats_day_plays",{n:a})}"
              @pointerenter=${()=>this._hover={chart:"days",index:l}}
            >
              <i style="height:${a/s*100}%;--i:${l}"></i>
            </div>`)}
        ${i!==null?r`<span class="tip" style="left:${(i+.5)/t.length*100}%">
              ${n(i)}: ${e("stats_day_plays",{n:t[i]})}
            </span>`:p}
      </div>
      <div class="axis"><span>${n(0)}</span><span>${e("stats_today")}</span></div>
    </div>`:r`<p class="sub">${e("stats_empty")}</p>`}_renderRatings(e,t){let s=Math.max(1,...t);return t.some(Boolean)?r`<div class="ratings">
      ${[5,4,3,2,1].map((i,n)=>r`<div class="rating-row">
            <span class="label">${i}${u("star")}</span>
            <span class="track"><i style="width:${t[i]/s*100}%;--i:${n}"></i></span>
            <span class="count">${t[i].toLocaleString(this.hass?.language)}</span>
          </div>`)}
    </div>`:r`<p class="sub">${e("stats_empty")}</p>`}_renderList(e,t,s,i){return t.length?r`<div class="group">
      <h3>${e}</h3>
      ${i?r`<p class="sub">${i}</p>`:p}
      <ol>
        ${t.map((n,a)=>r`<li class="mx-row-in" style="--i:${a}">
              <span class="pos">${a+1}</span>
              <span class="text"><span>${n.title}</span><span class="by">${n.artists.join(", ")}</span></span>
              <span class="value">${s(n)}</span>
            </li>`)}
      </ol>
    </div>`:p}_date(e){return e?new Date(e*1e3).toLocaleDateString(this.hass?.language,{day:"numeric",month:"short",year:"numeric"}):""}};h([w({attribute:!1})],rt.prototype,"hass",2),h([g()],rt.prototype,"_stats",2),h([g()],rt.prototype,"_failed",2),h([g()],rt.prototype,"_hover",2);customElements.get("cloudless-mixtape-stats")||customElements.define("cloudless-mixtape-stats",rt);var yo=50,we=class extends T{constructor(){super(...arguments);this.snapshot=null;this._provider=null;this._items=null;this._total=0;this._more=!1;this._loading=!1;this._missing={};this._key="";this._stamp=null}static{this.styles=[z,I,E`
      :host {
        display: grid;
        gap: 10px;
        color: var(--mx-text);
      }
      p {
        margin: 0;
      }
      .segmented {
        flex-wrap: wrap;
      }
      .songs {
        display: grid;
        gap: 2px;
        margin: 0 -8px;
      }
      .line {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 6px 8px;
      }
      .art {
        flex: none;
        width: 44px;
        height: 44px;
        border-radius: 8px;
        object-fit: cover;
        background: rgba(255, 255, 255, 0.08);
        display: grid;
        place-items: center;
      }
      .art .ic {
        width: 20px;
        height: 20px;
        opacity: 0.5;
      }
      .text {
        flex: 1;
        min-width: 0;
        display: grid;
      }
      .text span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .name {
        font-size: 14.5px;
        font-weight: 550;
      }
      .by,
      .where {
        font-size: 12.5px;
        color: var(--mx-sub);
      }
      .more {
        justify-self: center;
      }
    `]}updated(){let e=this.snapshot,t=e?`${e.profile?.id??""}|${e.settings?.library_mode??""}`:"";this.hass&&t!==this._stamp&&(this._stamp=t,this._reload())}_reload(){this._key="",this._page(0)}async _page(e){if(!this.hass)return;let t=this._provider,s=t??"";if(e===0)this._key=s;else if(s!==this._key)return;this._loading=!0;try{let i=await this.hass.callWS({type:"cloudless_mixtape/unavailable",provider:t,limit:yo,offset:e});if(s!==this._key)return;this._items=e?[...this._items??[],...i.items]:i.items,this._total=i.total,this._more=i.more,this._missing=i.missing??{},this.dispatchEvent(new CustomEvent("mx-unavailable",{detail:{nowhere:i.nowhere}}))}catch(i){s===this._key&&(this._items=this._items??[]),this._fail(i)}finally{s===this._key&&(this._loading=!1)}}render(){let e=x(this.hass),t=this._items,s=this._provider,i=Object.entries(this._missing).filter(([a,l])=>l>0||a===s).map(([a])=>a),n=s?ie(e,s):"";return r`
      ${i.length?r`<div class="segmented" role="group" aria-label=${e("unav_filter")}>
            ${this._segment(e("unav_nowhere"),null)} ${i.map(a=>this._segment(e("unav_missing",{service:ie(e,a)}),a))}
          </div>`:p}
      ${s?p:r`<p class="sub">${e("unav_nowhere_note")}</p>`}
      ${t?t.length?r`<p class="sub">${e("former_count",{n:this._total.toLocaleString(this.hass?.language)})}</p>
              <div class="songs">
                ${D(t,a=>a.song_id,(a,l)=>this._renderSong(e,a,l))}
              </div>
              ${this._more?r`<button class="pill more" ?disabled=${this._loading} @click=${()=>this._page(t.length)}>
                    <span>${e(this._loading?"loading":"load_more")}</span>
                  </button>`:p}`:r`<p class="sub mx-fade-in">${s?e("unav_none_missing",{service:n}):e("unav_none_nowhere")}</p>`:r`<div class="songs" aria-busy="true">
            ${Array.from({length:3},()=>r`<div class="skeleton"><i></i><span><b></b><b></b></span></div>`)}
          </div>`}
    `}_segment(e,t){let s=this._provider===t;return r`<button class=${s?"on":""} aria-pressed=${s?"true":"false"} @click=${()=>this._choose(t)}>${e}</button>`}_renderSong(e,t,s){let i=t.services.map(n=>ie(e,n));return r`<div class="line mx-row-in" style="--i:${s}">
      ${t.image?r`<img class="art" src=${t.image} alt="" loading="lazy" draggable="false" />`:r`<span class="art">${u("music")}</span>`}
      <span class="text">
        <span class="name">${t.title}</span>
        <span class="by">${t.artists.join(", ")}</span>
        <span class="where">${i.length?e("unav_at",{services:i.join(", ")}):e("unav_at_none")}</span>
      </span>
    </div>`}_choose(e){e!==this._provider&&(this._provider=e,this._items=null,this._reload())}_fail(e){this._toast(x(this.hass)("failed",{detail:e?.message??String(e)}))}_toast(e){this.dispatchEvent(new CustomEvent("mx-toast",{detail:{text:e},bubbles:!0,composed:!0}))}};h([w({attribute:!1})],we.prototype,"hass",2),h([w({attribute:!1})],we.prototype,"snapshot",2),h([g()],we.prototype,"_provider",2),h([g()],we.prototype,"_items",2),h([g()],we.prototype,"_total",2),h([g()],we.prototype,"_more",2),h([g()],we.prototype,"_loading",2),h([g()],we.prototype,"_missing",2);customElements.get("cloudless-mixtape-unavailable")||customElements.define("cloudless-mixtape-unavailable",we);var xo=["profile","stats","history","rating","tags","follow","discover","library","versions","open","former","unavailable","transfer","controls","display","notify","party","lights","app","profiles","rights","ma"],wo=["none","edits","all"],ha=640,ua="stats",_a=null;function $o(d){return d>=100?"threshold_100":d<=60?"threshold_60":"threshold_80"}function mi(d){return{rating_mode:d.rating_mode,favorite_threshold:d.favorite_threshold,half_stars:d.half_stars}}var N=class extends T{constructor(){super(...arguments);this.snapshot=null;this.config={};this._page=_a;this._wide=!1;this._navHeight=0;this._dir=1;this._inner=!1;this._moved=!1;this._overviewTop=0;this._draft=null;this._changes=null;this._busy=!1;this._prefs=K();this._profiles=null;this._users=null;this._name=null;this._copySource=null;this._deleting=null;this._signingOut=!1;this._grouping=null;this._shown={};this._openOrigin="";this._auto=null;this._oldLibrary=0;this._mixtapeLibrary=0;this._mode=null;this._nowhere=0;this._autoLoaded=!1;this._nowhereFor=null;this._profilesFor=null;this._onInner=e=>{e.stopPropagation(),this._inner=e.detail.open;let t=this._scroller();t&&(t.scrollTop=0)};this._measure=()=>{let e=this.getBoundingClientRect().width;e>0&&(this._wide=e>=ha);let t=this._scroller();if(!t)return;let s=getComputedStyle(t);this._navHeight=Math.max(0,t.clientHeight-parseFloat(s.paddingTop)-parseFloat(s.paddingBottom))};this._onLibraryMode=e=>{let t=e.detail;this._oldLibrary=t.old_library??0,this._mixtapeLibrary=t.mixtape_library??0,this._mode=t.mode};this._onOpenQuestions=e=>{e.stopPropagation(),this._openOrigin=e.detail.origin,this._go("open")};this._signOut=async()=>{this._busy=!0;try{await this.hass?.mixtape_app?.sign_out()}finally{this._busy=!1,this._signingOut=!1}}}static{this.styles=[z,I,E`
      :host {
        display: block;
        color: var(--mx-text);
      }
      p {
        margin: 0;
      }

      /* ---------- overview ---------- */
      .split {
        display: grid;
        grid-template-columns: minmax(230px, 34%) minmax(0, 1fr);
        gap: 0 24px;
        align-items: start;
      }
      .split > nav {
        position: sticky;
        top: 0;
        max-height: var(--mx-nav-h, none);
        overflow-y: auto;
        overscroll-behavior: contain;
        scrollbar-width: thin;
        /* Room for the marked entry, which reaches a little past the text on both sides */
        margin-left: -8px;
        padding: 0 14px 0 8px;
        border-right: 1px solid var(--mx-line);
      }
      .section {
        display: grid;
        gap: 2px;
        padding: 12px 0 4px;
      }
      .section h3 {
        padding-bottom: 4px;
      }
      .me,
      .nav-entry {
        display: flex;
        align-items: center;
        gap: 12px;
        width: calc(100% + 16px);
        margin: 0 -8px;
        padding: 6px 8px;
        border-radius: 12px;
        text-align: left;
        transition: background-color 0.15s;
      }
      .nav-entry {
        min-height: 52px;
      }
      .me {
        padding: 10px 8px;
        background: rgba(255, 255, 255, 0.05);
      }
      .me:hover,
      .me:focus-visible,
      .nav-entry:hover,
      .nav-entry:focus-visible {
        background: rgba(255, 255, 255, 0.08);
      }
      .me.on,
      .nav-entry.on {
        background: rgba(255, 255, 255, 0.12);
      }
      .nav-entry > .ic:first-child {
        flex: none;
        width: 22px;
        height: 22px;
        color: var(--mx-sub);
      }
      .nav-entry.on > .ic:first-child {
        color: var(--mx-accent);
      }
      .avatar {
        flex: none;
        width: 44px;
        height: 44px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        font-size: 18px;
        font-weight: 700;
        background: var(--mx-accent);
        color: var(--mx-on-accent);
      }
      .text {
        flex: 1;
        min-width: 0;
        display: grid;
      }
      .text span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .text .by {
        font-size: 12.5px;
        color: var(--mx-sub);
      }
      .text .by.warn {
        color: var(--mx-danger, #ff6b6b);
      }
      .me .name {
        font-size: 16px;
        font-weight: 600;
      }
      .count {
        flex: none;
        min-width: 22px;
        height: 22px;
        padding: 0 7px;
        border-radius: 999px;
        display: grid;
        place-items: center;
        font-size: 12px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        background: var(--mx-accent);
        color: var(--mx-on-accent);
      }
      .device {
        display: flex;
        align-items: center;
        gap: 12px;
        margin: 8px 0 0;
        padding: 8px 0;
      }
      .device > .ic {
        flex: none;
        width: 22px;
        height: 22px;
        color: var(--mx-accent);
      }
      .device select {
        flex: 0 1 auto;
        max-width: 50%;
      }
      .ic.go {
        flex: none;
        width: 20px;
        height: 20px;
        color: var(--mx-sub);
        transform: rotate(-90deg);
      }
      .split .ic.go {
        display: none;
      }

      /* ---------- page ---------- */
      .page-head {
        display: grid;
        gap: 6px;
        padding-bottom: 14px;
      }
      .back {
        justify-self: start;
        display: inline-flex;
        align-items: center;
        gap: 2px;
        min-height: 36px;
        margin-left: -8px;
        padding-right: 10px;
        font-size: 14px;
        font-weight: 600;
        color: var(--mx-sub);
      }
      .back:hover,
      .back:focus-visible {
        color: var(--mx-text);
      }
      h2 {
        margin: 0;
        font-size: 21px;
        font-weight: 700;
        line-height: 1.2;
      }
      .page-body {
        display: grid;
      }

      /* ---------- inside the pages ---------- */
      .group-inner {
        display: grid;
        gap: 10px;
        padding-top: 4px;
      }
      .name-row {
        display: flex;
        gap: 8px;
        align-items: center;
      }
      .name-row input {
        flex: 1;
        min-width: 0;
      }
      .row select {
        max-width: 55%;
      }
      .token {
        font-variant-numeric: tabular-nums;
        font-weight: 600;
      }
      .token.soon {
        color: var(--mx-danger, #ff6b6b);
      }
      .entry {
        display: flex;
        align-items: center;
        gap: 10px;
        min-height: 40px;
      }
      .entry > .ic {
        width: 22px;
        height: 22px;
        color: var(--mx-sub);
      }
      .icon-btn {
        width: 40px;
        height: 40px;
        display: grid;
        place-items: center;
        border-radius: 50%;
        color: var(--mx-sub);
      }
      .icon-btn:hover,
      .icon-btn:focus-visible {
        color: var(--mx-text);
        background: rgba(255, 255, 255, 0.08);
      }
      .icon-btn .ic {
        width: 20px;
        height: 20px;
      }
      .segmented.grouping {
        display: flex;
        width: 100%;
      }
      .segmented.grouping button {
        flex: 1 1 auto;
        min-width: 0;
        padding: 0 10px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .fold-entry {
        width: 100%;
        padding: 6px 0;
        text-align: left;
        border-radius: 10px;
      }
      .fold-entry .text .by {
        white-space: normal;
      }
      .fold-entry > .ic:last-child {
        width: 20px;
        height: 20px;
        transition: transform 0.2s;
      }
      .fold-entry > .ic.turned {
        transform: rotate(180deg);
      }
      .part {
        padding: 2px 0 12px;
      }
    `]}render(){let e=x(this.hass);if(!this.snapshot?.settings)return r`<p class="sub">${e("not_ready")}</p>`;let t=this._sections(e),s=new Set(t.flatMap(c=>c.entries.map(_=>_.page)));this.snapshot.profile&&s.add("profile");let i=this._page&&s.has(this._page)?this._page:null,n=`--mx-dir:${this._dir}`,a=this._moved?"mx-pane-in":"";if(!this._wide)return oe(i??"overview",r`<div class=${a} style=${n}>${i?this._renderPage(e,i,!0):this._renderOverview(e,t,null)}</div>`);let l=i??ua;return r`<div class="split" style=${this._navHeight?`--mx-nav-h:${this._navHeight}px`:""}>
      <nav aria-label=${e("settings")}>${this._renderOverview(e,t,l)}</nav>
      ${oe(l,r`<section class=${a} style=${n}>${this._renderPage(e,l,!1)}</section>`)}
    </div>`}_sections(e){let t=this.snapshot,s=t.settings,i=!!this.hass?.user?.is_admin,n=this.hass?.mixtape_app,a=t.open_items??0,l=t.tags?.length??0,c=s.library_mode??this._mode,_=s.rating_mode==="stars"?[e("mode_stars"),e("set_rating_from",{value:e($o(s.favorite_threshold))}),s.half_stars?e("half_stars"):""].filter(Boolean).join(" \xB7 "):e("mode_heart"),m=this._grouping??s.grouping??"all",v=[{heading:e("set_group_insights"),entries:[{page:"stats",symbol:"chart",title:e("stats"),summary:e("set_stats_hint")},{page:"history",symbol:"undo",title:e("view_history"),summary:e("set_history_hint")}]},{heading:e("set_group_music"),entries:[{page:"rating",symbol:s.rating_mode==="stars"?"star":"heart",title:e("set_rating"),summary:_},{page:"tags",symbol:"tag",title:e("tags"),summary:l===0?e("set_tags_none"):l===1?e("set_tags_one"):e("set_tags_count",{n:l})},{page:"follow",symbol:"bell",title:e("follow_title"),summary:e("set_follow_hint")},{page:"discover",symbol:"search",title:e("set_discover"),summary:e("set_discover_hint")},{page:"library",symbol:"music",title:e("lib_heading"),summary:e(c==="mixtape"?"set_lib_mixtape":"set_lib_ma")},{page:"versions",symbol:"split",title:e("versions_heading"),summary:e(`grouping_${m}`)}]},{heading:e("set_group_care"),entries:[{page:"open",symbol:"merge",title:e("open_items"),summary:e(a?"set_open_waiting":"set_open_none"),count:a},{page:"former",symbol:"libRemove",title:e("former"),summary:e("set_former_hint")},...c==="mixtape"||this._nowhere>0?[{page:"unavailable",symbol:"block",title:e("unav_title"),summary:e("set_unav_hint"),count:this._nowhere}]:[],{page:"transfer",symbol:"swap",title:e("set_transfer"),summary:i&&this._auto?.enabled?e("set_transfer_auto"):e("set_transfer_hint")}]},{heading:e("set_group_general"),entries:[{page:"controls",symbol:"select",title:e("prefs"),summary:e("set_controls_hint")},{page:"display",symbol:"devTablet",title:e("set_display"),summary:ca(e)},{page:"notify",symbol:"bell",title:e("set_notify"),summary:e("set_notify_hint")},{page:"party",symbol:"party",title:e("party_settings"),summary:e("party_settings_hint")},...this.snapshot?.players.some(b=>b.light_show!==void 0)?[{page:"lights",symbol:"bulb",title:e("lights"),summary:e("lights_settings_hint")}]:[],...n?[{page:"app",symbol:"phone",title:e("app_title"),summary:[n.user,n.ha_url.replace(/^https?:\/\//,"")].filter(Boolean).join(" \xB7 ")}]:[]]}];if(i){let b=[{page:"profiles",symbol:"people",title:e("profiles_admin"),summary:e("set_profiles_hint")},{page:"rights",symbol:"check",title:e("rights"),summary:e("rights_hint")}],f=t.token_expires;if(f){let $=Math.floor((f-Date.now()/1e3)/86400);b.push({page:"ma",symbol:"link",title:e("token_title"),summary:`${e("token_valid_until")} ${this._date(f)}`,warn:$<30})}v.push({heading:e("set_group_admin"),entries:b})}return v}_renderOverview(e,t,s){let i=this.snapshot?.profile;return r`
      ${i?r`<button class="me ${s==="profile"?"on":""}" aria-current=${s==="profile"?"page":"false"} @click=${()=>this._go("profile")}>
            <span class="avatar" aria-hidden="true">${(i.name.trim()[0]??"?").toUpperCase()}</span>
            <span class="text">
              <span class="name">${i.name}</span>
              <span class="by">${e(i.main?"main_badge":"set_profile_own")}</span>
            </span>
            ${u("chevron","go")}
          </button>`:p}
      ${this._renderDevice(e)}
      ${t.map(n=>r`<div class="section">
          <h3>${n.heading}</h3>
          ${n.entries.map(a=>this._renderEntry(a,s))}
        </div>`)}
    `}_renderDevice(e){if(this.hass?.mixtape_app)return p;let t=this._prefs.device_player;return r`<label class="device">
      ${u("devTablet")}
      <span class="text">
        <span>${e("this_device")}</span>
        <span class="by">${e("set_device_hint")}</span>
      </span>
      <select aria-label=${e("this_device")} @change=${s=>le("device_player",s.target.value||null)}>
        <option value="" ?selected=${!t}>${e("set_device_auto")}</option>
        ${(this.snapshot?.players??[]).filter(s=>s.entity_id).map(s=>r`<option value=${s.entity_id} ?selected=${t===s.entity_id}>${s.name}</option>`)}
      </select>
    </label>`}_renderEntry(e,t){let s=e.page===t;return r`<button class="nav-entry ${s?"on":""}" data-page=${e.page} aria-current=${s?"page":"false"} @click=${()=>this._go(e.page)}>
      ${u(e.symbol)}
      <span class="text">
        <span>${e.title}</span>
        ${e.summary?r`<span class="by ${e.warn?"warn":""}">${e.summary}</span>`:p}
      </span>
      ${e.count?r`<span class="count" aria-label=${String(e.count)}>${e.count.toLocaleString(this.hass?.language)}</span>`:p}
      ${u("chevron","go")}
    </button>`}_go(e){let t=this._page??(this._wide?ua:null);if(e===t)return;let s=n=>n===null?-1:xo.indexOf(n);this._dir=s(e)>=s(t)?1:-1;let i=this._scroller();i&&!this._wide&&t===null&&(this._overviewTop=i.scrollTop),this._moved=!0,this._inner=!1,this._page=e,_a=e,this.updateComplete.then(()=>{i&&(i.scrollTop=!this._wide&&e===null?this._overviewTop:0)})}_scroller(){return this.closest(".panel-body")}_renderPage(e,t,s){let[i,n,a]=this._pageParts(e,t);return r`<div class="page-head" ?hidden=${this._inner}>
        ${s?r`<button class="back" @click=${()=>this._go(null)}>${u("back")}${e("settings")}</button>`:p}
        <h2>${i}</h2>
        ${n?r`<p class="sub">${n}</p>`:p}
      </div>
      <div class="page-body">${a}</div>`}_pageParts(e,t){let s=!!this.hass?.user?.is_admin;switch(t){case"profile":return[e("profile"),"",this._renderProfile(e)];case"stats":return[e("stats"),"",r`<cloudless-mixtape-stats .hass=${this.hass}></cloudless-mixtape-stats>`];case"history":return[e("view_history"),"",r`<cloudless-mixtape-history-days .hass=${this.hass}></cloudless-mixtape-history-days>
            <cloudless-mixtape-history .hass=${this.hass} .snapshot=${this.snapshot}></cloudless-mixtape-history>`];case"discover":return[e("set_discover"),e("disc_page_hint"),r`<cloudless-mixtape-discover-prefs .hass=${this.hass}></cloudless-mixtape-discover-prefs>`];case"display":return[e("set_display"),e("disp_page_hint"),r`<cloudless-mixtape-display-prefs .hass=${this.hass} .config=${this.config}></cloudless-mixtape-display-prefs>`];case"notify":return[e("set_notify"),e("notify_page_hint"),r`<cloudless-mixtape-notify-prefs .hass=${this.hass}></cloudless-mixtape-notify-prefs>`];case"rating":return[e("set_rating"),"",this._renderRating(e)];case"library":return[e("lib_heading"),"",this._renderLibrary()];case"versions":return[e("versions_heading"),"",this._renderVersions(e)];case"unavailable":return[e("unav_title"),e("unav_hint"),r`<cloudless-mixtape-unavailable
            .hass=${this.hass}
            .snapshot=${this.snapshot}
            @mx-unavailable=${i=>this._nowhere=i.detail.nowhere}
          ></cloudless-mixtape-unavailable>`];case"transfer":return[e("set_transfer"),"",this._renderTransfer(e,s)];case"open":return[e("open_items"),e("open_items_hint"),r`<cloudless-mixtape-open-items
            .hass=${this.hass}
            .count=${this.snapshot?.open_items??0}
            .settings=${this.snapshot?.settings}
            .origin=${this._openOrigin}
            @mx-open-filter=${i=>this._openOrigin=i.detail.origin}
          ></cloudless-mixtape-open-items>`];case"tags":return[e("tags"),e("tags_hint"),r`<cloudless-mixtape-tag-manager .hass=${this.hass} .tags=${this.snapshot?.tags} @mx-subpage=${this._onInner}></cloudless-mixtape-tag-manager>`];case"follow":return[e("follow_title"),e("follow_hint"),r`<cloudless-mixtape-follow .hass=${this.hass} .snapshot=${this.snapshot}></cloudless-mixtape-follow>`];case"former":return[e("former"),e("former_hint"),r`<cloudless-mixtape-former
            .hass=${this.hass}
            .snapshot=${this.snapshot}
            .oldLibrary=${this._oldLibrary}
            .mixtapeLibrary=${this._mixtapeLibrary}
          ></cloudless-mixtape-former>`];case"controls":return[e("prefs"),e("set_controls_profile"),this._renderPrefs(e)];case"app":return[e("app_title"),"",this._renderApp(e)];case"profiles":return[e("profiles_admin"),"",this._renderAdmin(e)];case"party":return[e("party_settings"),e("party_page_hint"),r`<cloudless-mixtape-party-prefs .hass=${this.hass}></cloudless-mixtape-party-prefs>`];case"lights":return[e("lights"),e("lights_page_hint"),r`<cloudless-mixtape-lights-prefs .hass=${this.hass}></cloudless-mixtape-lights-prefs>`];case"rights":return[e("rights"),e("rights_page_hint"),r`<cloudless-mixtape-rights .hass=${this.hass} .profiles=${this._profiles??[]}></cloudless-mixtape-rights>`];case"ma":return[e("token_title"),"",this._renderToken(e)]}}_renderRating(e){let t=this.snapshot.settings,s=this._draft??t,i=JSON.stringify(mi(s))!==JSON.stringify(mi(t)),n=this.snapshot?.profile;return r`<div class="group">
      <div class="row">
        <span>${e("rating_mode")}</span>
        <div class="segmented">
          ${["heart","stars"].map(a=>r`<button class=${s.rating_mode===a?"on":""} @click=${()=>this._set({rating_mode:a})}>
                ${e(`mode_${a}`)}
              </button>`)}
        </div>
      </div>
      ${s.rating_mode==="stars"?r`<div class="row">
              <span>${e("threshold")}</span>
              <div class="segmented">
                ${[60,80,100].map(a=>r`<button
                      class=${s.favorite_threshold===a?"on":""}
                      aria-label=${e(`threshold_${a}`)}
                      @click=${()=>this._set({favorite_threshold:a})}
                    >
                      ${e("stars_short",{n:a/20})}
                    </button>`)}
              </div>
            </div>
            <div class="row">
              <span>${e("half_stars")}</span>
              <button
                class="switch ${s.half_stars?"on":""}"
                role="switch"
                aria-checked=${s.half_stars?"true":"false"}
                aria-label=${e("half_stars")}
                @click=${()=>this._set({half_stars:!s.half_stars})}
              ></button>
            </div>`:p}
      ${n?r`<p class="sub">${e("rating_profile_hint",{name:n.name})}</p>`:p}
      <cloudless-mixtape-fold
        .open=${i}
        .content=${()=>r`<div class="group-inner">
          <p class="sub">${this._changes===null?"\u2026":this._changes?e("changes",{n:this._changes}):e("changes_none")}</p>
          <div class="chips">
            <button class="pill primary" ?disabled=${this._busy||this._changes===null} @click=${this._apply}>${e("apply")}</button>
            <button class="pill quiet" @click=${()=>this._draft=null}>${e("cancel")}</button>
          </div>
        </div>`}
      ></cloudless-mixtape-fold>
    </div>`}_renderLibrary(){let e=(this.snapshot?.settings.library_mode??this._mode)==="mixtape";return r`<div class="group">
      <cloudless-mixtape-library-mode
        .hass=${this.hass}
        .snapshot=${this.snapshot}
        .profiles=${this._profiles}
        @mx-library-mode=${this._onLibraryMode}
      ></cloudless-mixtape-library-mode>
      ${e?r`<cloudless-mixtape-sources .hass=${this.hass} .snapshot=${this.snapshot} .profiles=${this._profiles}></cloudless-mixtape-sources>`:p}
    </div>`}_renderVersions(e){let t=this._grouping??this.snapshot?.settings.grouping??"all";return r`<div class="group">
      <div class="field">
        <div class="head"><span>${e("grouping")}</span></div>
        <div class="segmented grouping" role="radiogroup" aria-label=${e("grouping")}>
          ${wo.map(s=>r`<button
                role="radio"
                aria-checked=${t===s?"true":"false"}
                class=${t===s?"on":""}
                ?disabled=${this._busy}
                @click=${()=>this._setGrouping(s)}
              >
                ${e(`grouping_${s}`)}
              </button>`)}
        </div>
      </div>
      <p class="sub">${e(`grouping_hint_${t}`)}</p>
      <p class="sub">${e("set_versions_open")}</p>
    </div>`}_renderTransfer(e,t){let s=this._auto;return r`<div class="group">
      ${this._foldEntry("import","upload",e("lib_import"),e("lib_import_hint"))}
      <cloudless-mixtape-fold
        .open=${!!this._shown.import}
        .content=${()=>r`<div class="part">
          <cloudless-mixtape-import .hass=${this.hass} .settings=${this.snapshot?.settings} @mx-open-questions=${this._onOpenQuestions}></cloudless-mixtape-import>
        </div>`}
      ></cloudless-mixtape-fold>
      ${this._foldEntry("export","download",e("export"),e("lib_export_hint"))}
      <cloudless-mixtape-fold
        .open=${!!this._shown.export}
        .content=${()=>r`<div class="part"><cloudless-mixtape-export .hass=${this.hass}></cloudless-mixtape-export></div>`}
      ></cloudless-mixtape-fold>
      ${t?r`${this._foldEntry("auto","clock",e("lib_auto"),s?e(s.enabled?"lib_auto_on":"lib_auto_off"):"")}
            <cloudless-mixtape-fold
              .open=${!!this._shown.auto}
              .content=${()=>r`<div class="part">
                <cloudless-mixtape-auto-export .hass=${this.hass} @mx-auto-export=${i=>this._auto=i.detail}></cloudless-mixtape-auto-export>
              </div>`}
            ></cloudless-mixtape-fold>`:p}
    </div>`}_foldEntry(e,t,s,i,n=0){let a=!!this._shown[e];return r`<button class="entry fold-entry" data-part=${e} aria-expanded=${a?"true":"false"} @click=${()=>this._shown={...this._shown,[e]:!a}}>
      ${u(t)}
      <span class="text">
        <span>${s}</span>
        ${i?r`<span class="by">${i}</span>`:p}
      </span>
      ${n?r`<span class="count" aria-label=${String(n)}>${n.toLocaleString(this.hass?.language)}</span>`:p}
      ${u("chevron",a?"turned":"")}
    </button>`}async _setGrouping(e){if(!this.hass)return;let t=x(this.hass),s=this._grouping;this._grouping=e;try{await this.hass.callWS({type:"cloudless_mixtape/settings/grouping",level:e}),this._toast(t("applied"))}catch(i){this._grouping=s,this._toast(t("failed",{detail:i?.message??String(i)}))}}_renderApp(e){let t=this.hass?.mixtape_app;return t?r`<div class="group">
      <div class="row"><span>${e("app_signed_in")}</span><span>${t.user??"?"}</span></div>
      <div class="row"><span>${e("app_server")}</span><span>${t.ha_url.replace(/^https?:\/\//,"")}</span></div>
      <div class="row"><span>${e("app_device")}</span><span>${t.device_name}</span></div>
      ${t.set_buffer_minutes?this._renderBuffer(e,t):p}
      ${t.set_pause_minutes?this._renderPauseConnection(e,t):p}
      <cloudless-mixtape-fold
        .open=${this._signingOut}
        .content=${()=>r`<div class="group-inner">
          <p>${e("app_sign_out_question")}</p>
          <div class="chips">
            <button class="pill danger" ?disabled=${this._busy} @click=${this._signOut}>${e("app_sign_out")}</button>
            <button class="pill quiet" @click=${()=>this._signingOut=!1}>${e("cancel")}</button>
          </div>
        </div>`}
      ></cloudless-mixtape-fold>
      ${this._signingOut?p:r`<div class="chips"><button class="pill quiet" @click=${()=>this._signingOut=!0}>${e("app_sign_out")}</button></div>`}
    </div>`:p}_renderBuffer(e,t){let s=()=>{let n=Math.round(Number(this._buffer));this._buffer=void 0,Number.isFinite(n)&&n>=1&&n!==t.buffer_minutes&&t.set_buffer_minutes?.(n)},i=t.stored_minutes;return r`<div class="row">
        <span>${e("app_buffer")}</span>
        <input
          type="number"
          min="1"
          inputmode="numeric"
          aria-label=${e("app_buffer")}
          .value=${String(this._buffer??t.buffer_minutes??30)}
          @input=${n=>this._buffer=n.target.value}
          @change=${s}
          @keydown=${n=>n.key==="Enter"&&s()}
        />
      </div>
      <p class="sub">
        ${e("app_buffer_hint")}${i?r` ${e("app_buffer_stored",{n:Math.round(i)})}`:p}
      </p>`}_renderPauseConnection(e,t){let s=t.pause_minutes??30;return r`<div class="row">
        <span>${e("app_pause_connection")}</span>
        <select
          aria-label=${e("app_pause_connection")}
          @change=${i=>void t.set_pause_minutes?.(Number(i.target.value))}
        >
          ${[5,15,30,60,0].map(i=>r`<option value=${i} ?selected=${s===i}>
                ${i?e("app_pause_minutes",{n:i}):e("app_pause_always")}
              </option>`)}
        </select>
      </div>
      <p class="sub">${e("app_pause_connection_hint")}</p>`}_renderToken(e){let t=this.snapshot?.token_expires;if(!t)return p;let s=Math.floor((t-Date.now()/1e3)/86400),i=s<30;return r`<div class="group">
      <div class="row">
        <span>${e("token_valid_until")}</span>
        <span class="token ${i?"soon":""}">${this._date(t)}</span>
      </div>
      ${i?r`<p class="sub">${e(s<0?"token_expired":"token_soon",{n:Math.max(s,0)})}</p>`:p}
    </div>`}_date(e){return new Date(e*1e3).toLocaleDateString(this.hass?.language,{day:"numeric",month:"long",year:"numeric"})}_renderProfile(e){let t=this.snapshot?.profile;if(!t)return p;let s=this._name??t.name,i=(this._profiles??[]).filter(a=>a.id!==t.id),n=this._copySource??i.find(a=>a.main)?.id??i[0]?.id??null;return r`<div class="group">
        <div class="name-row">
          <input
            type="text"
            maxlength="60"
            aria-label=${e("profile_name")}
            .value=${s}
            @input=${a=>this._name=a.target.value}
            @keydown=${a=>a.key==="Enter"&&this._rename(t.id,s)}
          />
          <button class="pill" ?disabled=${!s.trim()||s.trim()===t.name} @click=${()=>this._rename(t.id,s)}>
            ${e("save")}
          </button>
        </div>
        <p class="sub">${e(t.main?"profile_hint_main":"profile_hint_own")}</p>
      </div>
      ${!t.main&&i.length?r`<div class="group">
            <h3>${e("copy_library")}</h3>
            <p class="sub">${e("copy_library_hint")}</p>
            <div class="row">
              <span>${e("copy_from")}</span>
              <select @change=${a=>this._copySource=Number(a.target.value)}>
                ${i.map(a=>r`<option value=${a.id} ?selected=${a.id===n}>${a.name}</option>`)}
              </select>
            </div>
            <div class="chips">
              <button class="pill" ?disabled=${this._busy||n===null} @click=${()=>this._copy(n,!1)}>${e("copy_all")}</button>
              <button class="pill" ?disabled=${this._busy||n===null} @click=${()=>this._copy(n,!0)}>
                ${u("heart")}<span>${e("copy_favorites")}</span>
              </button>
            </div>
          </div>`:p}`}_renderAdmin(e){let t=this._profiles,s=this._users;if(!t||!s)return r`<p class="sub">…</p>`;let i=(this.snapshot?.players??[]).filter(l=>l.available||l.entity_id),n=l=>t.find(c=>c.default_players?.includes(l))?.id??null,a=t.find(l=>l.main);return r`<div class="group">
        <h3>${e("people")}</h3>
        <p class="sub">${e("people_hint")}</p>
        ${s.map(l=>r`<div class="row">
            <span>${l.name}</span>
            <select @change=${c=>this._assign(l,c.target.value)}>
              ${l.profile===null?r`<option value="" selected>${e("not_used_yet")}</option>`:p}
              ${t.map(c=>r`<option value=${c.id} ?selected=${c.id===l.profile}>${c.name}</option>`)}
              <option value="new">${e("own_new_profile")}</option>
            </select>
          </div>`)}
      </div>
      <div class="group">
        <h3>${e("profiles_list")}</h3>
        ${t.map(l=>r`<div class="entry">
            ${u("account")}
            <span class="text">
              <span>${l.name}</span>
              <span class="by"
                >${[l.main?e("main_badge"):"",(l.users??[]).map(c=>c.name).join(", ")||(l.main?"":e("not_used_yet"))].filter(Boolean).join(" \xB7 ")}</span
              >
            </span>
            ${l.main?p:r`<button class="icon-btn" aria-label=${e("delete")} title=${e("delete")} @click=${()=>this._deleting=l}>${u("trash")}</button>`}
          </div>`)}
        <cloudless-mixtape-fold
          .open=${!!this._deleting}
          .content=${()=>r`<div class="group-inner">
            <p>${e("delete_profile_question",{name:this._deleting?.name??""})}</p>
            <div class="chips">
              <button class="pill danger" ?disabled=${this._busy} @click=${this._delete}>${u("trash")}<span>${e("delete")}</span></button>
              <button class="pill quiet" @click=${()=>this._deleting=null}>${e("cancel")}</button>
            </div>
          </div>`}
        ></cloudless-mixtape-fold>
      </div>
      ${i.length?r`<div class="group">
            <h3>${e("player_defaults")}</h3>
            <p class="sub">${e("player_defaults_hint")}</p>
            ${i.map(l=>r`<div class="row">
                <span>${l.name}</span>
                <select @change=${c=>this._playerDefault(l.player_id,c.target.value)}>
                  ${t.map(c=>r`<option value=${c.id} ?selected=${(n(l.player_id)??a?.id)===c.id}>${c.name}</option>`)}
                </select>
              </div>`)}
          </div>`:p}`}_renderPrefs(e){let t=this._prefs;return r`<div class="group">
      <div class="row">
        <span>${e("pref_confirm_remove")}</span>
        <button
          class="switch ${t.confirm_library_remove?"on":""}"
          role="switch"
          aria-checked=${t.confirm_library_remove?"true":"false"}
          aria-label=${e("pref_confirm_remove")}
          @click=${()=>le("confirm_library_remove",!t.confirm_library_remove)}
        ></button>
      </div>
      <div class="row">
        <span>${e("pref_swipe_right")}</span>
        <select aria-label=${e("pref_swipe_right")} @change=${s=>le("library_swipe_right",s.target.value)}>
          ${["end","next"].map(s=>r`<option value=${s} ?selected=${t.library_swipe_right===s}>${e(s==="end"?"add_end":"play_next")}</option>`)}
        </select>
      </div>
      <div class="row">
        <span>${e("pref_library_tap")}</span>
        <select aria-label=${e("pref_library_tap")} @change=${s=>le("library_tap",s.target.value)}>
          ${["actions","play","from","next","end"].map(s=>r`<option value=${s} ?selected=${t.library_tap===s}>${e(`pref_tap_${s}`)}</option>`)}
        </select>
      </div>
      <div class="row">
        <span>${e("pref_confirm_replace")}</span>
        <button
          class="switch ${t.confirm_replace?"on":""}"
          role="switch"
          aria-checked=${t.confirm_replace?"true":"false"}
          aria-label=${e("pref_confirm_replace")}
          @click=${()=>le("confirm_replace",!t.confirm_replace)}
        ></button>
      </div>
      <div class="row">
        <span>${e("pref_start_tab")}</span>
        <select aria-label=${e("pref_start_tab")} @change=${s=>le("start_tab",s.target.value)}>
          ${["queue","library","mix","last"].map(s=>r`<option value=${s} ?selected=${t.start_tab===s}>${e(s==="last"?"pref_start_last":s)}</option>`)}
        </select>
      </div>
      <div class="row">
        <span>${e("pref_script")}</span>
        <select aria-label=${e("pref_script")} @change=${s=>le("script",s.target.value)}>
          ${["original","latin","both"].map(s=>r`<option value=${s} ?selected=${t.script===s}>${e(`pref_script_${s}`)}</option>`)}
        </select>
      </div>
      <p class="sub">${e("pref_script_hint")}</p>
      <div class="row">
        <span>${e("pref_room_headings")}</span>
        <button
          class="switch ${t.room_headings?"on":""}"
          role="switch"
          aria-checked=${t.room_headings?"true":"false"}
          aria-label=${e("pref_room_headings")}
          @click=${()=>le("room_headings",!t.room_headings)}
        ></button>
      </div>
    </div>`}connectedCallback(){super.connectedCallback(),this._stopPrefs=Oe(()=>this._prefs=K());let e=this.parentElement?.getBoundingClientRect().width??0;e>0&&(this._wide=e>=ha),this._resize=new ResizeObserver(this._measure),this._resize.observe(this);let t=this._scroller();t&&this._resize.observe(t)}disconnectedCallback(){super.disconnectedCallback(),this._stopPrefs?.(),this._resize?.disconnect()}willUpdate(){this._grouping&&this._grouping===this.snapshot?.settings.grouping&&(this._grouping=null)}updated(){this.hass?.user?.is_admin&&!this._autoLoaded&&(this._autoLoaded=!0,this.hass.callWS({type:"cloudless_mixtape/export/auto"}).then(n=>this._auto=this._auto??n).catch(()=>{}));let e=this.snapshot,t=e?.profile?`${e.profile.id}|${e.settings?.library_mode??""}`:null;this.hass&&t!==null&&t!==this._nowhereFor&&(this._nowhereFor=t,this.hass.callWS({type:"cloudless_mixtape/unavailable",limit:1}).then(n=>this._nowhere=n.nowhere??0).catch(()=>{}));let s=this.snapshot?.profile,i=s?`${s.id}|${s.name}`:null;this.hass&&i!==null&&i!==this._profilesFor&&(this._profilesFor=i,this._loadProfiles())}async _loadProfiles(){if(this.hass)try{this._profiles=await this.hass.callWS({type:"cloudless_mixtape/profiles"}),this._users=this.hass.user?.is_admin?await this.hass.callWS({type:"cloudless_mixtape/profiles/users"}):null}catch{this._profiles=this._profiles??[]}}async _rename(e,t){let s=x(this.hass),i=t.trim();if(i)try{await this.hass.callWS({type:"cloudless_mixtape/profiles/rename",target:e,name:i}),this._name=null,this._toast(s("profile_saved")),this._loadProfiles()}catch(n){this._toast(s("failed",{detail:n?.message??String(n)}))}}async _copy(e,t){let s=x(this.hass);this._busy=!0;try{let i=await this.hass.callWS({type:"cloudless_mixtape/profiles/copy_library",source:e,favorites_only:t});this._toast(s("copied",{n:i.songs.toLocaleString(this.hass?.language)}))}catch(i){this._toast(s("failed",{detail:i?.message??String(i)}))}finally{this._busy=!1}}async _assign(e,t){if(!t)return;let s=x(this.hass);try{this._profiles=await this.hass.callWS({type:"cloudless_mixtape/profiles/assign",user_id:e.user_id,target:t==="new"?null:Number(t)}),this._users=await this.hass.callWS({type:"cloudless_mixtape/profiles/users"}),this._toast(s("profile_saved"))}catch(i){this._toast(s("failed",{detail:i?.message??String(i)})),this._loadProfiles()}}async _delete(){let e=this._deleting;if(!e||!this.hass)return;let t=x(this.hass);this._busy=!0;try{this._profiles=await this.hass.callWS({type:"cloudless_mixtape/profiles/delete",target:e.id}),this._users=await this.hass.callWS({type:"cloudless_mixtape/profiles/users"}),this._deleting=null,this._toast(t("deleted_profile",{name:e.name}))}catch(s){this._toast(t("failed",{detail:s?.message??String(s)}))}finally{this._busy=!1}}async _playerDefault(e,t){let s=x(this.hass),i=this._profiles??[],n=Number(t);try{await this.hass.callWS({type:"cloudless_mixtape/profiles/player_default",player_id:e,target:i.find(a=>a.id===n)?.main?null:n}),this._toast(s("profile_saved")),this._loadProfiles()}catch(a){this._toast(s("failed",{detail:a?.message??String(a)}))}}async _set(e){let t={...this._draft??this.snapshot.settings,...e};this._draft=t,this._changes=null;try{let s=await this.hass.callWS({type:"cloudless_mixtape/settings/preview",rating_mode:t.rating_mode,favorite_threshold:t.favorite_threshold});this._draft===t&&(this._changes=s.changes)}catch{this._draft===t&&(this._changes=0)}}async _apply(){let e=this._draft;if(!e||!this.hass)return;let t=x(this.hass);this._busy=!0;try{await this.hass.callWS({type:"cloudless_mixtape/settings/set",...mi(e)}),this._draft=null,this._toast(t("applied"))}catch(s){this._toast(t("failed",{detail:s?.message??String(s)}))}finally{this._busy=!1}}_toast(e){this.dispatchEvent(new CustomEvent("mx-toast",{detail:{text:e},bubbles:!0,composed:!0}))}};h([w({attribute:!1})],N.prototype,"hass",2),h([w({attribute:!1})],N.prototype,"snapshot",2),h([w({attribute:!1})],N.prototype,"config",2),h([g()],N.prototype,"_page",2),h([g()],N.prototype,"_wide",2),h([g()],N.prototype,"_navHeight",2),h([g()],N.prototype,"_inner",2),h([g()],N.prototype,"_draft",2),h([g()],N.prototype,"_changes",2),h([g()],N.prototype,"_busy",2),h([g()],N.prototype,"_prefs",2),h([g()],N.prototype,"_profiles",2),h([g()],N.prototype,"_users",2),h([g()],N.prototype,"_name",2),h([g()],N.prototype,"_copySource",2),h([g()],N.prototype,"_deleting",2),h([g()],N.prototype,"_signingOut",2),h([g()],N.prototype,"_buffer",2),h([g()],N.prototype,"_grouping",2),h([g()],N.prototype,"_shown",2),h([g()],N.prototype,"_openOrigin",2),h([g()],N.prototype,"_auto",2),h([g()],N.prototype,"_oldLibrary",2),h([g()],N.prototype,"_mixtapeLibrary",2),h([g()],N.prototype,"_mode",2),h([g()],N.prototype,"_nowhere",2);customElements.get("cloudless-mixtape-settings")||customElements.define("cloudless-mixtape-settings",N);var ma=E`
  :host {
    display: block;
    container-type: inline-size;
    --mx-accent: hsl(252 85% 76%);
    --mx-on-accent: #14141a;
    --mx-text: #fff;
    --mx-sub: rgba(255, 255, 255, 0.72);
    --mx-line: rgba(255, 255, 255, 0.12);
  }
  :host([dialog]) {
    height: 100%;
  }
  .root {
    position: relative;
    /* Room for the phone's status and gesture bars inside the Mixtape app: the backdrop shows
       behind them, the controls stay clear of them. Unset everywhere else. */
    box-sizing: border-box;
    padding-top: var(--mixtape-inset-top, 0px);
    padding-bottom: var(--mixtape-inset-bottom, 0px);
    overflow: hidden;
    /* clip, not hidden: nothing may scroll the blurred backdrop into view */
    overflow: clip;
    isolation: isolate;
    background: #101014;
    color: var(--mx-text);
    font-family: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, "Roboto", system-ui, sans-serif));
    line-height: 1.3;
    user-select: none;
    -webkit-user-select: none;
    --mx-t: var(--mx-motion, 1);
    --mx-ease: cubic-bezier(0.2, 0.8, 0.2, 1);
    /* The colour of a new cover flows in instead of switching */
    transition: --mx-accent calc(var(--mx-t) * 0.9s) ease;
  }
  .offline-note {
    position: absolute;
    top: calc(var(--mixtape-inset-top, 0px) + 6px);
    left: 50%;
    transform: translateX(-50%);
    z-index: 6;
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px 12px;
    border-radius: 999px;
    background: rgba(16, 16, 20, 0.78);
    color: var(--mx-sub);
    font-size: 12.5px;
    white-space: nowrap;
    pointer-events: none;
  }
  .offline-note .ic {
    width: 16px;
    height: 16px;
  }
  .backdrop {
    position: absolute;
    inset: -12%;
    z-index: -1;
    background-size: cover;
    background-position: center;
    filter: blur(48px) saturate(1.4) brightness(0.36);
    transform: scale(1.1);
    transition: background-image calc(var(--mx-t) * 0.9s) ease;
  }
  .idle .backdrop {
    inset: 0;
    transform: none;
    filter: none;
    background:
      radial-gradient(120% 90% at 0% 0%, color-mix(in srgb, var(--mx-accent) 45%, transparent), transparent 60%),
      radial-gradient(100% 90% at 100% 100%, color-mix(in srgb, var(--mx-accent) 25%, #3a1d5c), transparent 65%), #121218;
  }
  .stage-box {
    position: relative;
    aspect-ratio: 1 / 1;
    min-width: 0;
    min-height: 0;
  }
  .stage {
    position: absolute;
    inset: 0;
    overflow: hidden;
    overflow: clip;
    container-type: size;
  }

  /* ---------- sizes ---------- */
  .t-large {
    display: grid;
    grid-template-columns: minmax(280px, 44%) minmax(0, 1fr);
    height: clamp(440px, 58cqw, 620px);
  }
  :host([dialog]) .t-large {
    height: 100%;
  }
  .t-large .stage-box {
    aspect-ratio: auto;
    height: 100%;
  }
  .t-large.stacked {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto minmax(0, 1fr);
    height: auto;
  }
  .t-large.stacked .stage-box {
    height: min(100cqw, 46vh);
    min-height: 300px;
  }
  .t-large.stacked .panel {
    height: 460px;
  }
  :host([dialog]) .t-large.stacked {
    height: 100%;
  }
  :host([dialog]) .t-large.stacked .panel {
    height: auto;
  }

  /* ---------- cover ---------- */
  .art,
  .art-fallback {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .art {
    object-fit: cover;
    transition:
      filter 0.5s ease,
      transform 0.6s var(--mx-ease),
      opacity calc(var(--mx-t) * 0.6s) ease;
  }
  /* A new cover fades in over the old one once it has loaded */
  .art-new {
    opacity: 0;
  }
  .art-new.loaded {
    opacity: 1;
  }
  .paused .art {
    filter: saturate(0.75) brightness(0.85);
  }
  .art-fallback {
    display: grid;
    place-items: center;
    background: linear-gradient(135deg, color-mix(in srgb, var(--mx-accent) 45%, #222), #15151b);
  }
  .art-fallback .ic {
    width: 30%;
    height: 30%;
    fill: rgba(255, 255, 255, 0.25);
  }
  .scrim {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background:
      linear-gradient(180deg, rgba(0, 0, 0, 0.72) 0%, rgba(0, 0, 0, 0.3) 24%, transparent 44%),
      linear-gradient(0deg, rgba(0, 0, 0, 0.82) 0%, rgba(0, 0, 0, 0.45) 30%, transparent 58%);
  }

  /* ---------- buttons on the cover ---------- */
  .btn {
    display: grid;
    place-items: center;
    border-radius: 50%;
    flex: none;
    transition:
      transform 0.15s ease,
      background-color 0.2s,
      color 0.2s;
  }
  button.btn:active {
    transform: scale(0.9);
  }
  .ghost {
    width: clamp(36px, 11cqmin, 44px);
    height: clamp(36px, 11cqmin, 44px);
    background: rgba(0, 0, 0, 0.32);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
  }
  .ghost .ic {
    width: 22px;
    height: 22px;
  }
  .btn.small {
    width: 40px;
    height: 40px;
  }
  .btn.small .ic {
    width: 22px;
    height: 22px;
  }

  .top {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    z-index: 3;
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: clamp(12px, 4.5cqmin, 20px) clamp(12px, 4cqmin, 18px) 6px clamp(14px, 5cqmin, 22px);
    pointer-events: none;
  }
  .top > * {
    pointer-events: auto;
  }
  .meta {
    flex: 1;
    min-width: 0;
    pointer-events: none;
  }
  .meta > button {
    pointer-events: auto;
  }
  .title {
    font-size: clamp(15px, 5.2cqmin, 23px);
    font-weight: 650;
    line-height: 1.2;
    letter-spacing: -0.01em;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-shadow: 0 1px 12px rgba(0, 0, 0, 0.4);
  }
  .artist {
    margin-top: 3px;
    font-size: clamp(12px, 3.8cqmin, 16px);
    color: var(--mx-sub);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    max-width: 100%;
    height: 28px;
    margin-top: 8px;
    padding: 0 11px;
    border-radius: 999px;
    font-size: 12.5px;
    font-weight: 600;
    background: rgba(0, 0, 0, 0.38);
    border: 1px solid var(--mx-line);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
  }
  .chip .ic {
    width: 15px;
    height: 15px;
    color: var(--mx-accent);
  }
  .chip span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .chip.paused-rotation {
    gap: 4px;
    padding-right: 4px;
    pointer-events: auto;
    position: relative;
    z-index: 3;
  }
  .chip.paused-rotation .chip-act {
    flex: none;
    height: 22px;
    padding: 0 9px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 650;
    color: var(--mx-on-accent, #111);
    background: var(--mx-accent);
  }
  .chip.paused-rotation .chip-act + .chip-act {
    color: var(--mx-text);
    background: rgba(255, 255, 255, 0.14);
  }
  .chip.paused-rotation .chip-x {
    flex: none;
    display: grid;
    place-items: center;
    width: 22px;
    height: 22px;
    border-radius: 50%;
  }
  .chip.paused-rotation .chip-x .ic {
    width: 14px;
    height: 14px;
    color: var(--mx-sub);
  }
  .lib-add {
    flex: none;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 32px;
    margin-left: auto;
    padding: 0 12px 0 10px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 600;
    background: rgba(0, 0, 0, 0.38);
    border: 1px solid var(--mx-line);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    transition: transform calc(var(--mx-t) * 0.15s) var(--mx-ease);
  }
  .lib-add:active {
    transform: scale(0.94);
  }
  .lib-add.small {
    width: 32px;
    padding: 0;
    justify-content: center;
  }
  .lib-add .ic {
    width: 18px;
    height: 18px;
    color: var(--mx-accent);
  }
  .top-actions {
    flex: none;
    display: flex;
    gap: 8px;
  }
  /* Where the title would hardly fit, starting a light show is left to the menu */
  @container (max-width: 345px) {
    .top-actions .lamp:not(.on) {
      display: none;
    }
  }

  .tap {
    position: absolute;
    inset: 0;
    z-index: 1;
    touch-action: pan-y;
  }

  .bottom {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 2;
    display: grid;
    gap: clamp(2px, 1.4cqmin, 8px);
    padding: 0 clamp(12px, 4.5cqmin, 22px) clamp(10px, 4cqmin, 20px);
  }
  /* Nothing in the bottom part may make it wider than the card, however long a title is */
  .bottom {
    grid-template-columns: minmax(0, 1fr);
  }
  .bottom > * {
    min-width: 0;
  }
  .rate-row .rating {
    flex: none;
  }
  .rate-row .next-up {
    flex: 0 1 auto;
    max-width: 55%;
  }
  .rate-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    min-height: 36px;
  }
  .rating {
    margin-left: -6px;
    --mx-rating-size: clamp(22px, 6.4cqmin, 28px);
    --mx-rating-hit: clamp(32px, 9.6cqmin, 42px);
    --mx-rating-gap: 0px;
  }
  .next-up {
    min-width: 0;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
    height: 30px;
    padding: 0 10px;
    border-radius: 999px;
    font-size: 12.5px;
    background: rgba(0, 0, 0, 0.36);
    border: 1px solid var(--mx-line);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
  }
  .next-up .ic {
    width: 16px;
    height: 16px;
  }
  .next-text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .count {
    flex: none;
    min-width: 18px;
    height: 18px;
    padding: 0 5px;
    border-radius: 9px;
    font-size: 11px;
    font-weight: 700;
    line-height: 18px;
    text-align: center;
    background: #fff;
    color: #111;
  }
  @container (max-width: 300px) {
    .next-text {
      display: none;
    }
  }

  .progress,
  .volume {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .volume .btn.small {
    margin-left: -9px;
    width: 36px;
    height: 36px;
  }
  .time {
    flex: none;
    min-width: 34px;
    font-size: 11.5px;
    font-variant-numeric: tabular-nums;
    color: var(--mx-sub);
  }
  .time:last-child {
    text-align: right;
  }
  .bar {
    flex: 1;
    height: 28px;
    display: flex;
    align-items: center;
    cursor: pointer;
    touch-action: none;
  }
  .track {
    width: 100%;
    height: 4px;
    border-radius: 2px;
    background: rgba(255, 255, 255, 0.26);
    overflow: hidden;
  }
  .fill {
    height: 100%;
    background: var(--mx-accent);
    border-radius: 2px;
  }

  .controls {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    max-width: 440px;
    margin: 0 auto;
  }
  .play {
    width: clamp(52px, 17cqmin, 72px);
    height: clamp(52px, 17cqmin, 72px);
    background: #fff;
    color: #111;
  }
  .play .ic {
    width: 46%;
    height: 46%;
  }
  .skip {
    width: clamp(42px, 13cqmin, 54px);
    height: clamp(42px, 13cqmin, 54px);
  }
  .skip .ic {
    width: 62%;
    height: 62%;
  }
  .side {
    width: clamp(38px, 11cqmin, 46px);
    height: clamp(38px, 11cqmin, 46px);
    touch-action: manipulation;
  }
  .side .ic {
    width: 54%;
    height: 54%;
  }
  .side.on {
    background: var(--mx-accent);
    color: var(--mx-on-accent);
  }

  /* ---------- mini and icon ---------- */
  .mini-box,
  .idle-box {
    position: absolute;
    inset: 0;
    z-index: 2;
    display: grid;
    place-items: center;
  }
  .t-mini .play {
    width: 46cqmin;
    height: 46cqmin;
    max-width: 72px;
    max-height: 72px;
  }
  .t-mini .top {
    padding: 6px;
  }
  .t-mini .ghost {
    width: 28px;
    height: 28px;
  }
  .t-mini .ghost .ic {
    width: 16px;
    height: 16px;
  }
  .icon-only {
    display: grid;
    place-items: center;
    width: 100%;
    min-height: 48px;
    aspect-ratio: 1 / 1;
    max-height: 96px;
    color: var(--primary-text-color, inherit);
  }
  .icon-only .ic {
    width: 28px;
    height: 28px;
  }

  /* ---------- nothing plays ---------- */
  .idle-box {
    align-content: safe center;
    gap: 12px;
    padding: 56px 16px 16px;
    text-align: center;
    overflow-y: auto;
    scrollbar-width: none;
  }
  .idle-icon {
    width: clamp(36px, 16cqmin, 64px);
    height: clamp(36px, 16cqmin, 64px);
    opacity: 0.4;
  }
  .idle-text {
    font-size: clamp(14px, 4.6cqmin, 18px);
    color: var(--mx-sub);
  }
  .chips.center {
    justify-content: center;
  }
  @container (max-height: 300px) {
    .idle-box .chips {
      display: none;
    }
  }

  /* ---------- under the cover, medium size ---------- */
  .below {
    display: grid;
    gap: 2px;
    padding: 12px 12px 12px;
  }
  .below-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 6px 4px;
  }
  .more {
    justify-self: start;
    padding: 6px;
    font-size: 13px;
    color: var(--mx-sub);
  }

  /* ---------- panel ---------- */
  .panel {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr);
    min-width: 0;
    min-height: 0;
    background: rgba(16, 16, 20, 0.5);
  }
  .tabs {
    display: flex;
    gap: 4px;
    padding: 10px 14px 0;
    border-bottom: 1px solid var(--mx-line);
  }
  :host([dialog]) .tabs {
    padding-right: 14px;
  }
  .tabs button {
    position: relative;
    min-height: 44px;
    padding: 0 12px;
    font-size: 14.5px;
    font-weight: 600;
    color: var(--mx-sub);
  }
  .tabs button.on {
    color: var(--mx-text);
  }
  /* Something waits in the settings: open questions */
  .tabs .tab-dot {
    position: absolute;
    top: 9px;
    right: 3px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--mx-accent);
    box-shadow: 0 0 0 2px var(--mx-bg, #101014);
  }
  .tabs .tab-ic,
  .tabs .tab-short {
    display: none;
  }
  /* Narrow: an app-like navigation with icon and short label, all tabs in view */
  @container (max-width: 560px) {
    .tabs {
      gap: 0;
      padding: 4px 4px 0;
    }
    .tabs button {
      flex: 1 1 0;
      min-width: 0;
      display: grid;
      justify-items: center;
      gap: 2px;
      min-height: 52px;
      padding: 4px 2px 6px;
      font-size: 11px;
      font-weight: 600;
    }
    .tabs .tab-ic {
      display: block;
      width: 22px;
      height: 22px;
    }
    .tabs .tab-dot {
      top: 5px;
      right: auto;
      left: calc(50% + 7px);
    }
    .tabs .tab-label {
      display: none;
    }
    .tabs .tab-short {
      display: block;
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .tabs button.on::after {
      left: 22%;
      right: 22%;
    }
  }
  .tabs button.on::after {
    content: "";
    position: absolute;
    left: 10px;
    right: 10px;
    bottom: -1px;
    height: 3px;
    border-radius: 3px 3px 0 0;
    background: var(--mx-accent);
  }
  .panel-body {
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 16px 18px 24px;
    scrollbar-width: thin;
    scrollbar-color: rgba(255, 255, 255, 0.25) transparent;
  }
  .panel-body p {
    margin: 0;
  }

  /* ---------- queue ---------- */
  .queue {
    display: grid;
    gap: 2px;
    margin: 0 -8px;
  }
  .queue h3 {
    padding: 12px 8px 6px;
  }
  .queue h3:first-child {
    padding-top: 0;
  }
  .queue > p {
    padding: 10px 8px 0;
  }
  .q-row {
    border-radius: 12px;
  }
  .q-row.open {
    --mx-swipe-bg: rgba(255, 255, 255, 0.08);
  }
  .q-main {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    padding: 6px 8px;
    text-align: left;
    border-radius: 12px;
  }
  .q-art {
    flex: none;
    width: 44px;
    height: 44px;
    border-radius: 8px;
    object-fit: cover;
    background: rgba(255, 255, 255, 0.08);
    display: grid;
    place-items: center;
  }
  .q-art .ic {
    width: 20px;
    height: 20px;
    opacity: 0.5;
  }
  .q-text {
    flex: 1;
    min-width: 0;
    display: grid;
  }
  .q-title,
  .q-artist {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .q-title {
    font-size: 14.5px;
    font-weight: 550;
  }
  .q-artist {
    font-size: 13px;
    color: var(--mx-sub);
  }
  .mark {
    flex: none;
    display: inline-flex;
    align-items: center;
    gap: 3px;
    font-size: 12.5px;
    font-variant-numeric: tabular-nums;
    color: var(--mx-sub);
  }
  .mark .ic {
    width: 14px;
    height: 14px;
    color: var(--mx-accent);
  }
  .q-time {
    flex: none;
    min-width: 32px;
    text-align: right;
    font-size: 12.5px;
    font-variant-numeric: tabular-nums;
    color: var(--mx-sub);
  }
  .q-actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 0 6px 6px 8px;
  }
  .q-actions cloudless-mixtape-rating {
    --mx-rating-size: 22px;
    --mx-rating-hit: 36px;
    --mx-rating-gap: 0px;
    margin-left: -6px;
  }
  .q-buttons {
    display: flex;
    gap: 2px;
  }

  .q-main {
    touch-action: pan-y;
  }
  .q-line {
    display: flex;
    align-items: center;
  }
  .q-line .q-main {
    flex: 1;
    min-width: 0;
  }
  .q-grip {
    flex: none;
    display: grid;
    place-items: center;
    width: 34px;
    height: 44px;
    color: var(--mx-sub);
    opacity: 0.55;
    cursor: grab;
    touch-action: none;
    transition: opacity 0.15s;
  }
  .q-grip:hover {
    opacity: 1;
  }
  .q-grip .ic {
    width: 20px;
    height: 20px;
    fill: currentColor;
  }
  .q-row {
    -webkit-user-select: none;
    user-select: none;
  }
  .q-row.shifting {
    transition: transform calc(var(--mx-t) * 0.22s) cubic-bezier(0.2, 0.8, 0.2, 1);
  }
  .q-row.dragging-row {
    position: relative;
    z-index: 5;
    cursor: grabbing;
    --mx-swipe-bg: color-mix(in srgb, var(--mx-accent) 14%, #26262e);
    box-shadow:
      0 14px 30px rgba(0, 0, 0, 0.5),
      0 0 0 1px color-mix(in srgb, var(--mx-accent) 40%, transparent);
  }
  .q-row.dragging-row[data-becomes]::after {
    content: "→ " attr(data-becomes);
    position: absolute;
    z-index: 3;
    top: 50%;
    right: 44px;
    transform: translateY(-50%);
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 11.5px;
    font-weight: 700;
    color: var(--mx-on-accent, #14141a);
    background: var(--mx-accent);
    animation: mx-pop calc(var(--mx-t) * 0.22s) ease-out both;
  }
  @keyframes mx-pop {
    from {
      opacity: 0;
      transform: translateY(-50%) scale(0.8);
    }
  }
  .queue h3 {
    transition:
      color 0.2s,
      text-shadow 0.2s;
  }
  .queue h3.drop-target {
    color: var(--mx-accent);
    text-shadow: 0 0 12px color-mix(in srgb, var(--mx-accent) 60%, transparent);
  }
  .q-passed {
    opacity: 0.5;
  }
  .q-passed .q-main {
    cursor: default;
  }
  .q-passed .q-art {
    filter: grayscale(1);
  }
  .q-passed .q-artist {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .q-passed .q-artist .ic {
    width: 14px;
    height: 14px;
  }
  .q-passed .q-artist span {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  cloudless-mixtape-swipe[removed] .q-title,
  cloudless-mixtape-swipe[removed] .q-artist {
    text-decoration: line-through;
    text-decoration-color: rgba(255, 255, 255, 0.5);
  }
  .q-inline {
    flex: none;
    display: flex;
    align-items: center;
    padding-right: 4px;
  }
  .q-inline .btn.small {
    color: var(--mx-sub);
    transition:
      color 0.15s,
      background-color 0.15s;
  }
  .q-inline .btn.small:hover,
  .q-inline .btn.small:focus-visible {
    color: var(--mx-text);
    background: rgba(255, 255, 255, 0.08);
  }
  .btn.small.rated {
    color: var(--mx-accent);
  }
  .rate-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 36px;
    padding: 0 12px 0 8px;
    border-radius: 999px;
    font-size: 13.5px;
    font-weight: 600;
    color: var(--mx-sub);
    background: rgba(255, 255, 255, 0.06);
  }
  .rate-btn .ic {
    width: 20px;
    height: 20px;
  }
  .rate-btn.rated {
    color: var(--mx-text);
  }
  .rate-btn.rated .ic {
    color: var(--mx-accent);
  }

  /* ---------- rating window ---------- */
  .rate-sheet {
    display: grid;
    justify-items: center;
    gap: 10px;
    padding: 6px 0 8px;
    text-align: center;
  }
  .rate-art {
    width: 104px;
    height: 104px;
    border-radius: 14px;
    object-fit: cover;
    background: rgba(255, 255, 255, 0.08);
    display: grid;
    place-items: center;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
    animation: mx-pop-in calc(var(--mx-t) * 0.36s) var(--mx-ease) both;
  }
  .rate-art .ic {
    width: 36px;
    height: 36px;
    opacity: 0.5;
  }
  .rate-text {
    display: grid;
    gap: 2px;
    max-width: 100%;
  }
  .rate-text b {
    font-size: 16px;
  }
  .rate-big {
    --mx-rating-size: 34px;
    --mx-rating-hit: 50px;
    --mx-rating-gap: 0px;
    margin-top: 4px;
  }
  .name-row {
    display: flex;
    gap: 8px;
    padding: 2px 8px 10px;
  }
  .radio-source {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px 14px;
    font-size: 14px;
  }
  .radio-when {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    padding-bottom: 4px;
  }
  .radio-when .pill {
    flex: 1 1 auto;
    justify-content: center;
  }
  .name-row input {
    flex: 1;
    min-width: 0;
  }
  @keyframes mx-pop-in {
    from {
      transform: scale(0.85);
      opacity: 0;
    }
  }

  /* ---------- devices ---------- */
  .devices {
    display: grid;
    gap: 8px;
  }
  .device {
    display: grid;
    grid-template-columns: minmax(90px, 38%) minmax(0, 1fr) auto;
    align-items: center;
    gap: 8px;
    min-height: 52px;
    padding: 4px 8px 4px 14px;
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid transparent;
    transition:
      background-color calc(var(--mx-t) * 0.25s),
      border-color calc(var(--mx-t) * 0.25s),
      opacity calc(var(--mx-t) * 0.25s);
  }
  .device.hero {
    grid-template-columns: minmax(0, 1fr) auto;
    row-gap: 0;
    padding: 10px 8px 6px 14px;
    border-color: var(--mx-accent);
    background: color-mix(in srgb, var(--mx-accent) 18%, rgba(255, 255, 255, 0.06));
  }
  .device.hero .device-name {
    font-size: 17px;
    font-weight: 700;
  }
  .device.hero .sub {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .hero-volume {
    grid-column: 1 / -1;
    padding-right: 6px;
  }
  .block-head {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 8px;
    padding: 10px 8px 4px 14px;
  }
  .block-label {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 11.5px;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--mx-accent);
  }
  .block-label .ic {
    width: 14px;
    height: 14px;
  }
  .block-title {
    display: grid;
    min-width: 0;
  }
  .block-song {
    font-size: 16px;
    font-weight: 700;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .block-title .sub {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .block-name {
    padding: 6px 14px 0;
    font-size: 13px;
    font-weight: 600;
    color: var(--mx-sub);
  }
  .device-group.single .block-name:last-child {
    padding-bottom: 12px;
  }
  .device-group.single .hero-volume {
    padding: 0 14px 6px;
  }
  .device-group.self {
    background: color-mix(in srgb, var(--mx-accent) 12%, rgba(255, 255, 255, 0.08));
  }
  .device-group .device.hero {
    border: 0;
    background: color-mix(in srgb, var(--mx-accent) 18%, transparent);
  }
  .device.here {
    min-height: 60px;
    border-color: var(--mx-accent);
    background: color-mix(in srgb, var(--mx-accent) 18%, rgba(255, 255, 255, 0.06));
  }
  .device.here .device-name {
    font-size: 16.5px;
    font-weight: 700;
  }
  .device.self {
    background: color-mix(in srgb, var(--mx-accent) 16%, rgba(255, 255, 255, 0.06));
  }
  .device-group {
    display: grid;
    border-radius: 14px;
    border: 1px solid color-mix(in srgb, var(--mx-accent) 55%, transparent);
    background: rgba(255, 255, 255, 0.08);
    overflow: hidden;
  }
  .device-group .device {
    border-radius: 0;
    border: 0;
    background: transparent;
  }
  .device-group .device + .device {
    border-top: 1px solid var(--mx-line);
  }
  .device-group .device.here {
    background: color-mix(in srgb, var(--mx-accent) 18%, transparent);
  }
  .group-head {
    display: grid;
    gap: 2px;
    padding: 10px 14px 2px;
    border-bottom: 1px solid var(--mx-line);
  }
  .group-title {
    font-size: 14px;
    font-weight: 600;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .device-group .device.self {
    background: color-mix(in srgb, var(--mx-accent) 14%, transparent);
  }
  .device.gone {
    opacity: 0.5;
  }
  .device-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .device-text {
    flex: 1 1 auto;
    min-width: 0;
    display: grid;
  }
  .device-name {
    font-size: 15px;
    font-weight: 600;
  }
  .device-text .sub {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .device-actions {
    flex: none;
    display: flex;
    gap: 2px;
  }
  .device .volume {
    padding-right: 6px;
    min-height: 32px;
  }
  .device .volume .ic,
  .group-volume .ic {
    width: 20px;
    height: 20px;
    color: var(--mx-sub);
  }
  .device .volume .mute {
    all: unset;
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    margin-left: -6px;
    border-radius: 50%;
    cursor: pointer;
  }
  .device .volume .mute[aria-pressed="true"] .ic {
    color: var(--mx-accent);
  }
  .device .volume input {
    flex: 1;
    min-width: 0;
  }
  /* a slider with its value in a bubble while it is dragged */
  .slider {
    position: relative;
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    min-height: 40px;
    /* the page keeps scrolling up and down over a slider; sideways drags come to us */
    touch-action: pan-y;
    cursor: pointer;
  }
  .slider input {
    flex: 1;
    min-width: 0;
  }
  cloudless-mixtape-steady.steady {
    flex: 1;
    min-width: 0;
    min-height: 36px;
  }
  .bubble {
    position: absolute;
    bottom: calc(100% - 2px);
    left: calc(9px + (100% - 18px) * var(--p, 0) / 100);
    padding: 2px 8px;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 700;
    white-space: nowrap;
    color: var(--mx-on-accent);
    background: var(--mx-accent);
    pointer-events: none;
    opacity: 0;
    transform: translate(-50%, 4px) scale(0.7);
    transition:
      opacity calc(var(--mx-t) * 0.15s),
      transform calc(var(--mx-t) * 0.2s) var(--mx-ease);
  }
  .slider.drag .bubble {
    opacity: 1;
    transform: translate(-50%, 0) scale(1);
  }
  /* the kind of device before its name */
  .device-name .dev-ic,
  .block-name .dev-ic,
  .dev-ic {
    display: inline-block;
    width: 18px;
    height: 18px;
    margin-right: 8px;
    vertical-align: -3px;
    color: var(--mx-sub);
    flex: none;
  }
  .device.hero .dev-ic {
    width: 20px;
    height: 20px;
    color: var(--mx-text);
  }
  .device-text .dt {
    display: grid;
    min-width: 0;
  }
  .device-text.with-cover {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .dev-cover {
    flex: none;
    width: 40px;
    height: 40px;
    border-radius: 8px;
    object-fit: cover;
    background: rgba(255, 255, 255, 0.08);
  }
  .block-head.with-cover {
    grid-template-columns: auto minmax(0, 1fr) auto;
  }
  .block-name .dev-ic {
    width: 16px;
    height: 16px;
    margin-right: 6px;
  }
  /* groups that are not shown here: the same build, quieter */
  .device-group.other {
    border-color: var(--mx-line);
    background: rgba(255, 255, 255, 0.05);
  }
  .device-group.other .block-song {
    font-size: 14.5px;
  }
  .sheet-sep {
    margin: 4px 8px;
    border: 0;
    border-top: 1px solid var(--mx-line);
  }
  .sheet-sep:first-child,
  .sheet-sep + .sheet-sep,
  .sheet-sep:last-child {
    display: none;
  }
  .dev-section {
    margin: 6px 4px 0;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--mx-sub);
  }
  .chip.where b {
    font-weight: 700;
    color: var(--mx-accent);
  }
  .chip.where.idle {
    margin-top: 0;
  }
  .room-head {
    margin: 10px 4px 0;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--mx-sub);
  }
  /* kept groups */
  .saved-groups {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 10px;
  }
  .saved-group {
    display: inline-flex;
    align-items: center;
    border-radius: 999px;
    border: 1px solid var(--mx-line);
    background: rgba(255, 255, 255, 0.08);
    overflow: hidden;
    transition: border-color calc(var(--mx-t) * 0.2s);
  }
  .saved-group.on {
    border-color: var(--mx-accent);
  }
  .saved-name {
    all: unset;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 36px;
    cursor: pointer;
    font-size: 13.5px;
    font-weight: 600;
  }
  .saved-name {
    padding: 0 14px 0 12px;
    -webkit-touch-callout: none;
    user-select: none;
  }
  .saved-name .ic {
    width: 18px;
    height: 18px;
  }
  .saved-name:active {
    background: rgba(255, 255, 255, 0.08);
  }
  .device .sub.warn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    color: #ffcf70;
  }
  .device .sub.warn .ic {
    width: 15px;
    height: 15px;
  }
  .group-change {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 10px;
    margin: 2px 14px 6px;
    font-size: 13px;
    color: var(--mx-sub);
  }
  .group-change-text {
    flex: 1 1 160px;
    min-width: 0;
  }
  .group-change-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .group-change .pill {
    min-height: 32px;
    padding: 0 12px;
    font-size: 13px;
  }
  .group-warning {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 2px 14px 6px;
    padding: 6px 10px;
    border-radius: 10px;
    font-size: 13px;
    color: #ffcf70;
    background: rgba(255, 190, 70, 0.12);
  }
  .group-warning .ic {
    flex: none;
    width: 18px;
    height: 18px;
  }
  .group-sleep .pill {
    min-height: 34px;
    padding: 0 12px;
  }
  .group-sleep {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    padding: 0 14px 8px;
  }
  .group-sleep-label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-right: 4px;
    font-size: 13px;
    color: var(--mx-sub);
  }
  .group-sleep-label .ic {
    width: 18px;
    height: 18px;
  }
  .group-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    padding: 4px 14px 8px;
  }
  .member-pick {
    display: grid;
    gap: 2px;
  }
  .member-option {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 40px;
    font-size: 14px;
    cursor: pointer;
  }
  .member-option input {
    width: 18px;
    height: 18px;
    accent-color: var(--mx-accent);
  }
  .member-option .ic {
    width: 18px;
    height: 18px;
    color: var(--mx-sub);
  }
  .edit-members {
    justify-self: start;
  }
  .group-menu {
    display: grid;
    gap: 6px;
    margin-bottom: 10px;
    padding: 10px 12px;
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.06);
  }
  .group-menu .sub {
    margin: 0;
  }
  .group-name {
    display: flex;
    gap: 4px;
    align-items: center;
    padding: 4px 14px 8px;
  }
  .group-menu .group-name {
    padding: 0;
  }
  .group-name input {
    flex: 1 1 auto;
    min-width: 0;
    margin-right: 4px;
  }
  .group-name .btn.accept:not([disabled]) {
    color: var(--mx-accent);
  }
  .group-name .btn[disabled] {
    opacity: 0.35;
  }
  .group-name .btn.danger {
    color: #ff6b6b;
  }
  .device .volume {
    min-height: 40px;
    padding-right: 0;
  }
  .device-text.wide {
    grid-column: 1 / 3;
  }
  .device.two-lines {
    grid-template-columns: minmax(0, 1fr) auto;
    row-gap: 0;
    padding-top: 8px;
  }
  .device.two-lines .volume {
    grid-column: 1 / -1;
    grid-row: 2;
    padding-right: 6px;
  }
  .device.two-lines .device-text.wide {
    grid-column: 1;
  }
  .device.two-lines .sub {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .device-name {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .group-volume {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 44px;
    padding: 0 20px 6px 14px;
  }
  .group-volume + .device {
    border-top: 1px solid var(--mx-line);
  }
  .group-volume input {
    flex: 1;
    min-width: 0;
  }
  .group-label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    max-width: 42%;
    font-size: 13.5px;
    font-weight: 700;
    color: var(--mx-accent);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .group-label .ic {
    flex: none;
    color: var(--mx-accent);
  }
  .gone-toggle {
    all: unset;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 14px;
    border-radius: 12px;
    font-size: 13.5px;
    font-weight: 600;
    color: var(--mx-sub);
    cursor: pointer;
  }
  .gone-toggle .ic {
    width: 20px;
    height: 20px;
    transition: transform calc(var(--mx-t) * 0.25s) var(--mx-ease);
  }
  .gone-toggle .ic.turn {
    transform: rotate(180deg);
  }
  /* a small equalizer in front of what plays */
  .eq {
    display: inline-flex;
    align-items: flex-end;
    gap: 2px;
    width: 12px;
    height: 11px;
    margin-right: 6px;
    vertical-align: -1px;
  }
  .eq i {
    flex: 1;
    height: 100%;
    border-radius: 1px;
    background: var(--mx-accent);
    transform-origin: bottom;
    animation: mx-eq 0.9s ease-in-out infinite;
  }
  .eq i:nth-child(2) {
    animation-delay: -0.3s;
  }
  .eq i:nth-child(3) {
    animation-delay: -0.6s;
  }
  @keyframes mx-eq {
    0%,
    100% {
      transform: scaleY(0.3);
    }
    50% {
      transform: scaleY(1);
    }
  }
  .lite .eq i {
    animation: none;
    transform: scaleY(0.7);
  }
  /* ---------- tags ---------- */
  .chip.tag-mark {
    gap: 6px;
    padding: 0 10px;
    font-weight: 550;
  }
  .chip.tag-mark .dot {
    flex: none;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--tag);
  }
  .rate-tags {
    justify-self: stretch;
    margin-top: 6px;
    text-align: left;
  }
  .rate-tags::part(chips) {
    justify-content: center;
  }

  /* ---------- picking rows ---------- */
  .q-tools {
    display: flex;
    justify-content: flex-end;
    margin: -4px 0 4px;
  }
  .pick {
    flex: none;
    width: 24px;
    height: 24px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    border: 2px solid var(--mx-sub);
    transition:
      background-color 0.15s,
      border-color 0.15s;
  }
  .pick .ic {
    width: 16px;
    height: 16px;
    opacity: 0;
    transform: scale(0.4);
    transition:
      opacity 0.15s,
      transform 0.2s var(--mx-ease);
  }
  .q-row.picked {
    --mx-swipe-bg: color-mix(in srgb, var(--mx-accent) 16%, transparent);
  }
  .q-row.picked .pick {
    background: var(--mx-accent);
    border-color: var(--mx-accent);
    color: var(--mx-on-accent);
  }
  .q-row.picked .pick .ic {
    opacity: 1;
    transform: none;
  }
  .select-fold {
    position: sticky;
    bottom: 0;
    z-index: 2;
  }
  .select-bar {
    display: grid;
    gap: 8px;
    margin: 12px -6px 0;
    padding: 10px 12px;
    border-radius: 14px;
    background: rgba(34, 34, 42, 0.98);
    border: 1px solid var(--mx-line);
    box-shadow: 0 8px 28px rgba(0, 0, 0, 0.45);
    font-size: 14px;
  }
  .select-bar .sel-count {
    font-weight: 650;
  }

  @media (prefers-reduced-motion: reduce) {
    .eq i {
      animation: none;
      transform: scaleY(0.7);
    }
  }
  .tabs {
    overflow-x: auto;
    scrollbar-width: none;
  }
  @container (min-width: 561px) {
    .tabs button {
      flex: none;
    }
  }

  /* ---------- message ---------- */
  .toast {
    position: absolute;
    left: 50%;
    bottom: 14px;
    z-index: 10;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 12px;
    max-width: calc(100% - 24px);
    padding: 9px 14px;
    border-radius: 12px;
    font-size: 13.5px;
    background: rgba(32, 32, 40, 0.96);
    border: 1px solid var(--mx-line);
    box-shadow: 0 8px 28px rgba(0, 0, 0, 0.45);
  }
  .toast span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .toast button {
    flex: none;
    font-weight: 700;
    color: var(--mx-accent);
    min-height: 28px;
  }
  .toast.question {
    flex-wrap: wrap;
    justify-content: flex-end;
    width: min(420px, calc(100% - 24px));
  }
  .toast.question span {
    flex: 1 1 100%;
    white-space: normal;
  }
  .toast.question button {
    padding: 0 10px;
    border-radius: 999px;
  }
  .toast.question button.primary {
    background: var(--mx-accent);
    color: var(--mx-on-accent, #000);
  }

  /* ---------- chips under the title ---------- */
  .chips-row {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .chips-row:empty {
    display: none;
  }
  .ghost.on {
    background: var(--mx-accent);
    color: var(--mx-on-accent);
  }

  /* ---------- lyrics ---------- */
  .lyrics {
    position: absolute;
    left: clamp(14px, 5cqmin, 22px);
    right: clamp(14px, 5cqmin, 22px);
    top: calc(var(--top-h, 90px) + 4px);
    bottom: calc(var(--bot-h, 150px) + 4px);
    z-index: 2;
  }
  .lyrics-on .art {
    filter: blur(8px) brightness(0.34) saturate(1.2);
    transform: scale(1.06);
  }
  .lyrics-on .tap {
    display: none;
  }
  .lyrics-on .title {
    -webkit-line-clamp: 1;
  }

  /* ---------- suggestions after a pause, start view ---------- */
  .overlay-on .art {
    filter: blur(16px) brightness(0.3) saturate(1.2);
    transform: scale(1.08);
  }
  .overlay-on .tap,
  .overlay-on .rate-row {
    visibility: hidden;
  }
  .suggest {
    /* Between the title and the controls; the row of stars gives way */
    --room: calc(100cqh - var(--top-h, 90px) - var(--bot-h, 150px) + 36px);
    --tile: clamp(52px, calc(var(--room) - 62px), 120px);
    position: absolute;
    left: 0;
    right: 0;
    top: calc(var(--top-h, 90px) - 4px);
    z-index: 3;
    display: grid;
    gap: 6px;
    padding: 0 clamp(12px, 4.5cqmin, 22px);
  }
  .suggest .tiles {
    grid-template-columns: none;
    grid-auto-flow: column;
    grid-auto-columns: var(--tile);
    overflow-x: auto;
    scrollbar-width: none;
    padding-bottom: 2px;
  }
  .suggest .tiles::-webkit-scrollbar {
    display: none;
  }
  .suggest-head {
    justify-self: stretch;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--mx-sub);
  }
  .suggest-head .ghost {
    width: 32px;
    height: 32px;
  }
  .suggest-head .ghost .ic {
    width: 18px;
    height: 18px;
  }
  .tiles {
    justify-self: stretch;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(clamp(64px, 22cqmin, 104px), 1fr));
    gap: 10px;
    align-content: start;
    overflow: hidden;
  }
  .idle-box .tiles {
    display: flex;
    width: min(100%, 460px);
    overflow-x: auto;
    scrollbar-width: none;
    scroll-snap-type: x proximity;
  }
  .idle-box .tile {
    flex: 0 0 clamp(72px, 22cqw, 104px);
    scroll-snap-align: start;
  }
  .tile {
    display: grid;
    gap: 4px;
    min-width: 0;
    text-align: left;
  }
  .tile img,
  .tile-art {
    width: 100%;
    aspect-ratio: 1 / 1;
    border-radius: 10px;
    object-fit: cover;
    background: rgba(255, 255, 255, 0.08);
    display: grid;
    place-items: center;
  }
  .tile-art .ic {
    width: 30%;
    height: 30%;
    opacity: 0.5;
  }
  .tile-name {
    font-size: 12px;
    line-height: 1.2;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .tile:active {
    transform: scale(0.97);
  }
  @container (max-height: 420px) {
    .idle-box .tiles {
      display: none;
    }
  }

  /* ---------- sheet: the menu and its pickers ---------- */
  .sheet-wrap {
    position: absolute;
    inset: 0;
    z-index: 20;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    background: rgba(0, 0, 0, 0.45);
    animation: mx-fade 0.15s ease;
  }
  .sheet {
    width: min(100%, 520px);
    max-height: 92%;
    display: flex;
    flex-direction: column;
    border-radius: 18px 18px 0 0;
    background: rgba(28, 28, 36, 0.98);
    border: 1px solid var(--mx-line);
    border-bottom: 0;
    box-shadow: 0 -12px 40px rgba(0, 0, 0, 0.45);
    animation: mx-rise 0.2s ease;
  }
  .sheet-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 10px 8px 4px 18px;
  }
  .sheet-head b {
    font-size: 15px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .sheet-body {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 4px 14px 18px;
    display: grid;
    gap: 10px;
    align-content: start;
  }
  .sheet-body p {
    margin: 0;
  }
  .sheet-list {
    display: grid;
    gap: 2px;
  }
  .sheet-item {
    display: flex;
    align-items: center;
    gap: 14px;
    min-height: 46px;
    padding: 0 8px;
    border-radius: 12px;
    font-size: 15px;
    text-align: left;
  }
  .sheet-item:hover,
  .sheet-item:focus-visible {
    background: rgba(255, 255, 255, 0.07);
  }
  .sheet-item .ic {
    width: 22px;
    height: 22px;
    color: var(--mx-sub);
  }
  .sheet-item.on .ic {
    color: var(--mx-accent);
  }
  .sheet-item span {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .sheet-item em {
    font-style: normal;
    font-size: 13px;
    color: var(--mx-sub);
    font-variant-numeric: tabular-nums;
    margin-left: auto;
    max-width: 55%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .sheet-device {
    display: grid;
    gap: 6px;
    padding: 10px 8px;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.05);
    font-size: 15px;
    font-weight: 600;
  }
  .why {
    display: grid;
    gap: 8px;
  }
  .why-big {
    font-size: 19px;
    font-weight: 700;
  }
  .why-factors {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    gap: 6px 14px;
    padding: 10px 12px;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.05);
    font-size: 14px;
  }
  .why-factors b {
    font-variant-numeric: tabular-nums;
    text-align: right;
  }
  @keyframes mx-fade {
    from {
      opacity: 0;
    }
  }
  @keyframes mx-rise {
    from {
      transform: translateY(24px);
      opacity: 0;
    }
  }

  /* ---------- movement ---------- */
  .pane {
    min-width: 0;
  }
  .mx-meta-in {
    animation: mx-meta-in calc(var(--mx-t) * 0.45s) var(--mx-ease) both;
  }
  .artist.mx-meta-in {
    animation-delay: calc(var(--mx-t) * 70ms);
  }
  .play .ic {
    animation: mx-pop calc(var(--mx-t) * 0.3s) var(--mx-ease);
  }
  /* The stage around them takes swipes; chips that are buttons take taps */
  .chips-row > button.chip {
    pointer-events: auto;
  }
  .chips-row .chip {
    animation: mx-chip-in calc(var(--mx-t) * 0.32s) var(--mx-ease) both;
  }
  .tabs button {
    transition: color 0.2s;
  }
  .tabs button.on::after {
    animation: mx-tab-line calc(var(--mx-t) * 0.3s) var(--mx-ease) both;
  }
  .suggest {
    animation: mx-meta-in calc(var(--mx-t) * 0.4s) var(--mx-ease) both;
  }
  .toast {
    animation: mx-toast-in calc(var(--mx-t) * 0.32s) var(--mx-ease) both;
  }
  .toast.out {
    animation: mx-toast-out calc(var(--mx-t) * 0.2s) ease both;
    pointer-events: none;
  }
  .sheet-wrap {
    animation: mx-fade calc(var(--mx-t) * 0.22s) ease both;
  }
  .sheet {
    animation: mx-sheet-in calc(var(--mx-t) * 0.34s) var(--mx-ease) both;
  }
  .sheet-wrap.out {
    animation: mx-fade-out calc(var(--mx-t) * 0.23s) ease both;
    pointer-events: none;
  }
  .sheet-wrap.out .sheet {
    animation: mx-sheet-out calc(var(--mx-t) * 0.23s) cubic-bezier(0.4, 0, 1, 1) both;
  }
  @keyframes mx-meta-in {
    from {
      opacity: 0;
      transform: translateY(6px);
    }
  }
  @keyframes mx-pop {
    from {
      transform: scale(0.55);
      opacity: 0.2;
    }
  }
  @keyframes mx-chip-in {
    from {
      transform: scale(0.85);
      opacity: 0;
    }
  }
  @keyframes mx-tab-line {
    from {
      transform: scaleX(0.2);
      opacity: 0;
    }
  }
  @keyframes mx-toast-in {
    from {
      transform: translate(-50%, 16px) scale(0.96);
      opacity: 0;
    }
  }
  @keyframes mx-toast-out {
    to {
      transform: translate(-50%, 10px) scale(0.98);
      opacity: 0;
    }
  }
  @keyframes mx-fade-out {
    to {
      opacity: 0;
    }
  }
  @keyframes mx-sheet-in {
    from {
      transform: translateY(100%);
    }
  }
  @keyframes mx-sheet-out {
    to {
      transform: translateY(100%);
    }
  }

  /* ---------- narrow page: the stage folds to a bar ---------- */
  .foldable .stage-box {
    transition:
      height calc(var(--mx-t) * 0.34s) var(--mx-ease),
      min-height calc(var(--mx-t) * 0.34s) var(--mx-ease);
  }
  .foldable .stage {
    transition:
      opacity calc(var(--mx-t) * 0.22s) ease,
      transform calc(var(--mx-t) * 0.34s) var(--mx-ease);
    transform-origin: 50% 0;
  }
  .foldable.folded .stage-box {
    height: 68px;
    min-height: 0;
  }
  .foldable.folded .stage {
    opacity: 0;
    transform: scale(0.96) translateY(-12px);
    pointer-events: none;
    visibility: hidden;
    transition:
      opacity calc(var(--mx-t) * 0.18s) ease,
      transform calc(var(--mx-t) * 0.34s) var(--mx-ease),
      visibility 0s linear calc(var(--mx-t) * 0.34s);
  }
  .fold-bar {
    position: absolute;
    inset: 0;
    z-index: 4;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0 6px 0 12px;
    cursor: pointer;
    opacity: 0;
    transform: translateY(10px);
    pointer-events: none;
    background: rgba(16, 16, 20, 0.35);
    transition:
      opacity calc(var(--mx-t) * 0.24s) ease,
      transform calc(var(--mx-t) * 0.34s) var(--mx-ease);
  }
  .folded .fold-bar {
    opacity: 1;
    transform: none;
    pointer-events: auto;
    transition-delay: calc(var(--mx-t) * 0.08s);
  }
  .fold-bar:focus-visible {
    outline: 2px solid var(--mx-accent);
    outline-offset: -2px;
  }
  .fold-art {
    flex: none;
    width: 48px;
    height: 48px;
    border-radius: 8px;
    object-fit: cover;
    display: grid;
    place-items: center;
    background: rgba(255, 255, 255, 0.08);
  }
  .fold-art .ic {
    width: 22px;
    height: 22px;
    opacity: 0.6;
  }
  .fold-text {
    flex: 1 1 auto;
    min-width: 0;
    display: grid;
    gap: 2px;
  }
  .fold-title,
  .fold-sub {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .fold-title {
    font-size: 15px;
    font-weight: 600;
    color: var(--mx-text);
  }
  .fold-sub {
    font-size: 12.5px;
    color: var(--mx-sub);
  }
  .fold-rating {
    flex: none;
    --mx-rating-size: 18px;
    --mx-rating-hit: 28px;
    --mx-rating-gap: 0px;
  }
  @container (max-width: 519px) {
    .fold-rating {
      display: none;
    }
  }
  .fold-btn,
  .fold-toggle {
    flex: none;
  }
  .fold-pill {
    flex: none;
    min-height: 36px;
    padding: 0 12px;
  }
  .fold-toggle .ic {
    transform: rotate(180deg);
    transition: transform calc(var(--mx-t) * 0.34s) var(--mx-ease);
  }
  .folded .fold-toggle .ic {
    transform: none;
  }

  /* ---------- lite mode for weak displays ---------- */
  .lite {
    --mx-motion: 0;
    --mx-t: 0;
  }
  .lite .backdrop {
    filter: none;
    opacity: 0.25;
    transform: none;
    inset: 0;
  }
  .lite * {
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    animation: none !important;
    transition: none !important;
  }
  .lite.lyrics-on .art,
  .lite.overlay-on .art {
    filter: brightness(0.25);
    transform: none;
  }
  .lite .ghost,
  .lite .chip,
  .lite .next-up {
    background: rgba(0, 0, 0, 0.6);
  }

  @media (prefers-reduced-motion: reduce) {
    * {
      transition: none !important;
      animation: none !important;
    }
  }
`;var ko=5e3,ga=5e3,So=15e3,To=550,Eo=60,Ao=200,Lo=["off","unavailable","unknown"],Mo=[15,30,45,60,90],Po=524288,Co=32768,Ro=262144,fa="cloudless_mixtape_lyrics",va="cloudless_mixtape_last_tab",As=["queue","library","mix","settings"],Ho={queue:"queue",library:"music",mix:"tune",settings:"settings"},zo=520,qo=56,Io=64,ba=(()=>{try{return new URL(import.meta.url).searchParams.get("v")}catch{return null}})(),ya=!1,H=class extends T{constructor(){super(...arguments);this.config={};this.dialog=!1;this.tab="queue";this._snapshot=null;this._error=null;this._tier="compact";this._stacked=!1;this._queue=null;this._ghosts=new Map;this._ghostTimers=new Map;this._aliases=new Map;this._selected=null;this._toast=null;this._volumeOpen=!1;this._accent=null;this._playOverride=null;this._songOverride=null;this._songTags=null;this._qSelecting=!1;this._qPicked=new Set;this._volumeOverride=null;this._autoFolded=!1;this._handFolded=K().stage_folded;this._goneOpen=!1;this._savingGroup=null;this._groupName="";this._groupMenu=null;this._renameText="";this._editMembers=null;this._scrollBody=null;this._ignoreScrollUntil=0;this._scrollFrame=0;this._pull=null;this._unsubscribe=null;this._observedTop=null;this._observedBottom=null;this._recentAt=0;this._recentLoading=!1;this._queueKey="";this._accentFor="";this._latched=null;this._press=null;this._swipe=null;this._volumeSentAt=0;this._dialogElement=null;this._partyElement=null;this._viewTaken=!1;this._queueLoading=!1;this._flipBefore=null;this._artNow="";this._artPrev="";this._tabDir=1;this._scrollByTab={};this._toastId=0;this._swipeCache=null;this._toastOut=!1;this._sheetOut=!1;this._wideList=!1;this._naming=!1;this._observedList=null;this._appEntity=null;this._appKey="";this._appControlSeq=0;this._remote=null;this._sheet=null;this._sheetData=null;this._lyricsOn=fe(fa)==="1";this._recent=null;this._suggestHidden=!1;this.page=!1;this._pausedAt=null;this._pauseKey="";this._libraryUsed=!1;this._addedUris=new Set;this._announced=new Set;this._sheetFollow=null;this._started=!1;this._related=null;this._removeAsked=!1;this._onBodyScroll=()=>{this._scrollFrame||(this._scrollFrame=requestAnimationFrame(()=>{this._scrollFrame=0;let e=this._scrollBody;!e||this._folded||performance.now()<this._ignoreScrollUntil||e.scrollTop>qo&&this._setFold(!0,!1)}))};this._onPullStart=e=>{let t=e.touches[0];this._pull=t&&e.touches.length===1?{x:t.clientX,y:t.clientY,top:this._scrollBody?.scrollTop??0}:null};this._onPullMove=e=>{let t=this._pull,s=e.touches[0];if(!t||!s||!this._folded||this._handFolded||t.top>0||(this._scrollBody?.scrollTop??0)>0||this.renderRoot.querySelector(".dragging-row"))return;let i=s.clientY-t.y,n=Math.abs(s.clientX-t.x);i>Io&&i>n*1.5&&(this._pull=null,this._setFold(!1,!1))};this._onPullEnd=()=>{this._pull=null};this._onWheel=e=>{!this._folded||this._handFolded||e.deltaY>-30||(this._scrollBody?.scrollTop??0)<=0&&this._setFold(!1,!1)};this._chipTimer=0;this._chipPressed=0}static{this.styles=[z,I,He,bs,ma]}set hass(e){let t=this._hass;this._rawHass=e,this._hass=Xn(e,K().script),this._dialogElement&&(this._dialogElement.hass=this._hass),this._partyElement&&(this._partyElement.hass=this._hass),this.isConnected&&this._connectStore(),(!t||this._relevant(t,e))&&this.requestUpdate()}get hass(){return this._hass}_relevant(e,t){if(e.language!==t.language||e.connection!==t.connection)return!0;let s=this.config.view_assist_sensor||fe("view_assist_sensor");if(s&&e.states[s]!==t.states[s])return!0;let i=this._entityId;return i&&e.states[i]!==t.states[i]?!0:this._sheet?.kind==="devices"?(this._snapshot?.players??[]).some(n=>n.entity_id&&e.states[n.entity_id]!==t.states[n.entity_id]):!1}connectedCallback(){super.connectedCallback(),this._connectStore(),!this.dialog&&!this.openItem&&!this._started&&(this.tab=this._startTab()),this._started=!0,this._stopPrefs=Oe(()=>{this._rawHass&&(this.hass=this._rawHass),this._takeSnapshot?.(),this.requestUpdate()}),this._observer=new ResizeObserver(e=>this._measure(e[0].contentRect.width)),this._observer.observe(this)}disconnectedCallback(){super.disconnectedCallback(),this._stopPrefs?.(),this._unsubscribe?.(),this._unsubscribe=null,this._observer?.disconnect(),this._partsObserver?.disconnect(),this._listObserver?.disconnect(),this._observedList=null,this._unwatchScroll(),this._observedTop=this._observedBottom=null,window.clearTimeout(this._volumeTimer),window.clearTimeout(this._toastTimer),window.clearTimeout(this._pauseTimer),window.clearTimeout(this._sheetTimer),this._closeDialog(),this._partyElement?.remove()}_connectStore(){if(this._unsubscribe||!this._hass)return;let e=mt(this._hass),t=()=>{this._snapshot=it(e.snapshot,K().script),this._error=e.error;let s=e.snapshot;s&&hn(s.profile?.id,s.settings.card,n=>this._hass.callWS({type:"cloudless_mixtape/settings/card",...n}));let i=this._songTags;if(i){let n=e.snapshot?.players.find(a=>a.song?.uri===i.uri)?.song?.tags;(!n||n.length===i.tags.length&&n.every(a=>i.tags.includes(a)))&&(this._songTags=null)}};this._takeSnapshot=t,this._unsubscribe=e.subscribe(t),t()}_measure(e){let t=this.dialog?"large":this.config.size??"auto",s;t!=="auto"?s=t:e<150?s="mini":e<400?s="compact":e<700?s="medium":s="large",this._tier=s,this._stacked=s==="large"&&e<700}_startTab(){let e=K().start_tab;if(e!=="last")return e;let t=fe(va);return t&&As.includes(t)?t:"queue"}willUpdate(e){if(this.tab==="library"&&(this._libraryUsed=!0),(e.has("config")||e.has("dialog"))&&this._measure(this.getBoundingClientRect().width),e.has("tab")){this.tab!=="queue"&&this._endQueueSelect(),this._started&&Ve(va,this.tab);let t=e.get("tab");if(t){this._tabDir=As.indexOf(this.tab)>=As.indexOf(t)?1:-1,this._ignoreScrollUntil=performance.now()+500;let s=this.renderRoot?.querySelector(".panel-body");s&&(this._scrollByTab[t]=s.scrollTop)}}(e.has("_queue")||e.has("_ghosts"))&&!this._flipBefore&&(this._flipBefore=Xe(this.renderRoot?.querySelector(".queue, .below")))}updated(e){if(this.page&&!this._viewTaken&&this._hass&&this._snapshot&&(this._viewTaken=!0,new URLSearchParams(window.location.search).get("view")==="party"&&this._openParty()),e.has("openItem")&&this.openItem){let s=this.openItem;this.openItem=void 0,this._showInLibrary(s)}if(e.has("tab")&&e.get("tab")){let s=this.renderRoot.querySelector(".panel-body");s&&(s.scrollTop=this._scrollByTab[this.tab]??0)}this._flipBefore&&(ps(this.renderRoot.querySelector(".queue, .below"),this._flipBefore,this),this._flipBefore=null);let t=this._entity;this._trackPause(t),this._loadQueue(),this._loadAccent(t),this._watchParts(),this._watchList(),this._watchScroll(),this._hintUpdate(),this._announceInterruption(),this._findAppPlayer(),this._applyAppControl()}_renderOffline(e){let t=this._hass?.mixtape_app;if(!t?.offline)return p;let s=t.pending??0;return r`<div class="offline-note" role="status">
      ${u("linkOff")}<span>${s?e("app_offline_pending",{n:s}):e("app_offline")}</span>
    </div>`}_applyAppControl(){let e=this._hass?.mixtape_app?.control;if(!e||e.seq===this._appControlSeq)return;let t=this._snapshot?.players.find(s=>s.entity_id===e.entity_id);t&&(this._appControlSeq=e.seq,this._control(t))}_findAppPlayer(){let e=this._hass?.mixtape_app;if(!e?.sendspin_id||!this._snapshot)return;let t=[e.sendspin_id,...this._snapshot.players.map(s=>`${s.player_id}=${s.entity_id}`)].join("|");t!==this._appKey&&(this._appKey=t,this._hass.callWS({type:"cloudless_mixtape/app/player",sendspin_id:e.sendspin_id}).then(s=>this._appEntity=s?.entity_id??null,s=>{this._appKey="",console.warn("Mixtape: the phone's player is not known",s)}))}get _deviceEntity(){return this._hass?.mixtape_app?this._appEntity:K().device_player}_nameOf(e,t=""){return e&&this._hass?.mixtape_app&&e===this._appEntity?x(this._hass)("this_phone"):(e?this._hass?.states[e]?.attributes.friendly_name:void 0)??t}_announceInterruption(){let e=this._player,t=e?.interrupted;if(!e||!t)return;let s=`${e.player_id}|${t.at}`;if(this._announced.has(s)||(this._announced.add(s),Date.now()/1e3-t.at>30))return;let i=x(this._hass);this._showToast({text:i("rotation_interrupted_toast"),undo:t.undo?()=>void this._resumeRotation(!0):void 0})}async _resumeRotation(e){let t=this._player;if(!t||!this._hass)return;let s=x(this._hass);try{await this._hass.callWS({type:"cloudless_mixtape/rotation/resume",player_id:t.player_id,...e?{restore:!0}:{}})}catch(i){if(i?.code==="too_late"||i?.code==="nothing_to_resume"){this._showToast({text:s(i.code==="too_late"?"rotation_too_late":"rotation_nothing_to_resume")});return}this._fail(i);return}this._bumpQueue(),this._showToast({text:s(e?"rotation_restored":"rotation_resumed")})}async _dismissInterruption(){let e=this._player;e&&await this._ws({type:"cloudless_mixtape/rotation/dismiss",player_id:e.player_id})}_renderInterrupted(e,t){let s=t?.interrupted;return s?r`<span class="chip paused-rotation mx-fade-in" role="group" aria-label=${e("rotation_interrupted")} title=${e("rotation_interrupted")}>
      ${u("shuffle")}${s.undo?p:r`<span>${e("rotation_paused_short")}</span>`}
      <button class="chip-act" @click=${()=>this._resumeRotation(!1)}>${e("rotation_resume")}</button>
      ${s.undo?r`<button class="chip-act" @click=${()=>this._resumeRotation(!0)}>${e("undo")}</button>`:p}
      <button class="chip-x" aria-label=${e("rotation_dismiss")} title=${e("rotation_dismiss")} @click=${this._dismissInterruption}>${u("close")}</button>
    </span>`:p}_watchList(){let e=this.renderRoot.querySelector(".panel-body");e!==this._observedList&&(this._listObserver??=new ResizeObserver(t=>{let s=t[0].contentRect.width>=zo;s!==this._wideList&&(this._wideList=s,this._selected=null)}),this._listObserver.disconnect(),this._observedList=e,e&&this._listObserver.observe(e))}get _foldable(){return this._stacked&&this.dialog}get _folded(){return this._foldable&&(this._handFolded||this._autoFolded)}_watchScroll(){let e=this._foldable?this.renderRoot.querySelector(".panel-body"):null;e!==this._scrollBody&&(this._unwatchScroll(),this._scrollBody=e,e&&(e.addEventListener("scroll",this._onBodyScroll,{passive:!0}),e.addEventListener("touchstart",this._onPullStart,{passive:!0}),e.addEventListener("touchmove",this._onPullMove,{passive:!0}),e.addEventListener("touchend",this._onPullEnd,{passive:!0}),e.addEventListener("touchcancel",this._onPullEnd,{passive:!0}),e.addEventListener("wheel",this._onWheel,{passive:!0})))}_unwatchScroll(){let e=this._scrollBody;e&&(e.removeEventListener("scroll",this._onBodyScroll),e.removeEventListener("touchstart",this._onPullStart),e.removeEventListener("touchmove",this._onPullMove),e.removeEventListener("touchend",this._onPullEnd),e.removeEventListener("touchcancel",this._onPullEnd),e.removeEventListener("wheel",this._onWheel),this._scrollBody=null,cancelAnimationFrame(this._scrollFrame))}_setFold(e,t){this._ignoreScrollUntil=performance.now()+450,(t||!e)&&(this._handFolded=t&&e,K().stage_folded!==this._handFolded&&le("stage_folded",this._handFolded)),this._autoFolded=e&&!t}_renderFoldBar(e,t,s,i,n,a){let l=this._folded,c=this._foldToggle(e),_=b=>b.stopPropagation(),m=i?this._currentSong(s):void 0,v=i?r`${a?r`<img class="fold-art" src=${a} alt="" draggable="false" />`:r`<span class="fold-art">${u("music")}</span>`}
          <span class="fold-text">
            <span class="fold-title">${t.attributes.media_title}</span>
            <span class="fold-sub">${t.attributes.media_artist??""}</span>
          </span>
          ${m?r`<cloudless-mixtape-rating
                class="fold-rating"
                .mode=${this._snapshot.settings.rating_mode}
                .rating=${m.rating}
                .favorite=${m.favorite}
                .halfStars=${this._snapshot.settings.half_stars}
                .label=${e(this._snapshot.settings.rating_mode==="stars"?"rate":"favorite")}
                @click=${_}
                @rate=${b=>this._rate(b.detail,m.song_id?{song_id:m.song_id}:{player_id:s.player_id},m,!0)}
              ></cloudless-mixtape-rating>`:p}
          <button
            class="btn ghost fold-btn"
            aria-label=${e(n?"pause":"play")}
            @click=${b=>{_(b),this._playPause(n)}}
          >
            ${oe(n,u(n?"pause":"play"))}
          </button>
          <button
            class="btn ghost fold-btn"
            aria-label=${e("next")}
            @click=${b=>{_(b),this._media("media_next_track")}}
          >
            ${u("next")}
          </button>`:r`<span class="fold-art">${u("music")}</span>
          <span class="fold-text">
            <span class="fold-title">${this._nameOf(t?.entity_id)}</span>
          </span>
          ${s?r`<button
                class="pill primary fold-pill"
                @click=${b=>{_(b),this._toggleRotation()}}
              >
                ${u("shuffle")}<span>${e("rotation_start")}</span>
              </button>`:p}`;return r`<div
        class="fold-bar"
        role="button"
        tabindex=${l?"0":"-1"}
        aria-hidden=${l?"false":"true"}
        aria-label=${e("stage_unfold")}
        @click=${()=>this._setFold(!1,!0)}
        @keydown=${b=>(b.key==="Enter"||b.key===" ")&&b.target===b.currentTarget&&this._setFold(!1,!0)}
      >
        ${v}${l?c:p}
      </div>`}_foldToggle(e){let t=this._folded;return r`<button
      class="btn ghost fold-toggle"
      aria-label=${e(t?"stage_unfold":"stage_fold")}
      title=${e(t?"stage_unfold":"stage_fold")}
      aria-expanded=${t?"false":"true"}
      @click=${s=>{s.stopPropagation(),this._setFold(!t,!0)}}
    >
      ${u("chevron")}
    </button>`}_hintUpdate(){let e=this._snapshot?.frontend_version;if(ya||!e||!ba||e===ba||this._toast)return;ya=!0;let t=x(this._hass);this._showToast({text:t("card_updated"),actions:[{label:t("reload"),run:()=>window.location.reload(),primary:!0},{label:t("later"),run:()=>{}}]})}_watchParts(){let e=this.renderRoot.querySelector(".stage"),t=e?.querySelector(":scope > .top")??null,s=e?.querySelector(":scope > .bottom")??null;t===this._observedTop&&s===this._observedBottom||(this._partsObserver??=new ResizeObserver(()=>{let i=this.renderRoot.querySelector(".stage");i&&(this._observedTop&&i.style.setProperty("--top-h",`${this._observedTop.offsetHeight}px`),this._observedBottom&&i.style.setProperty("--bot-h",`${this._observedBottom.offsetHeight}px`))}),this._partsObserver.disconnect(),this._observedTop=t,this._observedBottom=s,t&&this._partsObserver.observe(t),s&&this._partsObserver.observe(s))}get _entityId(){return this._remote??this._ownEntityId}get _ownEntityId(){let e=this.config.entity;if(e&&e!=="auto")return e;let t=this.config.view_assist_sensor||fe("view_assist_sensor"),s=t?this._hass?.states[t]?.attributes?.musicplayer_device:null;if(s)return s;if(this.config.fallback_entity)return this.config.fallback_entity;let i=this._deviceEntity;if(i&&(this._snapshot?.players??[]).some(_=>_.entity_id===i))return i;let n=(this._snapshot?.players??[]).filter(_=>_.entity_id&&_.available),a=n.find(_=>_.entity_id===this._latched),l=n.find(_=>_.state==="playing"),c=a&&(a.state==="playing"||!l)?a:l??n[0];return this._latched=c?.entity_id??null,this._latched}get _entity(){let e=this._entityId;return e?this._hass?.states[e]:void 0}get _player(){let e=this._entityId;return e?this._snapshot?.players.find(t=>t.entity_id===e):void 0}_url(e){return e?/^(https?:|data:|blob:)/.test(e)?e:this._hass?.hassUrl?this._hass.hassUrl(e):e:""}async _loadQueue(){let e=this._player;if(!e||!this._hass||this._tier==="icon"||this._tier==="mini"||this._tier==="compact"&&this.config.show_next===!1)return;let t=[e.player_id,e.queue_revision,e.current_item_id,e.rotation?.auto_items.length].join("|");if(t!==this._queueKey){this._queueKey=t,this._queueLoading=!0;try{let s=await this._hass.callWS({type:"cloudless_mixtape/queue",player_id:e.player_id});t===this._queueKey&&(this._settleGhosts(this._queue,s),this._queue=s)}catch{t===this._queueKey&&(this._queue=null)}finally{t===this._queueKey&&(this._queueLoading=!1,this.requestUpdate())}}}async _loadAccent(e){if(he(this.config).accent_from_cover===!1)return;let t=this._url(e?.attributes.entity_picture_local??e?.attributes.entity_picture);if(t===this._accentFor)return;this._accentFor=t;let s=this._hass?.mixtape_app?.image_src,i=t&&s?await s(t).catch(()=>t):t,n=i?await ds(i):null;t===this._accentFor&&(this._accent=n)}render(){let e=x(this._hass),t=this._tier;if(t==="icon")return r`<button class="icon-only" aria-label=${e("open_player")} @click=${()=>this._open(this._startTab())}>${u("music")}</button>`;let s=this._entity,i=this._player,n=!!s&&!Lo.includes(s.state)&&!!s.attributes.media_title,a=this._playOverride??s?.state==="playing",l=n?this._url(s.attributes.entity_picture_local??s.attributes.entity_picture):"",c=["root",`t-${t}`,this._stacked?"stacked":"",a?"playing":"paused",n?"has-track":"idle",l?"has-art":"",he(this.config).effects==="lite"?"lite":"",this._lyricsOn&&n&&t!=="mini"?"lyrics-on":"",this._suggesting(s,n,a)?"overlay-on":"",this._foldable?"foldable":"",this._folded?"folded":""].join(" ");return r`<div
      class=${c}
      style=${this._accent?`--mx-accent:${this._accent}`:""}
      @mx-toast=${this._onToast}
      @mx-sheet=${_=>this._openSheet(_.detail)}
      @mx-tags=${_=>this._onTags(_.detail)}
      @mx-queued=${()=>this._bumpQueue()}
      @mx-title-play=${_=>void this._queueUri(_.detail.item,"play")}
      @mx-title-changed=${_=>this._onTitleChanged(_.detail.patches)}
      @mx-version-chosen=${_=>void this._onVersionChosen(_.detail)}
    >
      <div class="backdrop" style=${l?`background-image:url('${l}')`:""}></div>
      ${this._renderOffline(e)}
      <div class="stage-box">
        <div class="stage">${this._renderStage(e,s,i,n,a,l)}</div>
        ${this._foldable?this._renderFoldBar(e,s,i,n,a,l):p}
      </div>
      ${t==="medium"?this._renderBelow(e,i):p} ${t==="large"?this._renderPanel(e,i):p}
      ${this._sheet?this._renderSheet(e,i):p}
      ${this._toast?oe(this._toastId,r`<div class="toast ${this._toastOut?"out":""} ${this._toast.actions?"question":""}" role=${this._toast.actions?"alertdialog":"status"}>
            <span>${this._toast.text}</span>
            ${this._toast.undo?r`<button @click=${this._undo}>${e("undo")}</button>`:p}
            ${this._toast.actions?.map(_=>r`<button class=${_.primary?"primary":""} @click=${()=>this._answer(_.run)}>${_.label}</button>`)}
          </div>`):p}
    </div>`}_renderStage(e,t,s,i,n,a){let l=this._tier,c=!this.dialog&&!this.page&&l!=="large",m=r`<div class="top-actions">
      ${i&&l!=="mini"?r`<button
              class="btn ghost ${this._lyricsOn?"on":""}"
              aria-label=${e("lyrics")}
              aria-pressed=${this._lyricsOn?"true":"false"}
              title=${e("lyrics")}
              @click=${this._toggleLyrics}
            >
              ${u("quote")}
            </button>
            ${this._hasLights(s)?r`<button
                  class="btn ghost lamp ${s.light_show?"on":""}"
                  aria-label=${e("lights")}
                  aria-pressed=${s.light_show?"true":"false"}
                  title=${e("lights")}
                  @click=${()=>this._openSheet({kind:"lights"})}
                >
                  ${u("bulb")}
                </button>`:p}
            <button class="btn ghost" aria-label=${e("more_actions")} title=${e("more_actions")} @click=${()=>this._openSheet({kind:"menu"})}>
              ${u("more")}
            </button>`:p}
      ${c?r`<button class="btn ghost" aria-label=${e("open_player")} @click=${()=>this._open(this._startTab())}>${u("expand")}</button>`:p}
      ${this._foldable&&!this._folded?this._foldToggle(e):p}
      ${this.dialog&&!this.page?r`<button class="btn ghost" aria-label=${e("close")} @click=${this._requestClose}>${u("close")}</button>`:p}
    </div>`;if(!t||!i){let F=this._entityId?t?this._snapshot&&!this._snapshot.connected?e("not_connected"):e("nothing_playing"):e("player_missing"):this._error?e("not_ready"):e("no_player");return r`
        <div class="top"><div class="meta">${t?this._whereChip(e,t,!0):p}</div>${m}</div>
        <div class="idle-box">
          ${u("music","idle-icon")}
          ${l!=="mini"?r`<div class="idle-text">${F}</div>`:p}
          ${s&&l!=="mini"&&s.interrupted?r`<button class="pill primary" @click=${()=>this._resumeRotation(!1)}>${u("shuffle")}<span>${e("rotation_resume_long")}</span></button>`:s&&l!=="mini"?r`<button class="pill primary" @click=${this._toggleRotation}>${u("shuffle")}<span>${e("rotation_start")}</span></button>`:p}
          ${s&&l!=="mini"&&this._snapshot?.presets.length?r`<div class="chips center">
                ${this._snapshot.presets.slice(0,4).map($e=>r`<button class="pill" @click=${()=>this._startPreset($e.id)}><span>${$e.name}</span></button>`)}
              </div>`:p}
          ${s&&l!=="mini"?this._renderTiles(4):p}
          ${s&&l==="large"?r`<button class="pill quiet" @click=${this._openParty}>${u("party")}<span>${e("party_view")}</span></button>`:p}
        </div>
      `}let v=t.attributes;a!==this._artNow&&(this._artPrev=this._artNow,this._artNow=a);let b=a?r`${this._artPrev?r`<img class="art art-prev" src=${this._artPrev} alt="" draggable="false" />`:p}${oe(a,r`<img class="art art-new" src=${a} alt="" draggable="false" @load=${this._artLoaded} @error=${this._artLoaded} />`)}`:r`<div class="art-fallback mx-fade-in">${u("music")}</div>`,f=r`<button class="btn play" aria-label=${e(n?"pause":"play")} @click=${()=>this._playPause(n)}>
      ${oe(n,u(n?"pause":"play"))}
    </button>`;if(l==="mini")return r`${b}
        <div class="scrim"></div>
        <div class="mini-box">${f}</div>
        <div class="top">${r`<div class="meta"></div>`}${m}</div>`;let $=Number(v.media_duration)||0,k=Number(v.media_position)||0,C=Date.parse(v.media_position_updated_at??""),A=this._currentSong(s),M=s?.rotation,L=this._queue?.items[0],q=l==="compact"&&this.config.show_next!==!1&&L&&this._queue?.player_id===s?.player_id,O=this._volumeOverride??(Number(v.volume_level)||0),Q=this.config.show_volume!==!1&&v.volume_level!==void 0,j=Q&&(this._volumeOpen||l==="large"&&!this._stacked);return r`
      ${b}
      <div class="scrim"></div>
      <div class="top">
        <div class="meta">
          ${oe(`${v.media_title}|${v.media_artist??""}`,r`<div class="title mx-meta-in">${v.media_title}</div>
              <div class="artist mx-meta-in">${v.media_artist??""}</div>`)}
          <div class="chips-row">
            ${l!=="compact"?this._whereChip(e,t,!1):p}
            ${M?r`<button class="chip" @click=${()=>this._open("mix")}>
                  ${u(M.settings.only_unrated?"star":"shuffle")}<span>${M.settings.only_unrated?e("rating_round"):M.preset??e("rotation")}</span>
                </button>`:p}
            ${s?.profile&&this._snapshot?.profile&&s.profile.id!==this._snapshot.profile.id&&v.media_title?r`<span class="chip" title=${e("plays_for",{name:s.profile.name})}>
                  ${u("account")}<span>${e("plays_for",{name:s.profile.name})}</span>
                </span>`:p}
            ${s?.sleep_until?r`<button class="chip" @click=${()=>this._openSheet({kind:"sleep"})}>
                  ${u("sleep")}<span><cloudless-mixtape-countdown .until=${s.sleep_until}></cloudless-mixtape-countdown></span>
                </button>`:p}
            ${M?p:this._renderInterrupted(e,s)}
            ${A?this._renderSongTags(e,A):p}
          </div>
        </div>
        ${m}
      </div>
      <div
        class="tap"
        @pointerdown=${this._swipeStart}
        @pointerup=${this._swipeEnd}
        @pointercancel=${()=>this._swipe=null}
      ></div>
      ${this._lyricsOn&&s?r`<cloudless-mixtape-lyrics
            class="lyrics mx-fade-in"
            .hass=${this._hass}
            .player=${s.player_id}
            .song=${A?.uri??v.media_title??""}
            .position=${k}
            .reportedAt=${C}
            .duration=${$}
            .playing=${t.state==="playing"}
            .online=${he(this.config).lyrics_online!==!1}
            .offset=${s.lyrics_offset??0}
          ></cloudless-mixtape-lyrics>`:p}
      ${this._suggesting(t,!0,n)?this._renderSuggestions(e):p}
      <div class="bottom">
        <div class="rate-row">
          ${A?r`<cloudless-mixtape-rating
                class="rating"
                .mode=${this._snapshot.settings.rating_mode}
                .rating=${A.rating}
                .favorite=${A.favorite}
                .halfStars=${this._snapshot.settings.half_stars}
                .label=${e(this._snapshot.settings.rating_mode==="stars"?"rate":"favorite")}
                @rate=${F=>this._rate(F.detail,A.song_id?{song_id:A.song_id}:{player_id:s.player_id},A,!0)}
              ></cloudless-mixtape-rating>`:r`<span></span>`}
          ${A&&A.in_library===!1&&A.uri&&!this._addedUris.has(A.uri)?r`<button
                class="lib-add mx-fade-in ${l==="compact"?"small":""}"
                aria-label=${e("add_library")}
                title=${e("add_library")}
                @click=${()=>this._addPlaying(A.uri,v.media_title??A.title)}
              >
                ${u("libAdd")}${l==="compact"?p:r`<span>${e("add_library_short")}</span>`}
              </button>`:p}
          ${q?r`<button class="next-up" @click=${()=>this._open("queue")}>
                ${u("queue")}<span class="next-text">${L.title}</span>${this._queue.total>1?r`<span class="count">${this._queue.total}</span>`:p}
              </button>`:p}
        </div>
        <cloudless-mixtape-fold
          .open=${!!j}
          .content=${()=>r`<div class="volume">
            <button class="btn small" aria-label=${e("mute")} @click=${()=>this._mute(!v.is_volume_muted)}>
              ${u(v.is_volume_muted?"volumeOff":"volume")}
            </button>
            <cloudless-mixtape-steady class="steady">
              <input
                type="range"
                min="0"
                max="100"
                aria-label=${e("volume")}
                .value=${String(Math.round(O*100))}
                @input=${this._volumeInput}
                @change=${this._volumeChange}
              />
            </cloudless-mixtape-steady>
          </div>`}
        ></cloudless-mixtape-fold>
        <cloudless-mixtape-progress
          .position=${k}
          .reportedAt=${C}
          .duration=${$}
          .playing=${t.state==="playing"}
          .label=${v.media_title??""}
          @mx-seek=${F=>this._media("media_seek",{seek_position:F.detail.position})}
        ></cloudless-mixtape-progress>
        <div class="controls">
          ${s?r`<button
                class="btn side ${M?"on":""}"
                aria-label=${e(M?"rotation_stop":"rotation_start")}
                aria-pressed=${M?"true":"false"}
                @pointerdown=${this._pressStart}
                @pointerup=${this._pressEnd}
                @pointerleave=${this._pressCancel}
                @pointercancel=${this._pressCancel}
                @contextmenu=${F=>F.preventDefault()}
                @keydown=${F=>(F.key==="Enter"||F.key===" ")&&this._toggleRotation()}
              >
                ${u("shuffle")}
              </button>`:r`<span class="btn side"></span>`}
          <button class="btn skip" aria-label=${e("previous")} @click=${()=>this._media("media_previous_track")}>${u("prev")}</button>
          ${f}
          <button class="btn skip" aria-label=${e("next")} @click=${()=>this._media("media_next_track")}>${u("next")}</button>
          ${Q&&!(l==="large"&&!this._stacked)?r`<button
                class="btn side ${this._volumeOpen?"on":""}"
                aria-label=${e("volume")}
                aria-pressed=${this._volumeOpen?"true":"false"}
                @click=${()=>this._volumeOpen=!this._volumeOpen}
              >
                ${u(v.is_volume_muted?"volumeOff":"volume")}
              </button>`:r`<span class="btn side"></span>`}
        </div>
      </div>
    `}_renderBelow(e,t){let s=this._queue?.player_id===t?.player_id?this._queue?.items??[]:[];return!t||!s.length?p:r`<div class="below">
      <div class="below-head">
        <h3>${e("up_next")}</h3>
        <button class="pill quiet" @click=${()=>this._open("mix")}>${u("tune")}<span>${t.rotation?.preset??e("mix")}</span></button>
      </div>
      ${D(s.slice(0,3),i=>i.item_id,(i,n)=>this._renderRow(e,i,!1,n))}
      ${this._queue.total>3?r`<button class="more" @click=${()=>this._open("queue")}>${e("queue_more",{n:this._queue.total-3})}</button>`:p}
    </div>`}_renderPanel(e,t){return r`<div class="panel">
      <div class="tabs" role="tablist">
        ${As.map(i=>r`<button
              role="tab"
              data-tab=${i}
              aria-selected=${this.tab===i?"true":"false"}
              class=${this.tab===i?"on":""}
              @click=${()=>this.tab=i}
            >
              ${i==="settings"&&(this._snapshot?.open_items??0)>0?r`<i class="tab-dot" aria-hidden="true"></i>`:p}
              ${u(Ho[i],"tab-ic")}<span class="tab-label">${e(i)}</span><span class="tab-short">${e(i==="queue"||i==="settings"?`tab_short_${i}`:i)}</span>
            </button>`)}
      </div>
      <div class="panel-body" style="--mx-dir:${this._tabDir}">
        ${oe(this.tab,r`<div class="pane ${this.tab==="library"?"":"mx-pane-in"}">
            ${this.tab==="mix"?r`<cloudless-mixtape-mix .hass=${this._hass} .snapshot=${this._snapshot} .player=${t}></cloudless-mixtape-mix>`:this.tab==="settings"?r`<cloudless-mixtape-settings .hass=${this._hass} .snapshot=${this._snapshot} .config=${this.config}></cloudless-mixtape-settings>`:this.tab==="library"?p:this._renderQueue(e,t)}
          </div>`)}
        ${this._libraryUsed?r`<cloudless-mixtape-library
              ?hidden=${this.tab!=="library"}
              .hass=${this._hass}
              .snapshot=${this._snapshot}
              .player=${t}
              .playing=${this._entity?.state==="playing"}
            ></cloudless-mixtape-library>`:p}
      </div>
    </div>`}_renderQueue(e,t){let s=this._queue?.player_id===t?.player_id?this._queue:null;if(!t)return r`<p class="sub">${e(this._error?"not_ready":"no_player")}</p>`;if(!s&&this._queueLoading)return this._renderSkeleton();let i=s?this._withGhosts(s.items):[],n=s?.unavailable??[];if(!s||!i.length&&!n.length)return r`<p class="sub mx-fade-in">${e("queue_empty")}</p>`;let a=n.map((f,$)=>this._renderPassed(e,f,$)),l=s.total>s.items.length?r`<p class="sub">${e("queue_more",{n:s.total-s.items.length})}</p>`:p,c=f=>D(f,$=>this._rowKey($),($,k)=>this._renderRow(e,$.item,!0,k,$.ghost)),_=r`<div class="q-tools">
      <button class="pill ${this._qSelecting?"on":"quiet"}" aria-pressed=${this._qSelecting?"true":"false"} @click=${this._toggleQueueSelect}>
        ${u("select")}<span>${e("select")}</span>
      </button>
    </div>`,m=r`<cloudless-mixtape-fold class="select-fold" .open=${this._qSelecting} .content=${()=>this._renderQueueSelectBar(e)}></cloudless-mixtape-fold>`;if(!t.rotation)return r`${_}<div class="queue">${a}${c(i)}${l}</div>${m}`;let v=i.filter(f=>!f.item.auto),b=i.filter(f=>f.item.auto);return r`${_}<div class="queue">
        ${a} ${v.length?r`<h3 class="yours">${e("queue_yours")}</h3>${c(v)}`:p}
        ${b.length?r`<h3>${e("queue_auto")}</h3>${c(b)}`:p} ${l}
      </div>
      ${m}`}_renderPassed(e,t,s){let i=t.artists.join(", ");return r`<div class="q-row q-passed mx-row-in" style="--i:${s}">
      <div class="q-main">
        ${t.image?r`<img class="q-art" src=${t.image} alt="" loading="lazy" draggable="false" />`:r`<span class="q-art">${u("music")}</span>`}
        <span class="q-text">
          <span class="q-title">${t.title}</span>
          <span class="q-artist">${u("block")}<span>${e("queue_unavailable")}${i?` \xB7 ${i}`:""}</span></span>
        </span>
      </div>
    </div>`}_toggleQueueSelect(){this._qSelecting?this._endQueueSelect():(this._qSelecting=!0,this._selected=null)}_endQueueSelect(){!this._qSelecting&&!this._qPicked.size||(this._qSelecting=!1,this._qPicked=new Set)}_pickQueued(e){let t=new Set(this._qPicked);t.has(e.item_id)?t.delete(e.item_id):t.add(e.item_id),this._qPicked=t}_renderQueueSelectBar(e){let t=(this._queue?.items??[]).filter(l=>!this._ghosts.has(l.item_id)),s=t.filter(l=>this._qPicked.has(l.item_id)),i=[...new Set(s.map(l=>l.uri).filter(Boolean))],n=t.length>0&&s.length===t.length,a=!s.length;return r`<div class="select-bar" role="toolbar" aria-label=${e("select")}>
      <span class="sel-count">${a?e("select_hint"):e("selected_n",{n:s.length})}</span>
      <div class="chips">
        <button class="pill primary" ?disabled=${a} @click=${()=>this._openSheet({kind:"tags",title:e("tags_n_songs",{n:s.length}),target:{uris:i}})}>
          ${u("tag")}<span>${e("tags_menu")}</span>
        </button>
        <button class="pill" ?disabled=${a} @click=${()=>this._openSheet({kind:"playlists",uris:i,title:e("selected_n",{n:s.length})})}>
          ${u("playlistAdd")}<span>${e("add_playlist")}</span>
        </button>
        <button class="pill" ?disabled=${!t.length} @click=${()=>this._qPicked=n?new Set:new Set(t.map(l=>l.item_id))}>
          <span>${e(n?"select_none":"select_all")}</span>
        </button>
        <button class="pill quiet" @click=${()=>this._endQueueSelect()}>${e("done")}</button>
      </div>
    </div>`}_withGhosts(e){if(!this._ghosts.size)return e.map(n=>({item:n}));let t=e.map(n=>({item:n,ghost:this._ghosts.get(n.item_id)})),s=new Set(t.filter(n=>n.ghost).map(n=>n.item.item_id)),i=[...this._ghosts.entries()].filter(([n])=>!s.has(n)).sort((n,a)=>n[1].index-a[1].index);for(let[,n]of i){let a=n.prev===null?-1:t.findIndex(c=>c.item.item_id===n.prev),l=a>=0||n.prev===null?a+1:Math.min(n.index,t.length);t.splice(l,0,{item:n.item,ghost:n})}return t}_rowKey(e){return this._aliases.get(e.item.item_id)??e.item.item_id}_renderDevices(e,t){let s=this._hass,i=this._deviceEntity,n=he(this.config).effects==="lite",a={playing:0,paused:1},l=(this._snapshot?.players??[]).filter(y=>y.entity_id&&s.states[y.entity_id]);if(!l.length)return r`<p class="sub">${e("no_devices")}</p>`;let c=new Map(l.map(y=>[y.entity_id,y])),_=y=>s.states[y.entity_id],m=y=>this._nameOf(y.entity_id,y.name),v=y=>{let S=_(y)?.state;return S?S!=="unavailable"&&S!=="unknown":y.available},b=y=>v(y)&&(y.state==="playing"||y.state==="paused"),f=t?.entity_id?s.states[t.entity_id]:void 0,$=!!f&&((f.attributes.supported_features??0)&Po)>0,k=[],C=new Set,A=this._snapshot?.active_groups??[],M=new Map;for(let y of A){let R=[y.leader,...y.members.filter(P=>P!==y.leader)].map(P=>c.get(P)).filter(P=>!!P&&!C.has(P.entity_id));!R.length||R[0].entity_id!==y.leader||(R.forEach(P=>C.add(P.entity_id)),k.push(R),y.waiting.forEach(P=>M.set(P,y.leader)))}for(let y of l){let S=_(y).attributes.group_members;if(!Array.isArray(S)||S.length<2||C.has(S[0]))continue;let R=[...new Set(S)].map(P=>c.get(P)).filter(P=>!!P);R.length<2||R.some(P=>C.has(P.entity_id))||(R.forEach(P=>C.add(P.entity_id)),k.push(R))}let L=t?k.find(y=>y.includes(t)):void 0,q=k.filter(y=>y!==L),O=(y,S,R)=>r`<button class="btn small" aria-label=${S} title=${S} @click=${R}>${u(y)}</button>`,Q=(y,S)=>s.callService("media_player",y,S).catch(R=>this._fail(R)),j=r`<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>`,F=y=>y.song?`${y.song.title} \xB7 ${y.song.artists.join(", ")}`:"",$e=y=>{let S=_(y).attributes.entity_picture;return!n&&S?r`<img class="dev-cover" src=${S} alt="" loading="lazy" />`:p},Be=(y,S,R)=>r`<cloudless-mixtape-steady
      class="slider"
      style="--p:${y}"
    >
      <input
        type="range"
        min="0"
        max="100"
        aria-label=${S}
        .value=${String(y)}
        @input=${P=>this._showBubble(P.target)}
        @blur=${P=>this._hideBubble(P.target)}
        @change=${P=>{let Z=P.target;this._hideBubble(Z),R(Number(Z.value)/100)}}
      />
      <output class="bubble" aria-hidden="true">${y} %</output>
    </cloudless-mixtape-steady>`,Ls=y=>{let S=_(y),R=Number(S.attributes.volume_level);if(!v(y)||!Number.isFinite(R))return p;let P=!!S.attributes.is_volume_muted;return r`<div class="volume">
        <button
          class="mute"
          aria-label=${e(P?"unmute":"mute")}
          title=${e(P?"unmute":"mute")}
          aria-pressed=${P?"true":"false"}
          @click=${()=>Q("volume_mute",{entity_id:y.entity_id,is_volume_muted:!P})}
        >
          ${u(P?"volumeOff":"volume")}
        </button>
        ${Be(Math.round(R*100),`${e("volume")} ${y.name}`,Z=>Q("volume_set",{entity_id:y.entity_id,volume_level:Z}))}
      </div>`},fi=y=>{let S=y.filter(v).map(Z=>({id:Z.entity_id,level:Number(_(Z).attributes.volume_level)})).filter(Z=>Number.isFinite(Z.level));if(S.length<2)return p;let R=S.reduce((Z,B)=>Z+B.level,0)/S.length,P=this._keptGroup(y);return r`<div class="volume group-volume">
        ${P?r`<span class="group-label" title=${e("group_volume")}>${u("devGroup")}${P.name}</span>`:u("speakers")}
        ${Be(Math.round(R*100),e("group_volume"),Z=>{for(let B of S){let Y=R>.005?Math.min(1,Math.max(0,B.level*Z/R)):Z;Q("volume_set",{entity_id:B.id,volume_level:Math.round(Y*100)/100})}})}
      </div>`},bt=(y,S,R,P)=>{let Z=y===t,B=y.entity_id===i,Y=v(y),je=b(y),ke=Y&&Number.isFinite(Number(_(y).attributes.volume_level)),ki=r`<span class="device-name">${u(this._deviceIcon(y),"dev-ic")}${m(y)}</span>`,Ke=p,Rs=R!=="free"?M.get(y.entity_id):void 0,Hs=R!=="free"?A.find(xt=>xt.members.includes(y.entity_id))?.leader:void 0;if(Rs)Ke=r`${O("link",e("group_rejoin"),()=>void this._ws({type:"cloudless_mixtape/groups/rejoin",leader:Rs,member:y.entity_id}))}
        ${O("remoteTv",e("control"),()=>this._control(y))}`;else if(!Y&&Hs&&Hs!==y.entity_id)Ke=O("linkOff",e("ungroup"),()=>void this._ws({type:"cloudless_mixtape/groups/drop",leader:Hs,member:y.entity_id}));else if(Y&&Z){let xt=L?.[0]===y;Ke=L?O("linkOff",e(xt?"dissolve_group":"leave_group"),()=>this._unjoin(y.entity_id)):p}else if(Y&&R!=="free"){let xt=R==="group"&&P===y.entity_id;Ke=r`${O("linkOff",e(xt?"dissolve_group":"ungroup"),()=>this._unjoin(y.entity_id))}
        ${O("remoteTv",e("control"),()=>this._control(y))}`}else Y&&(Ke=r`${je?O(y.state==="playing"?"pause":"play",e(y.state==="playing"?"pause":"play"),()=>Q("media_play_pause",{entity_id:y.entity_id})):p}
        ${$&&t&&y.state==="playing"?O("headphones",e("listen_along"),()=>this._join(y.entity_id,t.entity_id)):p}
        ${$&&t&&y.state!=="playing"?O("link",e("group"),()=>this._join(t.entity_id,y.entity_id)):p}
        ${t&&je?O("bringHere",e("bring_here"),()=>this._bringHere(y,t)):p}
        ${O("remoteTv",e("control"),()=>this._control(y))}`);let Si=Ke!==p?r`<span class="device-actions">${Ke}</span>`:r`<span></span>`;if(Z)return r`<div class="device hero mx-row-in ${B?"self":""}" style="--i:${S}" data-flip=${y.entity_id} aria-current="true">
          <div class="device-text">${ki}</div>
          ${Si} ${ke?r`<div class="hero-volume">${Ls(y)}</div>`:p}
        </div>`;let Ti=Y?Rs?e("plays_elsewhere"):R==="free"&&je?F(y):"":e("state_off"),Ei=R==="free"&&je,Ai=Ei?$e(y):p;return r`<div
        class="device mx-row-in ${Ei?"two-lines":""} ${B?"self":""} ${Y?"":"gone"}"
        style="--i:${S}"
        data-flip=${y.entity_id}
        title=${B?e("this_device"):""}
      >
        <div class="device-text ${ke?"":"wide"} ${Ai===p?"":"with-cover"}">
          ${Ai}
          <div class="dt">
            ${ki}
            ${Ti?r`<span class="sub ${!Y&&R!=="free"?"warn":""}"
                  >${!Y&&R!=="free"?u("alert"):p}${Y&&y.state==="playing"?j:p}${Ti}</span
                >`:p}
          </div>
        </div>
        ${ke?Ls(y):p} ${Si}
      </div>`},Ms=(y,S,R)=>{let P=y.state==="playing",Z=b(y),B=S?S.map(ke=>ke.entity_id).join(","):"",Y=S?this._keptGroup(S):void 0,je=ke=>R?this._media(ke):Q(ke,{entity_id:y.entity_id});return r`<div
          class="block-head ${!R&&y.song?"with-cover":""}"
          @contextmenu=${ke=>{S&&(ke.preventDefault(),this._savingGroup!==B&&this._startSaving(B,Y))}}
        >
          ${!R&&y.song?$e(y):p}
          <div class="block-title">

            <span class="block-song">${P?j:p}${y.song?y.song.title:e("nothing_playing")}</span>
            ${y.song?r`<span class="sub">${y.song.artists.join(", ")}</span>`:p}
          </div>
          <span class="device-actions">
            ${Z||y.song?r`${O(P?"pause":"play",e(P?"pause":"play"),()=>je("media_play_pause"))}
                ${O("next",e("next"),()=>je("media_next_track"))}`:p}
            ${S?r`<button
                  class="btn small"
                  aria-label=${e("group_options")}
                  title=${e("group_options")}
                  aria-expanded=${this._savingGroup===B?"true":"false"}
                  @click=${()=>this._startSaving(B,Y)}
                >
                  ${u("more")}
                </button>`:p}
            ${R?p:O("remoteTv",e("control"),()=>this._control(y))}
          </span>
        </div>
        ${S?r`<cloudless-mixtape-fold
              .open=${this._savingGroup===B}
              .content=${()=>r`${this._renderGroupActions(e,S)}${Y?this._renderGroupMenu(e,Y):this._renderGroupName(e,S)}`}
            ></cloudless-mixtape-fold>`:p}`},vi=y=>{let S=y.filter(R=>!v(R));return S.length?r`<div class="group-warning" role="status">
        ${u("alert")}<span>${S.length===1?e("group_lost_one",{name:m(S[0])}):e("group_lost",{n:S.length})}</span>
      </div>`:p},bi=y=>{let S=A.find(B=>B.leader===y[0]?.entity_id);if(!S||!S.added.length&&!S.removed.length)return p;let R=(this._snapshot?.saved_groups??[]).find(B=>B.id===S.group_id);if(!R)return p;let P=B=>{let Y=c.get(B);return Y?m(Y):this._nameOf(B,B)},Z=[...S.added.map(B=>`+ ${P(B)}`),...S.removed.map(B=>`\u2212 ${P(B)}`)];return r`<div class="group-change">
        <span class="group-change-text">${e("group_changed")}: ${Z.join(" \xB7 ")}</span>
        <span class="group-change-actions">
          <button class="pill quiet" @click=${()=>this._groupChange(S.leader,"adopt",R.name)}>
            <span>${e("group_adopt",{name:R.name})}</span>
          </button>
          <button class="pill quiet" @click=${()=>this._groupChange(S.leader,"reset",R.name)}><span>${e("group_reset_button")}</span></button>
        </span>
      </div>`},yt=0,$a=()=>{if(!t?.entity_id)return p;if(L){let R=[t,...L.filter(P=>P!==t)];return r`<div class="device-group here-block" role="group" aria-label=${e("group_tag")}>
          ${Ms(L[0],L,!0)} ${bi(L)} ${vi(L)} ${fi(L)}
          ${D(R,P=>P.entity_id,P=>bt(P,yt++,"top"))}
        </div>`}let y=_(t),S=v(t);return r`<div class="device-group here-block single ${t.entity_id===i?"self":""}">
        ${Ms(t,null,!0)}
        <div class="block-name">
          ${u(this._deviceIcon(t),"dev-ic")}${this._nameOf(t.entity_id,t.name)}${S?p:r` · ${e("state_off")}`}
        </div>
        ${S&&Number.isFinite(Number(y?.attributes.volume_level))?r`<div class="hero-volume">${Ls(t)}</div>`:p}
      </div>`},ka=y=>r`<div class="device-group other" role="group" aria-label=${e("group_tag")} data-flip=${"g:"+y[0].entity_id}>
        ${Ms(y[0],y,!1)} ${bi(y)} ${vi(y)} ${fi(y)}
        ${D(y,S=>S.entity_id,S=>bt(S,yt++,"group",y[0].entity_id))}
      </div>`,yi=l.filter(y=>!C.has(y.entity_id)&&y!==t),Sa=yi.filter(y=>y.entity_id===i&&v(y)),xi=yi.filter(y=>y.entity_id!==i||!v(y)),Ta=xi.filter(v),Ps=xi.filter(y=>!v(y)),Cs=new Map;for(let y of Ta){let S=this._areaOf(y.entity_id);Cs.set(S??"",[...Cs.get(S??"")??[],y])}let wi=[...Cs.entries()].map(([y,S])=>({area:y,name:y?s.areas?.[y]?.name??y:e("no_room"),players:S.sort((R,P)=>(a[R.state]??2)-(a[P.state]??2)||m(R).localeCompare(m(P)))})).sort((y,S)=>+!y.area-+!S.area||y.name.localeCompare(S.name)),Ea=[L,...q].filter(y=>!!y?.length),Aa=new Set(A.map(y=>y.group_id)),La=y=>Aa.has(y.id)||Ea.some(S=>S.length===y.members.length&&S.every(R=>y.members.includes(R.entity_id))),$i=(this._snapshot?.saved_groups??[]).filter(y=>!La(y)).sort((y,S)=>(S.last_used??0)-(y.last_used??0)||y.name.localeCompare(S.name));return r`${t?.entity_id?r`<h4 class="dev-section">${e("dev_here")}</h4><div class="devices">${$a()}</div>`:p}
      ${$i.length?r`<h4 class="dev-section">${e("dev_saved")}</h4>${this._renderSavedGroups(e,$i)}`:p}
      <h4 class="dev-section">${e("dev_others")}</h4>
      <div class="devices">
        ${D(Sa,y=>y.entity_id,y=>bt(y,yt++,"free"))}
        ${D(q,y=>y[0].entity_id,y=>ka(y))}
        ${D(wi,y=>y.area||"-",y=>r`${K().room_headings&&(wi.length>1||y.area)?r`<h4 class="room-head">${y.name}</h4>`:p}
            ${D(y.players,S=>S.entity_id,S=>bt(S,yt++,"free"))}`)}
        ${Ps.length?r`<button class="gone-toggle" aria-expanded=${this._goneOpen?"true":"false"} @click=${()=>this._goneOpen=!this._goneOpen}>
                <span>${e("devices_gone",{n:Ps.length})}</span>${u("chevron",this._goneOpen?"turn":"")}
              </button>
              <cloudless-mixtape-fold
                .open=${this._goneOpen}
                .content=${()=>r`<div class="devices">${D(Ps,y=>y.entity_id,y=>bt(y,yt++,"free"))}</div>`}
              ></cloudless-mixtape-fold>`:p}
      </div>`}_whereChip(e,t,s){let i=t.attributes.group_members,n=Array.isArray(i)?new Set(i).size-1:0,a=this._nameOf(t.entity_id);return r`<button class="chip where ${s?"idle":""}" aria-label=${e("where_label",{name:a})} @click=${()=>this._openSheet({kind:"devices"})}>
      ${u("speakers")}<span>${a}${n>0?r` <b>+${n}</b>`:p}</span>
    </button>`}_deviceIcon(e){let t=this._hass,s=t.states[e.entity_id],i=t.entities?.[e.entity_id],n=i?.device_id?t.devices?.[i.device_id]:void 0,a=String(s?.attributes.device_class??""),l=[e.name,s?.attributes.friendly_name,n?.model,n?.manufacturer,n?.name].filter(Boolean).join(" ").toLowerCase();return a==="tv"||/\b(tv|fernseher|television|bravia|webos|oled|fire ?tv|chromecast)\b/.test(l)?"devTv":a==="receiver"||/\b(avr|receiver|denon|marantz|onkyo|heos)\b/.test(l)?"devReceiver":/\b(web|browser|firefox|chrome|safari|edge)\b/.test(l)?"devWeb":/\b(macbook|laptop|notebook|thinkpad)\b/.test(l)?"devLaptop":/\b(tablet|ipad|fire hd|tab)\b/.test(l)?"devTablet":/\b(pixel|iphone|phone|handy|galaxy)\b/.test(l)?"phone":/\b(echo|alexa|amzn|amazon|nest|google home|homepod)\b/.test(l)?"devSmart":/\b(sendspindroid|android)\b/.test(l)?"phone":/\b(hue|light|licht|lampe)\b/.test(l)?"devLights":/\b(group|gruppe|zone)\b/.test(l)?"devGroup":"devSpeaker"}_areaOf(e){let t=this._hass,s=t.entities?.[e];if(s?.area_id)return s.area_id;let i=s?.device_id?t.devices?.[s.device_id]?.area_id:null;if(i)return i;let n=String(t.states[e]?.attributes.friendly_name??"").toLocaleLowerCase(),a=null,l=0;for(let[c,_]of Object.entries(t.areas??{})){let m=_.name.toLocaleLowerCase();if(m.length<=l)continue;let v=m.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");new RegExp(`(?<![\\p{L}\\p{N}])${v}(?![\\p{L}\\p{N}])`,"u").test(n)&&(a=c,l=m.length)}return a}_showBubble(e){let t=e.parentElement;if(!t)return;window.clearTimeout(t._bubbleTimer),t.style.setProperty("--p",e.value);let s=t.querySelector("output");s&&(s.textContent=`${e.value} %`),t.classList.add("drag")}_hideBubble(e){let t=e.parentElement;t&&(window.clearTimeout(t._bubbleTimer),t._bubbleTimer=window.setTimeout(()=>t.classList.remove("drag"),600))}_startSaving(e,t){this._editMembers=null,this._savingGroup=this._savingGroup===e?null:e,this._groupName="",t&&(this._renameText=t.name)}_keptGroup(e){let t=(this._snapshot?.active_groups??[]).find(i=>i.leader===e[0]?.entity_id);if(t)return(this._snapshot?.saved_groups??[]).find(i=>i.id===t.group_id);let s=new Set(e.map(i=>i.entity_id));return(this._snapshot?.saved_groups??[]).find(i=>i.members.length===s.size&&i.members.every(n=>s.has(n)))}_renderGroupActions(e,t){let s=t[0],i=()=>{if(this._savingGroup=null,(this._snapshot?.active_groups??[]).some(l=>l.leader===s.entity_id)){this._ws({type:"cloudless_mixtape/groups/dissolve",leader:s.entity_id});return}for(let l of t.slice(1))this._unjoin(l.entity_id)},n=async()=>{let l=!!s.rotation;await this._ws(l?{type:"cloudless_mixtape/rotation/stop",player_id:s.player_id}:{type:"cloudless_mixtape/rotation/start",player_id:s.player_id,upcoming:"auto"})&&(this._savingGroup=null,this._showToast({text:e(l?"rotation_stopped":"rotation_started_on",{name:s.name})}))},a=async l=>{await this._ws({type:"cloudless_mixtape/sleep",player_id:s.player_id,minutes:l})&&this._showToast({text:l?e("sleep_set_group",{n:l}):e("sleep_cleared")})};return r`<div class="group-actions">
        <button class="pill" @click=${n}>${u("shuffle")}<span>${e(s.rotation?"rotation_stop":"rotation_start")}</span></button>
        <button class="pill" @click=${i}>${u("linkOff")}<span>${e("dissolve_group")}</span></button>
      </div>
      <div class="group-sleep">
        <span class="group-sleep-label" title=${e("sleep_timer")} aria-label=${e("sleep_timer")}
          >${u("sleep")}${s.sleep_until?r`<cloudless-mixtape-countdown .until=${s.sleep_until}></cloudless-mixtape-countdown>`:p}</span
        >
        ${[15,30,60].map(l=>r`<button class="pill quiet" @click=${()=>a(l)}><span>${e("sleep_minutes",{n:l})}</span></button>`)}
        ${s.sleep_until?r`<button class="pill quiet" @click=${()=>a(0)}><span>${e("off")}</span></button>`:p}
      </div>`}_renderGroupName(e,t){let s=async()=>{let i=this._groupName.trim();!i||!await this._ws({type:"cloudless_mixtape/groups/save",name:i,members:t.map(a=>a.entity_id)})||(this._savingGroup=null,this._showToast({text:e("group_saved",{name:i})}))};return r`<div class="group-name">
      <input
        type="text"
        maxlength="60"
        placeholder=${e("group_name")}
        aria-label=${e("group_name")}
        .value=${this._groupName}
        @input=${i=>this._groupName=i.target.value}
        @keydown=${i=>i.key==="Enter"&&void s()}
      />
      <button class="btn small accept" aria-label=${e("save")} title=${e("save")} ?disabled=${!this._groupName.trim()} @click=${s}>
        ${u("check")}
      </button>
      <button class="btn small" aria-label=${e("cancel")} title=${e("cancel")} @click=${()=>this._savingGroup=null}>${u("close")}</button>
    </div>`}_renderSavedGroups(e,t){let s=t.find(i=>i.id===this._groupMenu);return r`<div class="saved-groups">
        ${D(t,i=>i.id,i=>r`<span class="saved-group ${i.id===this._groupMenu?"on":""}">
            <button
              class="saved-name"
              title=${e("group_restore_hint")}
              aria-haspopup="menu"
              aria-expanded=${i.id===this._groupMenu?"true":"false"}
              @pointerdown=${n=>this._chipDown(n,i)}
              @pointerup=${()=>window.clearTimeout(this._chipTimer)}
              @pointerleave=${()=>window.clearTimeout(this._chipTimer)}
              @pointercancel=${()=>window.clearTimeout(this._chipTimer)}
              @contextmenu=${n=>{n.preventDefault(),window.clearTimeout(this._chipTimer),!(Date.now()<this._chipPressed)&&(this._chipPressed=Date.now()+600,this._openChipMenu(i,!0))}}
              @click=${()=>{Date.now()<this._chipPressed||this._restoreGroup(i)}}
            >
              ${u("devGroup")}<span>${i.name}</span>
            </button>
          </span>`)}
      </div>
      <cloudless-mixtape-fold
        .open=${!!s}
        .content=${()=>s?this._renderGroupMenu(e,s):p}
      ></cloudless-mixtape-fold>`}_chipDown(e,t){e.button===0&&(window.clearTimeout(this._chipTimer),this._chipTimer=window.setTimeout(()=>{Date.now()<this._chipPressed||(this._chipPressed=Date.now()+600,navigator.vibrate?.(10),this._openChipMenu(t,!0))},450))}_openChipMenu(e,t=!1){this._editMembers=null,this._groupMenu=t||this._groupMenu!==e.id?e.id:null,this._renameText=e.name}_renderGroupMenu(e,t){let s=t.members.map(_=>this._nameOf(_,_)).join(", "),i=async()=>{let _=this._renameText.trim();if(!_||_===t.name)return;await this._ws({type:"cloudless_mixtape/groups/save",group_id:t.id,name:_,members:t.members})&&(this._groupMenu=null,this._savingGroup=null)},n=async()=>{await this._ws({type:"cloudless_mixtape/groups/delete",group_id:t.id})&&(this._groupMenu=null,this._savingGroup=null,this._showToast({text:e("group_deleted",{name:t.name}),undo:()=>void this._ws({type:"cloudless_mixtape/groups/save",group_id:t.id,name:t.name,members:t.members})}))},a=this._editMembers,l=async()=>{if(!a||a.size<2)return;await this._ws({type:"cloudless_mixtape/groups/save",group_id:t.id,name:t.name,members:[...a]})&&(this._editMembers=null,this._showToast({text:e("group_saved",{name:t.name})}))},c=(this._snapshot?.players??[]).filter(_=>_.entity_id&&this._hass?.states[_.entity_id]);return r`<div class="group-menu">
      <p class="sub">${s}</p>
      ${a?r`<div class="member-pick">
            ${c.map(_=>r`<label class="member-option">
                <input
                  type="checkbox"
                  .checked=${a.has(_.entity_id)}
                  @change=${m=>{let v=new Set(a);m.target.checked?v.add(_.entity_id):v.delete(_.entity_id),this._editMembers=v}}
                />
                ${u(this._deviceIcon(_),"dev-ic")}<span>${this._nameOf(_.entity_id,_.name)}</span>
              </label>`)}
            <div class="group-name">
              <button class="pill primary" ?disabled=${a.size<2} @click=${l}><span>${e("save")}</span></button>
              <button class="pill quiet" @click=${()=>this._editMembers=null}><span>${e("cancel")}</span></button>
            </div>
          </div>`:r`<button class="pill quiet edit-members" @click=${()=>this._editMembers=new Set(t.members)}>
            ${u("devGroup")}<span>${e("edit_members")}</span>
          </button>`}
      <div class="group-name">
        <input
          type="text"
          maxlength="60"
          aria-label=${e("group_name")}
          .value=${this._renameText}
          @input=${_=>this._renameText=_.target.value}
          @keydown=${_=>_.key==="Enter"&&void i()}
        />
        <button
          class="btn small accept"
          aria-label=${e("rename")}
          title=${e("rename")}
          ?disabled=${!this._renameText.trim()||this._renameText.trim()===t.name}
          @click=${i}
        >
          ${u("check")}
        </button>
        <button class="btn small danger" aria-label=${e("delete")} title=${e("delete")} @click=${n}>${u("trash")}</button>
      </div>
    </div>`}async _restoreGroup(e){let t=x(this._hass);await this._ws({type:"cloudless_mixtape/groups/activate",group_id:e.id})&&this._showToast({text:t("group_restored",{name:e.name})})}async _groupChange(e,t,s){let i=x(this._hass);await this._ws({type:`cloudless_mixtape/groups/${t}`,leader:e})&&this._showToast({text:i(t==="adopt"?"group_adopted":"group_reset",{name:s})})}_control(e){this._remote=e.entity_id===this._ownEntityId?null:e.entity_id,this._queue=null,this._queueKey="",this._selected=null}_join(e,t){this._hass?.callService("media_player","join",{entity_id:e,group_members:[t]}).catch(s=>this._fail(s))}_unjoin(e){this._hass?.callService("media_player","unjoin",{entity_id:e}).catch(t=>this._fail(t))}async _bringHere(e,t){await this._ws({type:"cloudless_mixtape/transfer",source_player_id:e.player_id,player_id:t.player_id})&&this._showToast({text:x(this._hass)("brought_here",{name:e.name})})}_renderRow(e,t,s,i=0,n){let a=this._snapshot?.settings,l=a?.rating_mode==="stars",c=s&&this._wideList,_=s&&!c&&this._selected===t.item_id,m=l?t.rating!==null?r`<span class="mark">${u("star")}${(t.rating/20).toLocaleString(this._hass?.language)}</span>`:p:t.favorite?r`<span class="mark">${u("heart")}</span>`:p,v=s&&this._qSelecting,b=v&&this._qPicked.has(t.item_id),f=s&&!n&&!v&&!!this._player&&tt(t),$=r`<button
      class="q-main"
      ?disabled=${!!n}
      role=${v?"checkbox":p}
      aria-checked=${v?b?"true":"false":p}
      aria-expanded=${s&&!c&&!n&&!v?_?"true":"false":p}
      @click=${()=>{n||(s?v?this._pickQueued(t):c?this._openSheet({kind:"item",item:gi(t),queueItemId:t.item_id}):this._selected=_?null:t.item_id:this._open("queue"))}}
    >
        ${v&&!n?r`<span class="pick mx-fade-in" aria-hidden="true">${u("check")}</span>`:p}
        ${t.image?r`<img class="q-art" src=${t.image} alt="" loading="lazy" draggable="false" />`:r`<span class="q-art">${u("music")}</span>`}
        <span class="q-text">
          <span class="q-title">${t.title}</span>
          <span class="q-artist ver-line">${vs(e,t,f?()=>this._swapVersion(t):void 0)}<span class="who">${t.artists.join(", ")}</span></span>
        </span>
        ${ht(t.tags,this._snapshot?.tags)} ${m}
        <span class="q-time">${t.duration?J(t.duration):""}</span>
    </button>`;if(!s)return r`<div class="q-row mx-row-in ${t.blocked?"blocked":""}" style="--i:${i}" data-flip=${t.item_id}>${$}</div>`;let k=this._queueSwipe(e),C=!!a&&!!(t.song_id||t.uri),A=!!n&&!n.restoring,M=r`<button
      class="btn small"
      aria-label=${e("more_actions")}
      title=${e("more_actions")}
      @click=${()=>this._openSheet({kind:"item",item:gi(t),queueItemId:t.item_id})}
    >
      ${u("more")}
    </button>`;return r`<cloudless-mixtape-swipe
      class="q-row mx-row-in ${_&&!v?"open":""} ${b?"picked":""} ${t.blocked?"blocked":""}"
      style="--i:${i}"
      data-flip=${this._aliases.get(t.item_id)??t.item_id}
      data-item=${t.item_id}
      ?disabled=${!!n||v}
      .removed=${A}
      .removedText=${e("removed_mark")}
      .undoText=${e("undo")}
      .undoable=${!!n?.undo}
      .longPress=${!n&&!v}
      .start=${k.start}
      .end=${k.end}
      @mx-swipe=${L=>void this._queueAction(L.detail.id,t,L.detail.row)}
      @mx-undo=${()=>void this._undoGhost(t.item_id)}
      @mx-longpress=${L=>this._dragFrom(L.detail.row,L.detail.pointerId,L.detail.y)}
    >
      <div class="q-line">
        ${$}
        ${c&&!n&&!v?r`<span class="q-inline">
              <button class="btn small" aria-label=${e("play_next")} title=${e("play_next")} @click=${()=>this._queueAction("next",t)}>
                ${u("playNext")}
              </button>
              <button class="btn small" aria-label=${e("remove")} title=${e("remove")} @click=${()=>this._queueAction("remove",t)}>${u("trash")}</button>
              ${C?this._rateButton(e,t,!0):p} ${M}
            </span>`:p}
        ${n||v?p:r`<span
              class="q-grip"
              data-noswipe
              aria-hidden="true"
              title=${e("drag_row")}
              @pointerdown=${L=>this._grip(L)}
              @click=${L=>L.stopPropagation()}
            >
              ${u("drag")}
            </span>`}
      </div>
      ${c||n||v?p:r`<cloudless-mixtape-fold
            data-noswipe
            .open=${_}
            .content=${()=>r`<div class="q-actions">
              ${C?this._rateButton(e,t,!1):r`<span></span>`}
              <span class="q-buttons">
                <button class="btn small" aria-label=${e("play_now")} title=${e("play_now")} @click=${()=>this._queueAction("play",t)}>${u("play")}</button>
                <button class="btn small" aria-label=${e("play_next")} title=${e("play_next")} @click=${()=>this._queueAction("next",t)}>
                  ${u("playNext")}
                </button>
                <button class="btn small" aria-label=${e("remove")} title=${e("remove")} @click=${()=>this._queueAction("remove",t)}>${u("trash")}</button>
                ${M}
              </span>
            </div>`}
          ></cloudless-mixtape-fold>`}
    </cloudless-mixtape-swipe>`}_rateButton(e,t,s){let i=this._snapshot?.settings.rating_mode==="stars",n=i?t.rating!==null:t.favorite,a=u(i?n?"star":"starOutline":n?"heart":"heartOutline"),l={song_id:t.song_id,uri:t.uri,title:t.title,artists:t.artists,image:t.image,rating:t.rating,favorite:t.favorite,tags:t.tags},c=e("rate_song",{title:t.title}),_=()=>this._openSheet({kind:"rate",target:l});return s?r`<button class="btn small ${n?"rated":""}" aria-label=${c} title=${e("rate")} @click=${_}>${a}</button>`:r`<button class="rate-btn ${n?"rated":""}" aria-label=${c} @click=${_}>
      ${a}<span>${i&&n?(t.rating/20).toLocaleString(this._hass?.language):e("rate")}</span>
    </button>`}_queueSwipe(e){let t=this._hass?.language??"";return this._swipeCache?.language!==t&&(this._swipeCache={language:t,start:[{id:"next",label:e("play_next"),icon:"playNext",tone:"accent"},{id:"play",label:e("play_now"),icon:"play",tone:"muted"}],end:[{id:"remove",label:e("remove"),icon:"trash",tone:"danger",leaves:!0}]}),this._swipeCache}_renderSkeleton(e=6){return r`<div class="queue" aria-busy="true">
      ${Array.from({length:e},()=>r`<div class="skeleton"><i></i><span><b></b><b></b></span></div>`)}
    </div>`}_rowOf(e){return[...this.renderRoot.querySelectorAll("cloudless-mixtape-swipe")].find(t=>t.dataset.item===e)??null}_currentSong(e){let t=e?.song;if(!t||!this._snapshot)return null;let s=this._songOverride,i=s&&s.uri===t.uri?{...t,rating:s.rating,favorite:s.favorite}:t,n=this._songTags;return n&&n.uri===t.uri?{...i,tags:n.tags}:i}_renderSongTags(e,t){let s=Zs(t.tags,this._snapshot?.tags);if(!s.length)return p;let i=()=>this._openSheet({kind:"tags",title:e("tags_for",{title:t.title}),target:this._songTarget(t),known:t.tags}),n=s.slice(0,3);return r`${n.map(a=>r`<button class="chip tag-mark mx-fade-in" style="--tag:${me(a.color)}" title=${e("tags_menu")} @click=${i}>
        <i class="dot"></i>${a.shared?u("people"):p}<span>${a.name}</span>
      </button>`)}${s.length>n.length?r`<button class="chip tag-mark" title=${s.slice(3).map(a=>a.name).join(", ")} @click=${i}><span>+${s.length-n.length}</span></button>`:p}`}_songTarget(e){return e.song_id?{song_ids:[e.song_id]}:{uris:[e.uri]}}_onTags(e){let t=new Set(e.target.uris??[]),s=new Set(e.target.song_ids??[]),i=c=>t.has(c.uri)||!!c.song_id&&s.has(c.song_id),n=c=>{let _=new Set((c??[]).filter(m=>!e.remove.includes(m)));return e.add.forEach(m=>_.add(m)),[..._]};this._queue&&(this._queue={...this._queue,items:this._queue.items.map(c=>i(c)?{...c,tags:n(c.tags)}:c)});let a=this._sheet;a?.kind==="rate"&&i(a.target)&&(this._sheet={kind:"rate",target:{...a.target,tags:n(a.target.tags)}});let l=this._currentSong(this._player);l&&i(l)&&(this._songTags={uri:l.uri,tags:n(l.tags)}),this._library()?.patchTags?.(e)}_media(e,t={}){let s=this._entityId;!s||!this._hass||this._hass.callService("media_player",e,{entity_id:s,...t}).catch(i=>this._fail(i))}_playPause(e){this._playOverride=!e,window.clearTimeout(this._playTimer),this._playTimer=window.setTimeout(()=>this._playOverride=null,2500),this._media(e?"media_pause":"media_play")}_mute(e){this._media("volume_mute",{is_volume_muted:e})}_volumeInput(e){window.clearTimeout(this._volumeTimer);let t=Number(e.target.value)/100;this._volumeOverride=t,Date.now()-this._volumeSentAt>=Ao&&(this._volumeSentAt=Date.now(),this._media("volume_set",{volume_level:t}))}_volumeChange(e){let t=Number(e.target.value)/100;this._media("volume_set",{volume_level:t}),window.clearTimeout(this._volumeTimer),this._volumeTimer=window.setTimeout(()=>this._volumeOverride=null,1500)}_swipeStart(e){this._swipe={x:e.clientX,y:e.clientY}}_swipeEnd(e){let t=this._swipe;if(this._swipe=null,!t)return;let s=e.clientX-t.x,i=e.clientY-t.y;Math.abs(s)>=Eo&&Math.abs(s)>Math.abs(i)*1.5?this.config.swipe!==!1&&this._media(s<0?"media_next_track":"media_previous_track"):Math.abs(s)<8&&Math.abs(i)<8&&!this.dialog&&this._tier!=="large"&&this._open(this._startTab())}_pressStart(){this._pressCancel();let e={long:!1,timer:window.setTimeout(()=>{e.long=!0,this._open("mix")},To)};this._press=e}_pressEnd(){let e=this._press;this._pressCancel(),e&&!e.long&&this._toggleRotation()}_pressCancel(){this._press&&window.clearTimeout(this._press.timer),this._press=null}async _toggleRotation(){let e=this._player;e&&(e.rotation?await this._ws({type:"cloudless_mixtape/rotation/stop",player_id:e.player_id}):await this._startRotation(e,{type:"cloudless_mixtape/rotation/start",player_id:e.player_id}))}async _startPreset(e){let t=this._player;if(!t)return;let s={type:"cloudless_mixtape/rotation/start",player_id:t.player_id,preset:e};t.rotation?await this._ws(s):await this._startRotation(t,s)}async _startRotation(e,t){let s=this._hass?await ws(this._hass,e):0;if(!s){await this._ws(t);return}let i=x(this._hass),n=a=>void this._ws({...t,upcoming:a});this._showToast({text:i("waiting_question",{n:s}),actions:[{label:i("replace"),run:()=>n("replace"),primary:!0},{label:i("start_after"),run:()=>n("keep")},{label:i("cancel"),run:()=>{}}]})}async _rate(e,t,s,i,n=!1){let a=x(this._hass),l=e.rating!==void 0,c=l?{type:"cloudless_mixtape/rate",...t,rating:e.rating}:{type:"cloudless_mixtape/favorite",...t,favorite:e.favorite},_={uri:s.uri,rating:l?e.rating:s.rating,favorite:l?s.favorite:e.favorite};i?this._songOverride=_:this._patchQueue(s.uri,_),this._patchRateSheet(s.uri,_);let m=await this._ws(c);if(i&&(this._songOverride=null),!m||m===!0){i||this._patchQueue(s.uri,s),this._patchRateSheet(s.uri,s);return}let v={rating:m.rating,favorite:!!m.favorite};if(this._patchQueue(s.uri,{...v,song_id:m.song_id}),this._patchRateSheet(s.uri,{...v,song_id:m.song_id}),this._library()?.patchSong(s.uri,{...v,song_id:m.song_id}),n)return;let b=()=>void this._rate(l?{rating:s.rating}:{favorite:s.favorite},{song_id:m.song_id},{uri:s.uri,...v},i,!0),f;l?e.rating===null?f=a("rated_none"):e.rating===20?f=a("rated_star"):f=a("rated_stars",{n:(e.rating/20).toLocaleString(this._hass?.language)}):f=a(e.favorite?"favorite_on":"favorite_off"),this._showToast({text:f,undo:b})}_patchRateSheet(e,t){let s=this._sheet;s?.kind==="rate"&&s.target.uri===e&&(this._sheet={kind:"rate",target:{...s.target,...t}})}_library(){return this.renderRoot.querySelector("cloudless-mixtape-library")}_bumpQueue(){an(this.renderRoot.querySelector('.tabs [data-tab="queue"]')??this.renderRoot.querySelector(".next-up"))}_patchQueue(e,t){!this._queue||!e||(this._queue={...this._queue,items:this._queue.items.map(s=>s.uri===e?{...s,...t}:s)})}async _queueAction(e,t,s){if(e==="remove")return this._removeQueued(t,s);let i=this._player;if(!i)return;let n=x(this._hass);await this._ws({type:`cloudless_mixtape/queue/${e}`,player_id:i.player_id,item_id:t.item_id})&&(this._selected=null,window.setTimeout(()=>Pt(this._rowOf(t.item_id)),320*W(this)),e==="next"&&this._showToast({text:n("moved_next",{title:t.title})}))}async _removeQueued(e,t){let s=this._player;if(!s||this._ghosts.has(e.item_id))return;let i=this._queue?.items??[],n=i.findIndex(m=>m.item_id===e.item_id),a=n>0?i[n-1].item_id:null;if(t||await this._rowOf(e.item_id)?.flyOut(-1),this._selected=null,this._setGhost(e.item_id,{item:e,prev:a,index:Math.max(n,0),restoring:!1}),!await this._ws({type:"cloudless_mixtape/queue/remove",player_id:s.player_id,item_id:e.item_id})){this._dropGhost(e.item_id);return}let c=e.uri&&n>=0?async()=>!!await this._ws({type:"cloudless_mixtape/queue/add",player_id:s.player_id,uris:[e.uri],position:n}):void 0,_=this._ghosts.get(e.item_id);_&&this._setGhost(e.item_id,{..._,undo:c}),this._ghostTimers.set(e.item_id,window.setTimeout(()=>void this._vanishGhost(e.item_id),ga))}_setGhost(e,t){let s=new Map(this._ghosts);s.set(e,t),this._ghosts=s}_dropGhost(e){if(window.clearTimeout(this._ghostTimers.get(e)),this._ghostTimers.delete(e),!this._ghosts.has(e))return;let t=new Map(this._ghosts);t.delete(e),this._ghosts=t}async _vanishGhost(e){let t=this._ghosts.get(e);if(!t||t.restoring)return;let s=this._rowOf(e);s?.isConnected&&await s.vanish(),this._dropGhost(e)}async _undoGhost(e){let t=this._ghosts.get(e);if(!t?.undo||t.restoring)return;if(window.clearTimeout(this._ghostTimers.get(e)),this._setGhost(e,{...t,restoring:!0}),!await t.undo()){let i=this._ghosts.get(e);i&&this._setGhost(e,{...i,restoring:!1}),this._ghostTimers.set(e,window.setTimeout(()=>void this._vanishGhost(e),ga));return}this._ghostTimers.set(e,window.setTimeout(()=>this._dropGhost(e),4e3))}_settleGhosts(e,t){let s=[...this._ghosts.entries()].filter(([,a])=>a.restoring);if(!s.length)return;let i=new Set(e?.items.map(a=>a.item_id)??[]),n=t.items.filter(a=>!i.has(a.item_id));for(let[a,l]of s){let c=n.find(_=>_.uri===l.item.uri&&!this._aliases.has(_.item_id));c&&(this._aliases.set(c.item_id,this._aliases.get(a)??a),this._dropGhost(a))}}_grip(e){if(e.pointerType==="mouse"&&e.button!==0)return;let t=e.currentTarget.closest("cloudless-mixtape-swipe");t&&(e.preventDefault(),e.stopPropagation(),this._dragFrom(t,e.pointerId,e.clientY))}_queueRows(){return[...this.renderRoot.querySelectorAll(".queue cloudless-mixtape-swipe.q-row:not([removed])")]}_dragFrom(e,t,s){!this._queue||!this._player||(this._selected=null,ys({scroller:()=>this.renderRoot.querySelector(".panel-body"),rows:()=>this._queueRows(),drop:(i,n,a)=>{let l=this._queueRows().map(c=>c.dataset.item);this._moveQueued(i.dataset.item,l,n,a)},hover:(i,n,a)=>{let l=this._queue?.items.find(_=>_.item_id===i.dataset.item),c=!!this._player?.rotation&&!!l?.auto&&a<n;c?i.dataset.becomes=x(this._hass)("queue_yours"):delete i.dataset.becomes,this.renderRoot.querySelector(".queue h3.yours")?.classList.toggle("drop-target",c)},end:()=>{delete e.dataset.becomes,this.renderRoot.querySelector(".queue h3.yours")?.classList.remove("drop-target")}},e,t,s))}_moveBy(e,t){let s=this._queueRows().map(a=>a.dataset.item),i=s.indexOf(e),n=i+t;i<0||n<0||n>=s.length||this._moveQueued(e,s,i,n)}async _moveQueued(e,t,s,i){let n=this._queue,a=this._player;if(!n||!a)return;let l=[...t];l.splice(i,0,...l.splice(s,1));let c=new Map(n.items.map(A=>[A.item_id,A])),_=c.get(e);if(!_)return;let m=!!a.rotation&&_.auto&&i<s;if(m){l.splice(l.indexOf(e),1);let A=l.filter(M=>c.get(M)&&!c.get(M).auto).length;l.splice(A,0,e)}let v=m?{..._,auto:!1}:_,b=l.map(A=>A===e?v:c.get(A)).filter(A=>!!A),f=n.items.filter(A=>!l.includes(A.item_id)),$=[...b,...f],k=$.findIndex(A=>A.item_id===e);this._flipBefore=Xe(this.renderRoot.querySelector(".queue, .below")),this._queue={...n,items:$},!await this._ws({type:"cloudless_mixtape/queue/move",player_id:a.player_id,item_id:e,position:k})&&this._queue?.items===$&&(this._flipBefore=Xe(this.renderRoot.querySelector(".queue, .below")),this._queue=n)}async _ws(e){if(this._hass)try{return await this._hass.callWS(e)??!0}catch(t){this._fail(t);return}}_fail(e){this._showToast({text:x(this._hass)("failed",{detail:e?.message??String(e)})})}_onToast(e){e.stopPropagation(),this._showToast(e.detail)}_showToast(e){this._toast=e,this._toastOut=!1,this._toastId+=1,window.clearTimeout(this._toastTimer),this._toastTimer=window.setTimeout(()=>this._hideToast(),e.actions?So:ko)}_answer(e){this._hideToast(),e()}_hideToast(){let e=this._toast;e&&(this._toastOut=!0,window.clearTimeout(this._toastTimer),this._toastTimer=window.setTimeout(()=>{this._toast===e&&(this._toast=null,this._toastOut=!1)},200*W(this)))}_artLoaded(e){e.target.classList.add("loaded");let t=this._artPrev;t&&window.setTimeout(()=>{this._artPrev===t&&(this._artPrev="",this.requestUpdate())},600*W(this)+20)}_undo(){let e=this._toast?.undo;this._hideToast(),e?.()}_toggleLyrics(){this._lyricsOn=!this._lyricsOn,Ve(fa,this._lyricsOn?"1":"0")}_trackPause(e){let t=!!e&&e.state!=="playing"&&!!e.attributes.media_title,s=`${e?.entity_id}|${e?.attributes.media_title}`;if(!t){this._pausedAt=null,this._suggestHidden=!1,window.clearTimeout(this._pauseTimer);return}(this._pausedAt===null||s!==this._pauseKey)&&(this._pausedAt=Date.now(),this._pauseKey=s,window.clearTimeout(this._pauseTimer),this._pauseTimer=window.setTimeout(()=>this.requestUpdate(),this._pauseDelay+50))}get _pauseDelay(){return Math.max(0,Number(this.config.pause_delay??3))*1e3}_suggesting(e,t,s){return!t||s||!e||this._suggestHidden||he(this.config).pause_view==="none"||this._tier==="mini"||this._tier==="icon"||this._lyricsOn||this._pausedAt===null||Date.now()-this._pausedAt<this._pauseDelay?!1:(this._loadRecent(),!!this._recent?.length)}_loadRecent(){if(this._recentLoading||!this._hass)return;let e=this._recent?.length?5*6e4:3e4;this._recentAt&&Date.now()-this._recentAt<e||(this._recentLoading=!0,Vt(this._hass).then(t=>{this._recent=t,this._recentAt=Date.now(),this._recentLoading=!1}))}_renderTiles(e){this._loadRecent();let t=(this._recent??[]).slice(0,e);return t.length?r`<div class="tiles">
      ${t.map(s=>r`<button class="tile" title=${s.title} @click=${()=>this._playItem(s)}>
            ${s.image?r`<img src=${s.image} alt="" loading="lazy" />`:r`<span class="tile-art">${u("music")}</span>`}
            <span class="tile-name">${s.title}</span>
          </button>`)}
    </div>`:p}_renderSuggestions(e){return r`<div class="suggest" role="dialog" aria-label=${e("suggestions")}>
      <div class="suggest-head">
        <span>${e("suggestions")}</span>
        <button class="btn ghost" aria-label=${e("close")} @click=${()=>this._suggestHidden=!0}>${u("close")}</button>
      </div>
      ${this._renderTiles(12)}
    </div>`}async _playItem(e){let t=this._player;if(!t)return;this._suggestHidden=!0,await this._ws({type:"cloudless_mixtape/queue/add",player_id:t.player_id,uris:[e.uri],mode:"play"})&&this._showToast({text:x(this._hass)("playing_now",{title:e.title})})}_openSheet(e){if(e.kind==="versions"&&!e.info){this._prepareVersions(e);return}if(window.clearTimeout(this._sheetTimer),this._sheetOut=!1,this._sheet=e,this._sheetData=null,this._naming=!1,e.kind==="playlists"&&this._ws({type:"cloudless_mixtape/library/playlists"}).then(t=>{this._sheet===e&&(this._sheetData=Array.isArray(t)?t:[])}),e.kind==="menu"&&(this._removeAsked=!1,this._loadRelated(e)),e.kind==="item"&&e.item.media_type==="artist"&&this._hass){let t=e.item.uri;this._sheetFollow=null,this._hass.callWS({type:"cloudless_mixtape/follow/state",uri:t}).then(s=>{this._sheet===e&&(this._sheetFollow={uri:t,id:s?.following?s.follow_id??null:null})}).catch(()=>{})}}async _loadRelated(e){let t=this._currentSong(this._player),s=this._hass;if(!t?.uri||!s)return;if(this._related?.uri!==t.uri){let n=s.callWS({type:"cloudless_mixtape/library/related",uri:t.uri,...t.song_id?{song_id:t.song_id}:{}}).then(a=>({album:a?.album??null,artists:a?.artists??[]})).catch(()=>({album:null,artists:[]}));this._related={uri:t.uri,load:n}}this._sheetFollow=null;let i=(await this._related.load).artists[0];if(!(!i||this._sheet!==e))try{let n=await s.callWS({type:"cloudless_mixtape/follow/state",uri:i.uri});this._sheet===e&&(this._sheetFollow={uri:i.uri,id:n?.following?n.follow_id??null:null})}catch{}}async _goRelated(e,t,s=0){let i=x(this._hass),n=this._related,a=n?await n.load:null,l=e==="album"?a?.album:a?.artists.find(c=>c.title.toLowerCase()===t.toLowerCase())??a?.artists[s];if(!l){this._closeSheet(),this._showToast({text:i("go_missing",{name:t})});return}this._showInLibrary(l)}_showInLibrary(e){this._closeSheet(),this.dialog||this._tier==="large"?(this._libraryUsed=!0,this.tab="library",this.updateComplete.then(()=>this._library()?.show?.(e))):this._open("library",e)}async _removePlaying(e,t){if(K().confirm_library_remove&&!this._removeAsked){this._removeAsked=!0;return}let s=x(this._hass);this._closeSheet();let i=await this._ws({type:"cloudless_mixtape/library/remove",uri:e.uri});if(!i)return;let n=i===!0?void 0:i.restore_uri;this._showToast({text:s("removed_library",{title:t}),undo:n?()=>void this._addToLibrary(n,t):void 0})}async _blockPlaying(e,t){if(!e.song_id)return;let s=x(this._hass);this._closeSheet(),await this._ws({type:"cloudless_mixtape/title/change",action:"block",song_id:e.song_id,blocked:!0})&&(this._media("media_next_track"),this._showToast({text:s("blocked_done",{title:t}),undo:()=>void this._ws({type:"cloudless_mixtape/title/change",action:"block",song_id:e.song_id,blocked:!1})}))}async _toggleSheetFollow(e){let t=this._sheetFollow;if(!t||!this._hass)return;let s=x(this._hass);this._closeSheet();try{t.id!==null?(await this._hass.callWS({type:"cloudless_mixtape/follow/remove",follow_id:t.id}),this._showToast({text:s("unfollowed",{name:e.title})})):(await this._hass.callWS({type:"cloudless_mixtape/follow/add",uri:e.uri,name:e.title}),this._showToast({text:s("followed",{name:e.title})}))}catch(i){i?.code==="not_an_artist"||i?.code==="no_releases_source"?this._showToast({text:s("follow_unavailable")}):this._fail(i)}}_closeSheet(){let e=this._sheet;!e||this._sheetOut||(this._sheetOut=!0,window.clearTimeout(this._sheetTimer),this._sheetTimer=window.setTimeout(()=>{this._sheet===e&&this._sheetOut&&(this._sheet=null,this._sheetData=null),this._sheetOut=!1},230*W(this)))}_renderSheet(e,t){let s=this._sheet,i="",n=p;if(s.kind==="menu")i=this._entity?.attributes.media_title??e("more_actions"),n=this._renderMenu(e,t);else if(s.kind==="devices")i=e("devices"),n=this._renderDevices(e,t);else if(s.kind==="lights")i=e("lights"),n=r`<cloudless-mixtape-lights
        .hass=${this._hass}
        .player=${t?.player_id??""}
        .revision=${t?.light_show?.revision??0}
        .names=${a=>{let l=this._snapshot?.players.find(c=>c.player_id===a);return l?this._nameOf(l.entity_id,l.name):a}}
        @mx-toast=${this._onToast}
      ></cloudless-mixtape-lights>`;else if(s.kind==="sleep"){i=e("sleep_timer");let a=t?.sleep_until?Math.max(0,t.sleep_until-Date.now()/1e3):0;n=r`${a?r`<p class="sub">${e("sleep_left",{time:J(a)})}</p>`:p}
        <div class="chips">
          ${Mo.map(l=>r`<button class="pill" @click=${()=>this._sleep(l)}><span>${e("sleep_minutes",{n:l})}</span></button>`)}
          ${a?r`<button class="pill quiet" @click=${()=>this._sleep(0)}><span>${e("sleep_off")}</span></button>`:p}
        </div>`}else if(s.kind==="playlists"){i=e("add_playlist");let a=this._sheetData;n=r`<div class="sheet-list">
          <button class="sheet-item ${this._naming?"on":""}" @click=${()=>this._naming=!this._naming}>
            ${u("playlistAdd")}<span>${e("new_playlist")}</span>
          </button>
          <cloudless-mixtape-fold
            .open=${this._naming}
            .content=${()=>r`<form class="name-row" @submit=${l=>this._createPlaylist(l,s.uris,s.title)}>
              <input type="text" name="name" maxlength="80" required placeholder=${e("playlist_name")} aria-label=${e("playlist_name")} />
              <button class="pill primary">${e("create")}</button>
            </form>`}
          ></cloudless-mixtape-fold>
          ${a?a.length?a.map((l,c)=>r`<button class="sheet-item mx-row-in" style="--i:${c}" @click=${()=>this._addToPlaylist(l,s.uris)}>
                      ${u("queue")}<span>${l.title}</span>
                    </button>`):r`<p class="sub">${e("no_playlists")}</p>`:r`<div class="skeleton"><i></i><span><b></b><b></b></span></div>`}
        </div>`}else if(s.kind==="device"){i=e("play_on");let a=(this._snapshot?.players??[]).filter(l=>l.entity_id&&l.available&&l.player_id!==t?.player_id);n=r`<p class="sub">${s.title}</p>
        <div class="sheet-list">
          ${a.map(l=>r`<div class="sheet-device">
                <span>${this._nameOf(l.entity_id,l.name)}</span>
                <span class="chips">
                  <button class="pill primary" @click=${()=>this._playOn(l,s.uri,s.title,"play")}><span>${e("play_now")}</span></button>
                  <button class="pill" @click=${()=>this._playOn(l,s.uri,s.title,"next")}><span>${e("play_next")}</span></button>
                  <button class="pill" @click=${()=>this._playOn(l,s.uri,s.title,"end")}><span>${e("add_end")}</span></button>
                </span>
              </div>`)}
          ${a.length?p:r`<p class="sub">${e("no_devices")}</p>`}
        </div>`}else if(s.kind==="explain")i=e("why"),n=this._renderExplain(e,s.title,s.data);else if(s.kind==="radio"){i=e("radio");let a=K().radio_source;n=r`<p class="sub">${e("radio_like",{title:s.title})}</p>
        <div class="radio-source">
          <span>${e("radio_source")}</span>
          <div class="segmented">
            ${["library","catalog"].map(l=>r`<button class=${a===l?"on":""} @click=${()=>(le("radio_source",l),this.requestUpdate())}>
                  ${e(l==="library"?"radio_library":"radio_catalog")}
                </button>`)}
          </div>
        </div>
        <div class="radio-when">
          <button class="pill primary" @click=${()=>this._startRadio(s.uri,s.title,"play")}>${u("play")}<span>${e("radio_now")}</span></button>
          <button class="pill" @click=${()=>this._startRadio(s.uri,s.title,"next")}>${u("playNext")}<span>${e("play_next")}</span></button>
          <button class="pill" @click=${()=>this._startRadio(s.uri,s.title,"end")}>${u("addEnd")}<span>${e("later")}</span></button>
        </div>`}else if(s.kind==="rate"){let a=s.target,l=this._snapshot?.settings;i=e("rate"),n=r`<div class="rate-sheet">
        ${a.image?r`<img class="rate-art" src=${a.image} alt="" draggable="false" />`:r`<span class="rate-art">${u("music")}</span>`}
        <div class="rate-text">
          <b>${a.title}</b>
          <span class="sub">${a.artists.join(", ")}</span>
        </div>
        ${l?r`<cloudless-mixtape-rating
              class="rate-big"
              .mode=${l.rating_mode}
              .rating=${a.rating}
              .favorite=${a.favorite}
              .halfStars=${l.half_stars}
              .label=${e(l.rating_mode==="stars"?"rate":"favorite")}
              @rate=${c=>this._rate(c.detail,a.song_id?{song_id:a.song_id}:{uri:a.uri},a,!1)}
            ></cloudless-mixtape-rating>`:p}
        <cloudless-mixtape-tag-picker
          class="rate-tags"
          .hass=${this._hass}
          .tags=${this._snapshot?.tags??[]}
          .target=${this._songTarget(a)}
          .known=${a.tags}
        ></cloudless-mixtape-tag-picker>
      </div>`}else if(s.kind==="tags")i=e("tags"),n=r`<p class="sub">${s.title}</p>
        <cloudless-mixtape-tag-picker
          .hass=${this._hass}
          .tags=${this._snapshot?.tags??[]}
          .target=${s.target}
          .known=${s.known}
        ></cloudless-mixtape-tag-picker>`;else if(s.kind==="title")i=e("title_info"),n=r`<cloudless-mixtape-title-info
        .hass=${this._hass}
        .settings=${this._snapshot?.settings}
        .songId=${s.song_id}
        .canPlay=${!!t}
      ></cloudless-mixtape-title-info>`;else if(s.kind==="versions")i=e(s.mode==="swap"?"swap_version":s.mode==="queue"?"queue_as":"play_as"),n=r`<p class="sub">${s.item.title}</p>
        <cloudless-mixtape-version-chooser
          .hass=${this._hass}
          .settings=${this._snapshot?.settings}
          .info=${s.info??null}
          .mode=${s.mode}
          .current=${s.item.song_id??0}
        ></cloudless-mixtape-version-chooser>`;else if(s.kind==="item"){let a=s.item,l=this._queue?.items.find(c=>c.item_id===s.queueItemId);i=a.title,n=r`<div class="sheet-list">
        ${t&&l?r`<button class="sheet-item" @click=${()=>(this._closeSheet(),this._queueAction("play",l))}>${u("play")}<span>${e("play_now")}</span></button>
              <button class="sheet-item" @click=${()=>(this._closeSheet(),this._queueAction("next",l))}>${u("playNext")}<span>${e("play_next")}</span></button>
              <button class="sheet-item" @click=${()=>(this._closeSheet(),this._queueAction("remove",l))}>${u("trash")}<span>${e("remove")}</span></button>
              ${this._renderMoveItems(e,l)}
              ${tt(l)?r`<button class="sheet-item" @click=${()=>this._swapVersion(l)}>${u("swap")}<span>${e("swap_version")}</span></button>`:p}
              ${t.rotation&&l.auto&&l.song_id?r`<button class="sheet-item" @click=${()=>this._why(l.song_id,l.title)}>${u("help")}<span>${e("why")}</span></button>`:p}`:t?r`<button class="sheet-item" @click=${()=>this._queueUri(a,"play")}>${u("play")}<span>${e("play_now")}</span></button>
                ${s.from?r`<button class="sheet-item" @click=${()=>(this._closeSheet(),s.from?.())}>${u("playFrom")}<span>${e("play_from")}</span></button>`:p}
                ${a.media_type!=="track"?r`<button class="sheet-item" @click=${()=>this._queueUri(a,"play",!1,!0)}>
                      ${u("shuffle")}<span>${e("shuffle_play_long")}</span>
                    </button>`:p}
                <button class="sheet-item" @click=${()=>this._queueUri(a,"next")}>${u("playNext")}<span>${e("play_next")}</span></button>
                <button class="sheet-item" @click=${()=>this._queueUri(a,"end")}>${u("addEnd")}<span>${e("add_end")}</span></button>
                ${tt(a)?r`<button class="sheet-item" @click=${()=>this._openSheet({kind:"versions",item:a,mode:"play",ask:!0})}>
                        ${u("swap")}<span>${e("play_as")}</span>
                      </button>
                      <button class="sheet-item" @click=${()=>this._openSheet({kind:"versions",item:a,mode:"queue",ask:!0})}>
                        ${u("swap")}<span>${e("queue_as")}</span>
                      </button>`:p}`:p}
        ${a.media_type==="track"&&a.song_id?r`<button class="sheet-item" @click=${()=>this._openSheet({kind:"title",song_id:a.song_id,title:a.title})}>
              ${u("info")}<span>${e("title_info")}</span>
            </button>`:p}
        ${a.media_type==="artist"&&this._sheetFollow?.uri===a.uri?r`<button class="sheet-item ${this._sheetFollow.id!==null?"on":""}" @click=${()=>this._toggleSheetFollow(a)}>
              ${u("bell")}<span>${e(this._sheetFollow.id!==null?"unfollow":"follow")}</span>
            </button>`:p}
        ${!a.in_library&&a.media_type!=="tag"?r`<button class="sheet-item" @click=${()=>this._addToLibrary(a.uri,a.title)}>${u("libAdd")}<span>${e("add_library")}</span></button>`:p}
        ${a.media_type==="track"?r`<button class="sheet-item" @click=${()=>this._openSheet({kind:"playlists",uris:[a.uri],title:a.title})}>
              ${u("queue")}<span>${e("add_playlist")}</span>
            </button>`:p}
        <button
          class="sheet-item"
          @click=${()=>this._openSheet({kind:"tags",title:e("tags_for",{title:a.title}),target:a.media_type==="track"?this._songTarget(a):{uris:[a.uri]},known:a.media_type==="track"?a.tags:void 0})}
        >
          ${u("tag")}<span>${e(a.media_type==="track"?"tags_menu":"tags_all_songs")}</span>
        </button>
        <button class="sheet-item" @click=${()=>this._openSheet({kind:"device",uri:a.uri,title:a.title})}>
          ${u("speakers")}<span>${e("play_on")}</span>
        </button>
        ${a.media_type==="track"&&t?r`<button class="sheet-item" @click=${()=>this._radio(a.uri,a.title)}>${u("radio")}<span>${e("radio")}</span></button>`:p}
      </div>`}return r`<div class="sheet-wrap ${this._sheetOut?"out":""}" @click=${this._closeSheet}>
      <div class="sheet" role="dialog" aria-label=${i} @click=${a=>a.stopPropagation()}>
        <div class="sheet-head">
          <b>${i}</b>
          <button class="btn small" aria-label=${e("close")} @click=${this._closeSheet}>${u("close")}</button>
        </div>
        ${oe(s.kind,r`<div class="sheet-body mx-fade-in">${n}</div>`)}
      </div>
    </div>`}_renderMoveItems(e,t){let s=this._queueRows().map(n=>n.dataset.item),i=s.indexOf(t.item_id);return i<0?p:r`${i>0?r`<button class="sheet-item" @click=${()=>(this._closeSheet(),this._moveBy(t.item_id,-1))}>
          ${u("arrowUp")}<span>${e("move_up")}</span>
        </button>`:p}
    ${i<s.length-1?r`<button class="sheet-item" @click=${()=>(this._closeSheet(),this._moveBy(t.item_id,1))}>
          ${u("arrowDown")}<span>${e("move_down")}</span>
        </button>`:p}`}_hasLights(e){return!e||e.light_show===void 0?!1:!!e.light_show||Object.keys(this._hass?.states??{}).some(t=>t.startsWith("light."))}_renderMenu(e,t){let s=this._entity,i=this._currentSong(t),n=Number(s?.attributes.supported_features??0),a=String(s?.attributes.repeat??"off"),l=t?.sleep_until?Math.max(0,t.sleep_until-Date.now()/1e3):0,c=s?.attributes.media_title??"",_=(i?.artists??[]).filter(Boolean).slice(0,3),m=this._sheetFollow,v=_[0]??"";return r`<div class="sheet-list">
      <button class="sheet-item ${this._lyricsOn?"on":""}" @click=${()=>(this._toggleLyrics(),this._closeSheet())}>
        ${u("quote")}<span>${e("lyrics")}</span>
      </button>
      ${t?r`<button class="sheet-item" @click=${()=>this._openSheet({kind:"devices"})}>${u("speakers")}<span>${e("devices")}</span></button>
            <button class="sheet-item" @click=${()=>this._openSheet({kind:"sleep"})}>
              ${u("sleep")}<span>${e("sleep_timer")}</span>${l?r`<em>${J(l)}</em>`:p}
            </button>`:p}
      ${this._hasLights(t)?r`<button class="sheet-item ${t.light_show?"on":""}" @click=${()=>this._openSheet({kind:"lights"})}>${u("bulb")}<span>${e("lights")}</span></button>`:p}
      ${t?.light_show&&i?.song_id?r`<cloudless-mixtape-lights-song .hass=${this._hass} .song=${i.song_id} @mx-toast=${this._onToast}></cloudless-mixtape-lights-song>`:p}
      ${t&&i?.uri?r`<button class="sheet-item" @click=${()=>this._radio(i.uri,c)}>${u("radio")}<span>${e("radio")}</span></button>`:p}
      ${t?.rotation&&i?.song_id?r`<button class="sheet-item" @click=${()=>this._why(i.song_id,c)}>${u("help")}<span>${e("why")}</span></button>`:p}
      ${i?.uri&&(i.album||_.length)?r`<hr class="sheet-sep" />
            ${i.album?r`<button class="sheet-item" @click=${()=>this._goRelated("album",i.album)}>${u("music")}<span>${e("go_album")}</span><em>${i.album}</em></button>`:p}
            ${_.map((b,f)=>r`<button class="sheet-item" @click=${()=>this._goRelated("artist",b,f)}>${u("person")}<span>${e("go_artist")}</span><em>${b}</em></button>`)}
            ${m?r`<button
                  class="sheet-item ${m.id!==null?"on":""}"
                  @click=${()=>this._toggleSheetFollow({uri:m.uri,title:v})}
                >
                  ${u("bell")}<span>${e(m.id!==null?"unfollow":"follow")}</span><em>${v}</em>
                </button>`:p}`:p}
      <hr class="sheet-sep" />
      ${i?.song_id?r`<button class="sheet-item" @click=${()=>this._openSheet({kind:"title",song_id:i.song_id,title:c})}>${u("info")}<span>${e("title_info")}</span></button>`:p}
      ${i&&!i.in_library&&i.uri?r`<button class="sheet-item" @click=${()=>this._addToLibrary(i.uri,c)}>${u("libAdd")}<span>${e("add_library")}</span></button>`:p}
      ${i&&i.in_library&&i.uri?r`<button class="sheet-item ${this._removeAsked?"on":""}" @click=${()=>this._removePlaying(i,c)}>
            ${u("libRemove")}<span>${e(this._removeAsked?"remove_library_sure":"remove_library")}</span>
          </button>`:p}
      ${i?.uri?r`<button class="sheet-item" @click=${()=>this._openSheet({kind:"playlists",uris:[i.uri],title:c})}>
              ${u("queue")}<span>${e("add_playlist")}</span>
            </button>
            <button
              class="sheet-item"
              @click=${()=>this._openSheet({kind:"tags",title:e("tags_for",{title:c}),target:this._songTarget(i),known:i.tags})}
            >
              ${u("tag")}<span>${e("tags_menu")}</span>
            </button>`:p}
      ${i?.song_id?r`<button class="sheet-item" @click=${()=>this._blockPlaying(i,c)}>${u("block")}<span>${e("block_song")}</span></button>`:p}
      <hr class="sheet-sep" />
      ${n&Co&&!t?.rotation?r`<button
            class="sheet-item ${s?.attributes.shuffle?"on":""}"
            @click=${()=>this._media("shuffle_set",{shuffle:!s?.attributes.shuffle})}
          >
            ${u("shuffle")}<span>${e("ma_shuffle")}</span>
          </button>`:p}
      ${n&Ro?r`<button
            class="sheet-item ${a!=="off"?"on":""}"
            @click=${()=>this._media("repeat_set",{repeat:a==="off"?"all":a==="all"?"one":"off"})}
          >
            ${u(a==="one"?"repeatOnce":"repeat")}<span>${e(`repeat_${a==="one"?"one":a==="all"?"all":"off"}`)}</span>
          </button>`:p}
      <button class="sheet-item" @click=${()=>(this._closeSheet(),this._openParty())}>${u("party")}<span>${e("party_view")}</span></button>
      ${!this.dialog&&!this.page&&this._tier!=="large"?r`<button class="sheet-item" @click=${()=>(this._closeSheet(),this._open(this._startTab()))}>${u("expand")}<span>${e("open_player")}</span></button>`:p}
    </div>`}_renderExplain(e,t,s){if(!s)return r`<p class="sub">${e("loading")}</p>`;if(s.excluded||!s.share)return r`<p class="sub">${t}</p><p>${e("why_excluded")}</p>`;let i=this._hass?.language??"en",n=(_,m=2)=>_.toLocaleString(i,{maximumFractionDigits:m}),a=os(e,s.interval_days),c=this._snapshot?.settings.rating_mode==="stars"?s.rating===null||s.rating===void 0?"\u2013":`${n((s.rating??0)/20,1)} \u2605`:s.favorite?"\u2665":"\u2013";return r`<p class="sub">${t}</p>
      <div class="why">
        ${a?r`<b class="why-big">${e("why_interval",{when:a})}</b>`:p}
        <span>${e("why_relative",{n:n(s.relative??1,1)})}</span>
        <span class="sub">${e("why_rank",{rank:(s.rank??0).toLocaleString(i),songs:s.songs.toLocaleString(i)})}</span>
        <div class="why-factors">
          <span>${e("why_rating")}</span><span>${c}</span><b>${e("why_factor",{n:n(s.rating_factor??1)})}</b>
          <span>${e("why_age")}</span><span>${e("why_age_days",{n:Je(s.age_days??0,i)})}</span><b>${e("why_factor",{n:n(s.age_factor??1)})}</b>
          ${s.skip_factor!==null&&s.skip_factor!==void 0?r`<span>${e("why_skips")}</span><span>${s.skipped_plays??0}</span><b>${e("why_factor",{n:n(s.skip_factor)})}</b>`:p}
        </div>
        <span class="sub">${e("why_plays",{done:s.completed_plays??0,skipped:s.skipped_plays??0})}</span>
      </div>`}async _why(e,t){let s=this._player;if(!s)return;let i={kind:"explain",title:t,data:null};this._openSheet(i);let n=await this._ws({type:"cloudless_mixtape/rotation/explain",song_id:e,player_id:s.player_id});this._sheet===i&&n&&n!==!0?this._sheet={...i,data:n}:this._sheet===i&&this._closeSheet()}async _sleep(e){let t=this._player;if(!t)return;let s=x(this._hass);await this._ws({type:"cloudless_mixtape/sleep",player_id:t.player_id,minutes:e})&&(this._closeSheet(),this._showToast({text:e?s("sleep_set",{n:e}):s("sleep_cleared")}))}_radio(e,t){this._player&&this._openSheet({kind:"radio",uri:e,title:t})}async _startRadio(e,t,s){let i=this._player;if(!i)return;let n=x(this._hass);this._closeSheet();let a=K().radio_source,l=await this._ws({type:"cloudless_mixtape/radio",player_id:i.player_id,uri:e,mode:s,source:a});if(!l)return;let c=l===!0?void 0:l.added,_=l===!0?[]:l.item_ids??[];if(c===0){this._showToast({text:n("radio_none")});return}this._bumpQueue();let m=_.length?async()=>{for(let b of _)if(!await this._ws({type:"cloudless_mixtape/queue/remove",player_id:i.player_id,item_id:b}))return;this._showToast({text:n("radio_removed")})}:void 0,v=c??_.length;this._showToast({text:v?n(s==="play"?"radio_playing":"radio_queued",{n:v}):n("radio_started",{title:t}),undo:m})}async _queueUri(e,t,s=!1,i=!1){let n=this._player;if(!n)return;let a=x(this._hass);this._closeSheet();let l=tt(e);if(l&&t==="play"){this._prepareVersions({kind:"versions",item:e,mode:"play"});return}if(t==="play"&&!s&&this._entity?.state==="playing"){this._showToast({text:a("replace_question"),actions:[{label:a("replace"),run:()=>void this._queueUri(e,"play",!0,i),primary:!0},{label:a("rather_next"),run:()=>void this._queueUri(e,"next",!1,i)},{label:a("cancel"),run:()=>{}}]});return}let c=l?await this._chosenUri(e.song_id)??e.uri:e.uri;await this._enqueue(n,c,e.title,t,"",i)}async _chosenUri(e){try{return(await this._hass.callWS({type:"cloudless_mixtape/title/choose",song_id:e}))?.uri??null}catch{return null}}async _prepareVersions(e){let t=e.item.song_id;if(!t)return;let s=await this._ws({type:"cloudless_mixtape/title",song_id:t});if(!(!s||s===!0)){if(e.mode==="play"&&!e.ask&&s.always_preferred){let i=s.versions.find(n=>n.song_id===s.preferred_song&&Qs(n));if(i)return this._queueUri(zt(x(this._hass),i),"play")}this._openSheet({...e,info:s})}}_swapVersion(e){this._openSheet({kind:"versions",item:gi(e),mode:"swap",ask:!0,queueItemId:e.item_id})}async _onVersionChosen(e){let t=this._sheet;if(t?.kind!=="versions")return;let s=x(this._hass),i=e.version,n=zt(s,i);if(this._closeSheet(),e.always&&!await this._ws({type:"cloudless_mixtape/title/change",action:"prefer",song_id:i.song_id,always:!0}))return;if(e.mode!=="swap")return this._queueUri(n,e.mode);let a=this._player;if(!a||!t.queueItemId||i.song_id===t.item.song_id){e.always&&this._showToast({text:s("prefer_always_done",{title:n.title})});return}await this._ws({type:"cloudless_mixtape/queue/swap",player_id:a.player_id,item_id:t.queueItemId,song_id:i.song_id})&&(this._showToast({text:s("version_swapped",{title:n.title})}),this._queueKey="",this._loadQueue())}_onTitleChanged(e){let t=e.filter(i=>Object.keys(i.change).length);if(!t.length)return;let s=new Map(t.map(i=>[i.song_id,i.change]));this._queue&&(this._queue={...this._queue,items:this._queue.items.map(i=>{let n=i.song_id?s.get(i.song_id):void 0;return n?{...i,...n,rating:n.rating??null,favorite:n.favorite??i.favorite}:i})}),this._library()?.patchSongs(t)}async _enqueue(e,t,s,i,n="",a=!1){let l=x(this._hass),c=await this._ws({type:"cloudless_mixtape/queue/add",player_id:e.player_id,uris:[t],mode:i,...a?{shuffle:!0}:{}});if(!c)return;e.player_id===this._player?.player_id&&this._bumpQueue();let _=c===!0?[]:c.item_ids??[],m=i!=="play"&&_.length?async()=>{for(let b of _)if(!await this._ws({type:"cloudless_mixtape/queue/remove",player_id:e.player_id,item_id:b}))return;this._showToast({text:l("removed",{title:s})})}:void 0,v=l(a?"shuffle_playing":i==="play"?"playing_now":i==="next"?"moved_next":"added_end",{title:s});this._showToast({text:n?`${n}: ${v}`:v,undo:m})}async _addPlaying(e,t){if(this._addedUris=new Set([...this._addedUris,e]),await this._addToLibrary(e,t))return;let s=new Set(this._addedUris);s.delete(e),this._addedUris=s}async _addToLibrary(e,t){let s=x(this._hass),i=await this._ws({type:"cloudless_mixtape/library/add",uri:e});if(this._closeSheet(),!i)return!1;let n=i===!0?void 0:i.uri;this._library()?.markInLibrary(e,n);let a=n?async()=>{await this._ws({type:"cloudless_mixtape/library/remove",uri:n})&&(this._library()?.patchSong(n,{in_library:!1,uri:e}),this._showToast({text:s("removed_library",{title:t})}))}:void 0;return this._showToast({text:s("added_library",{title:t}),undo:a}),!0}async _addToPlaylist(e,t){let s=x(this._hass),i=await this._ws({type:"cloudless_mixtape/library/add_to_playlist",playlist_id:e.item_id,name:e.title,uris:t});this._closeSheet(),i&&this._showToast({text:s("added_playlist",{name:e.title}),undo:()=>void this._takeFromPlaylist(e,t)})}async _takeFromPlaylist(e,t){await this._ws({type:"cloudless_mixtape/library/remove_from_playlist",playlist_id:e.item_id,uris:t})&&this._showToast({text:x(this._hass)("removed",{title:e.title})})}async _createPlaylist(e,t,s){e.preventDefault();let i=e.target,n=String(new FormData(i).get("name")??"").trim();if(!n)return;let a=x(this._hass),l=await this._ws({type:"cloudless_mixtape/library/create_playlist",name:n});if(!l||l===!0)return;let c=await this._ws({type:"cloudless_mixtape/library/add_to_playlist",playlist_id:l.item_id,name:l.title,uris:t});this._closeSheet(),c&&this._showToast({text:a("added_new_playlist",{title:s,name:l.title||n}),undo:()=>void this._takeFromPlaylist(l,t)})}async _playOn(e,t,s,i){this._closeSheet(),await this._enqueue(e,t,s,i,e.name)}_open(e,t){if(this.dialog||this._tier==="large"){this.tab=e;return}this._closeDialog();let s=document.createElement("cloudless-mixtape-dialog");s.hass=this._hass,s.config={...this.config,size:"large",entity:this._entityId??this.config.entity},s.tab=e,s.item=t,s.addEventListener("mx-closed",()=>{this._dialogElement===s&&(this._dialogElement=null)}),document.body.appendChild(s),this._dialogElement=s}_openParty(){this._partyElement?.remove();let e=document.createElement("cloudless-mixtape-party");e.hass=this._hass,e.config=this.config,e.entity=this._entityId,e.addEventListener("mx-closed",()=>{this._partyElement===e&&(this._partyElement=null)}),document.body.appendChild(e),this._partyElement=e}_closeDialog(){this._dialogElement?.remove(),this._dialogElement=null}_requestClose(){this.dispatchEvent(new CustomEvent("mx-close",{bubbles:!0,composed:!0}))}};h([w({attribute:!1})],H.prototype,"config",2),h([w({type:Boolean,reflect:!0})],H.prototype,"dialog",2),h([w()],H.prototype,"tab",2),h([w({attribute:!1})],H.prototype,"openItem",2),h([g()],H.prototype,"_snapshot",2),h([g()],H.prototype,"_error",2),h([g()],H.prototype,"_tier",2),h([g()],H.prototype,"_stacked",2),h([g()],H.prototype,"_queue",2),h([g()],H.prototype,"_ghosts",2),h([g()],H.prototype,"_selected",2),h([g()],H.prototype,"_toast",2),h([g()],H.prototype,"_volumeOpen",2),h([g()],H.prototype,"_accent",2),h([g()],H.prototype,"_playOverride",2),h([g()],H.prototype,"_songOverride",2),h([g()],H.prototype,"_songTags",2),h([g()],H.prototype,"_qSelecting",2),h([g()],H.prototype,"_qPicked",2),h([g()],H.prototype,"_volumeOverride",2),h([g()],H.prototype,"_autoFolded",2),h([g()],H.prototype,"_handFolded",2),h([g()],H.prototype,"_goneOpen",2),h([g()],H.prototype,"_savingGroup",2),h([g()],H.prototype,"_groupName",2),h([g()],H.prototype,"_groupMenu",2),h([g()],H.prototype,"_renameText",2),h([g()],H.prototype,"_editMembers",2),h([g()],H.prototype,"_toastOut",2),h([g()],H.prototype,"_sheetOut",2),h([g()],H.prototype,"_wideList",2),h([g()],H.prototype,"_naming",2),h([g()],H.prototype,"_appEntity",2),h([g()],H.prototype,"_remote",2),h([g()],H.prototype,"_sheet",2),h([g()],H.prototype,"_sheetData",2),h([g()],H.prototype,"_lyricsOn",2),h([g()],H.prototype,"_recent",2),h([g()],H.prototype,"_suggestHidden",2),h([w({type:Boolean})],H.prototype,"page",2),h([g()],H.prototype,"_addedUris",2),h([g()],H.prototype,"_sheetFollow",2),h([g()],H.prototype,"_removeAsked",2);function gi(d){return{media_type:"track",uri:d.uri,item_id:d.item_id,provider:"",title:d.title,version:"",artists:d.artists,album:d.album,duration:d.duration,year:null,owner:"",image:d.image,favorite:d.favorite,in_library:d.in_library,song_id:d.song_id,rating:d.rating,tags:d.tags,title_id:d.title_id,version_kind:d.version_kind,version_label:d.version_label,versions:d.versions,title_rating:d.title_rating,blocked:d.blocked}}customElements.get("cloudless-mixtape-player")||customElements.define("cloudless-mixtape-player",H);var ot=class extends T{constructor(){super(...arguments);this.config={};this.tab="queue";this._previousFocus=null;this._onKey=e=>{e.key==="Escape"&&this.close()}}static{this.styles=E`
    :host {
      position: fixed;
      inset: 0;
      z-index: 1000;
      display: grid;
      place-items: center;
      background: rgba(0, 0, 0, 0.6);
      animation: fade 0.22s ease both;
    }
    :host([closing]) {
      animation: fade-out 0.2s ease both;
      pointer-events: none;
    }
    .frame {
      width: min(1180px, 100vw - 48px);
      height: min(760px, 100vh - 48px);
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 24px 80px rgba(0, 0, 0, 0.6);
      background: #101014;
      animation: zoom 0.32s cubic-bezier(0.2, 0.8, 0.2, 1) both;
    }
    :host([closing]) .frame {
      animation: zoom-out 0.2s cubic-bezier(0.4, 0, 1, 1) both;
    }
    @media (max-width: 760px), (max-height: 520px) {
      .frame {
        width: 100vw;
        height: 100vh;
        height: 100dvh;
        border-radius: 0;
      }
    }
    @keyframes fade {
      from {
        opacity: 0;
      }
    }
    @keyframes fade-out {
      to {
        opacity: 0;
      }
    }
    @keyframes zoom {
      from {
        transform: translateY(18px) scale(0.97);
        opacity: 0;
      }
    }
    @keyframes zoom-out {
      to {
        transform: translateY(12px) scale(0.98);
        opacity: 0;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      :host,
      :host([closing]),
      .frame,
      :host([closing]) .frame {
        animation: none;
      }
    }
    :host([lite]),
    :host([lite]) .frame {
      animation: none !important;
    }
  `}connectedCallback(){super.connectedCallback(),this._previousFocus=document.activeElement,window.addEventListener("keydown",this._onKey),this.setAttribute("role","dialog"),this.toggleAttribute("lite",he(this.config).effects==="lite"),this.setAttribute("aria-modal","true")}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey),this.dispatchEvent(new CustomEvent("mx-closed")),this._previousFocus instanceof HTMLElement&&this._previousFocus.focus?.()}close(){if(this.hasAttribute("closing"))return;if(he(this.config).effects==="lite"||window.matchMedia?.("(prefers-reduced-motion: reduce)").matches){this.remove();return}this.setAttribute("closing",""),window.setTimeout(()=>this.remove(),200)}render(){return r`<div class="frame" @click=${e=>e.stopPropagation()} @mx-close=${this.close}>
      <cloudless-mixtape-player dialog .hass=${this.hass} .config=${this.config} .tab=${this.tab} .openItem=${this.item}></cloudless-mixtape-player>
    </div>`}firstUpdated(){this.addEventListener("click",()=>this.close())}};h([w({attribute:!1})],ot.prototype,"hass",2),h([w({attribute:!1})],ot.prototype,"config",2),h([w()],ot.prototype,"tab",2),h([w({attribute:!1})],ot.prototype,"item",2);customElements.get("cloudless-mixtape-dialog")||customElements.define("cloudless-mixtape-dialog",ot);var Vo=["auto","icon","mini","compact","medium","large"],Bt=class extends T{constructor(){super(...arguments);this._config={}}static{this.styles=E`
    :host {
      display: block;
    }
    ha-card {
      display: block;
      overflow: hidden;
      border: none;
      background: #101014;
    }
    ha-card.icon {
      background: var(--ha-card-background, var(--card-background-color, #fff));
      border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, #e0e0e0));
    }
  `}setConfig(e){if(!e||typeof e!="object")throw new Error("Invalid configuration");if(e.size&&!Vo.includes(e.size))throw new Error(`Unknown size: ${e.size}`);this._config={...e}}getCardSize(){let e=this._config.size??"auto";return e==="icon"?1:e==="mini"?2:e==="large"?9:7}getGridOptions(){let e=this._config.size??"auto";return e==="icon"||e==="mini"?{columns:3,min_columns:2,rows:"auto"}:e==="large"?{columns:"full",min_columns:9,rows:"auto"}:{columns:6,min_columns:3,rows:"auto"}}static getConfigElement(){return document.createElement("cloudless-mixtape-card-editor")}static getStubConfig(){return{size:"auto"}}render(){return r`<ha-card class=${this._config.size==="icon"?"icon":""}>
      <cloudless-mixtape-player .hass=${this.hass} .config=${this._config}></cloudless-mixtape-player>
    </ha-card>`}};h([w({attribute:!1})],Bt.prototype,"hass",2),h([g()],Bt.prototype,"_config",2);customElements.get("cloudless-mixtape-card")||customElements.define("cloudless-mixtape-card",Bt);var Do=["auto","icon","mini","compact","medium","large"],xa={size:"auto",show_next:!0,show_volume:!0,swipe:!0,accent_from_cover:!0,lyrics_online:!0,pause_view:"overlay",effects:"full"},jt=class extends T{constructor(){super(...arguments);this._config={}}setConfig(e){this._config={...e}}render(){if(!this.hass)return p;let e=x(this.hass),s={entity:{filter:{domain:"media_player",integration:mt(this.hass).snapshot?.backend?.player_integration??"music_assistant"}}},i=[{name:"entity",selector:s},{name:"size",selector:{select:{mode:"dropdown",options:Do.map(n=>({value:n,label:e(`ed_size_${n}`)}))}}},{type:"grid",name:"",schema:[{name:"show_next",selector:{boolean:{}}},{name:"show_volume",selector:{boolean:{}}},{name:"swipe",selector:{boolean:{}}},{name:"accent_from_cover",selector:{boolean:{}}},{name:"lyrics_online",selector:{boolean:{}}}]},{name:"pause_view",selector:{select:{mode:"dropdown",options:["overlay","none"].map(n=>({value:n,label:e(`ed_pause_${n}`)}))}}},{name:"effects",selector:{select:{mode:"dropdown",options:["full","lite"].map(n=>({value:n,label:e(`ed_effects_${n}`)}))}}},{name:"view_assist_sensor",selector:{entity:{filter:{domain:"sensor"}}}},{name:"fallback_entity",selector:s}];return r`<ha-form
      .hass=${this.hass}
      .data=${{...xa,...this._config}}
      .schema=${i}
      .computeLabel=${n=>e(`ed_${n.name}`)}
      .computeHelper=${n=>n.name==="entity"?e("ed_entity_help"):void 0}
      @value-changed=${this._changed}
    ></ha-form>`}_changed(e){e.stopPropagation();let t={...this._config,...e.detail.value};for(let[s,i]of Object.entries(t))(i===""||i===null||i===void 0||xa[s]===i)&&delete t[s];this._config.type&&(t.type=this._config.type),this._config=t,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:t},bubbles:!0,composed:!0}))}};h([w({attribute:!1})],jt.prototype,"hass",2),h([g()],jt.prototype,"_config",2);customElements.get("cloudless-mixtape-card-editor")||customElements.define("cloudless-mixtape-card-editor",jt);var wa="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 512 512%22%3E%3Cdefs%3E%3ClinearGradient id=%22g%22 gradientUnits=%22userSpaceOnUse%22 x1=%2260%22 y1=%22460%22 x2=%22450%22 y2=%2270%22%3E%3Cstop offset=%220%22 stop-color=%22%237a1fa2%22/%3E%3Cstop offset=%22.55%22 stop-color=%22%23dd2f8c%22/%3E%3Cstop offset=%221%22 stop-color=%22%23ff96b4%22/%3E%3C/linearGradient%3E%3Cmask id=%22m%22 maskUnits=%22userSpaceOnUse%22 x=%220%22 y=%220%22 width=%22512%22 height=%22512%22%3E%3Cg transform=%22rotate(-8 214 316) translate(214 316) scale(.80) translate(-256 -256)%22%3E%3Crect x=%2224%22 y=%2292%22 width=%22464%22 height=%22328%22 rx=%2260%22 fill=%22%23fff%22/%3E%3Cpath d=%22M130 440l28-62a24 24 0 0 1 22-14h152a24 24 0 0 1 22 14l28 62z%22 fill=%22%23000%22/%3E%3Crect x=%2298%22 y=%22168%22 width=%22316%22 height=%22124%22 rx=%2262%22 fill=%22%23000%22/%3E%3Ccircle cx=%22160%22 cy=%22230%22 r=%2230%22 fill=%22%23fff%22/%3E%3Ccircle cx=%22352%22 cy=%22230%22 r=%2230%22 fill=%22%23fff%22/%3E%3C/g%3E%3C/mask%3E%3Cmask id=%22n%22 maskUnits=%22userSpaceOnUse%22 x=%220%22 y=%220%22 width=%22512%22 height=%22512%22%3E%3Cg transform=%22rotate(9 318 190) translate(318 190) scale(.74) translate(-256 -256)%22%3E%3Crect x=%2224%22 y=%2292%22 width=%22464%22 height=%22328%22 rx=%2260%22 fill=%22%23fff%22/%3E%3C/g%3E%3Cg transform=%22rotate(-8 214 316) translate(214 316) scale(.80) translate(-256 -256)%22%3E%3Crect x=%22-6%22 y=%2262%22 width=%22524%22 height=%22388%22 rx=%2290%22/%3E%3C/g%3E%3C/mask%3E%3C/defs%3E%3Crect width=%22512%22 height=%22512%22 fill=%22url(%23g)%22 mask=%22url(%23n)%22/%3E%3Crect width=%22512%22 height=%22512%22 fill=%22url(%23g)%22 mask=%22url(%23m)%22/%3E%3C/svg%3E";var Oo={size:"large"},Kt=class extends T{constructor(){super(...arguments);this.narrow=!1}static{this.styles=E`
    :host {
      display: block;
      height: 100%;
      min-height: 100vh;
      min-height: 100dvh;
      background: #101014;
      color: #fff;
    }
    .page {
      display: grid;
      grid-template-rows: auto minmax(0, 1fr);
      height: 100vh;
      height: 100dvh;
    }
    .bar {
      display: flex;
      align-items: center;
      gap: 8px;
      min-height: 56px;
      padding: 0 8px;
      padding-top: env(safe-area-inset-top, 0px);
      font-size: 20px;
      font-weight: 500;
      color: #fff;
      --mdc-icon-button-ink-color: #fff;
      --app-header-text-color: #fff;
    }
    cloudless-mixtape-player {
      display: block;
      min-height: 0;
      height: 100%;
    }
  `}render(){return r`<div class="page">
      ${this.narrow?r`<div class="bar"><ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button><img src=${wa} width="28" height="28" alt="" /><span>Mixtape</span></div>`:r`<span></span>`}
      <cloudless-mixtape-player dialog page .hass=${this.hass} .config=${Oo}></cloudless-mixtape-player>
    </div>`}};h([w({attribute:!1})],Kt.prototype,"hass",2),h([w({type:Boolean})],Kt.prototype,"narrow",2);customElements.get("cloudless-mixtape-panel")||customElements.define("cloudless-mixtape-panel",Kt);window.customCards=window.customCards??[];window.customCards.some(d=>d.type==="cloudless-mixtape-card")||window.customCards.push({type:"cloudless-mixtape-card",name:"Cloudless Mixtape",description:"Player for Music Assistant with ratings and Rotation",preview:!0,documentationURL:"https://github.com/MadisonMedia/cloudless-mixtape"});
