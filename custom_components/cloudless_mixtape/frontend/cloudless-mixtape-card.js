var ms=Object.defineProperty;var _s=Object.getOwnPropertyDescriptor;var h=(l,a,e,t)=>{for(var i=t>1?void 0:t?_s(a,e):a,s=l.length-1,n;s>=0;s--)(n=l[s])&&(i=(t?n(a,e,i):n(i))||i);return t&&i&&ms(a,e,i),i};var Ze=globalThis,Qe=Ze.ShadowRoot&&(Ze.ShadyCSS===void 0||Ze.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,St=Symbol(),ii=new WeakMap,Ve=class{constructor(a,e,t){if(this._$cssResult$=!0,t!==St)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=a,this.t=e}get styleSheet(){let a=this.o,e=this.t;if(Qe&&a===void 0){let t=e!==void 0&&e.length===1;t&&(a=ii.get(e)),a===void 0&&((this.o=a=new CSSStyleSheet).replaceSync(this.cssText),t&&ii.set(e,a))}return a}toString(){return this.cssText}},si=l=>new Ve(typeof l=="string"?l:l+"",void 0,St),C=(l,...a)=>{let e=l.length===1?l[0]:a.reduce((t,i,s)=>t+(n=>{if(n._$cssResult$===!0)return n.cssText;if(typeof n=="number")return n;throw Error("Value passed to 'css' function must be a 'css' function result: "+n+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+l[s+1],l[0]);return new Ve(e,l,St)},ni=(l,a)=>{if(Qe)l.adoptedStyleSheets=a.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of a){let t=document.createElement("style"),i=Ze.litNonce;i!==void 0&&t.setAttribute("nonce",i),t.textContent=e.cssText,l.appendChild(t)}},Tt=Qe?l=>l:l=>l instanceof CSSStyleSheet?(a=>{let e="";for(let t of a.cssRules)e+=t.cssText;return si(e)})(l):l;var{is:gs,defineProperty:fs,getOwnPropertyDescriptor:vs,getOwnPropertyNames:bs,getOwnPropertySymbols:ys,getPrototypeOf:xs}=Object,Ye=globalThis,ai=Ye.trustedTypes,ws=ai?ai.emptyScript:"",$s=Ye.reactiveElementPolyfillSupport,ze=(l,a)=>l,Ie={toAttribute(l,a){switch(a){case Boolean:l=l?ws:null;break;case Object:case Array:l=l==null?l:JSON.stringify(l)}return l},fromAttribute(l,a){let e=l;switch(a){case Boolean:e=l!==null;break;case Number:e=l===null?null:Number(l);break;case Object:case Array:try{e=JSON.parse(l)}catch{e=null}}return e}},Xe=(l,a)=>!gs(l,a),ri={attribute:!0,type:String,converter:Ie,reflect:!1,useDefault:!1,hasChanged:Xe};Symbol.metadata??=Symbol("metadata"),Ye.litPropertyMetadata??=new WeakMap;var oe=class extends HTMLElement{static addInitializer(a){this._$Ei(),(this.l??=[]).push(a)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(a,e=ri){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(a)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(a,e),!e.noAccessor){let t=Symbol(),i=this.getPropertyDescriptor(a,t,e);i!==void 0&&fs(this.prototype,a,i)}}static getPropertyDescriptor(a,e,t){let{get:i,set:s}=vs(this.prototype,a)??{get(){return this[e]},set(n){this[e]=n}};return{get:i,set(n){let r=i?.call(this);s?.call(this,n),this.requestUpdate(a,r,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(a){return this.elementProperties.get(a)??ri}static _$Ei(){if(this.hasOwnProperty(ze("elementProperties")))return;let a=xs(this);a.finalize(),a.l!==void 0&&(this.l=[...a.l]),this.elementProperties=new Map(a.elementProperties)}static finalize(){if(this.hasOwnProperty(ze("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(ze("properties"))){let e=this.properties,t=[...bs(e),...ys(e)];for(let i of t)this.createProperty(i,e[i])}let a=this[Symbol.metadata];if(a!==null){let e=litPropertyMetadata.get(a);if(e!==void 0)for(let[t,i]of e)this.elementProperties.set(t,i)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let i=this._$Eu(e,t);i!==void 0&&this._$Eh.set(i,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(a){let e=[];if(Array.isArray(a)){let t=new Set(a.flat(1/0).reverse());for(let i of t)e.unshift(Tt(i))}else a!==void 0&&e.push(Tt(a));return e}static _$Eu(a,e){let t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof a=="string"?a.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(a=>this.enableUpdating=a),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(a=>a(this))}addController(a){(this._$EO??=new Set).add(a),this.renderRoot!==void 0&&this.isConnected&&a.hostConnected?.()}removeController(a){this._$EO?.delete(a)}_$E_(){let a=new Map,e=this.constructor.elementProperties;for(let t of e.keys())this.hasOwnProperty(t)&&(a.set(t,this[t]),delete this[t]);a.size>0&&(this._$Ep=a)}createRenderRoot(){let a=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return ni(a,this.constructor.elementStyles),a}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(a=>a.hostConnected?.())}enableUpdating(a){}disconnectedCallback(){this._$EO?.forEach(a=>a.hostDisconnected?.())}attributeChangedCallback(a,e,t){this._$AK(a,t)}_$ET(a,e){let t=this.constructor.elementProperties.get(a),i=this.constructor._$Eu(a,t);if(i!==void 0&&t.reflect===!0){let s=(t.converter?.toAttribute!==void 0?t.converter:Ie).toAttribute(e,t.type);this._$Em=a,s==null?this.removeAttribute(i):this.setAttribute(i,s),this._$Em=null}}_$AK(a,e){let t=this.constructor,i=t._$Eh.get(a);if(i!==void 0&&this._$Em!==i){let s=t.getPropertyOptions(i),n=typeof s.converter=="function"?{fromAttribute:s.converter}:s.converter?.fromAttribute!==void 0?s.converter:Ie;this._$Em=i;let r=n.fromAttribute(e,s.type);this[i]=r??this._$Ej?.get(i)??r,this._$Em=null}}requestUpdate(a,e,t,i=!1,s){if(a!==void 0){let n=this.constructor;if(i===!1&&(s=this[a]),t??=n.getPropertyOptions(a),!((t.hasChanged??Xe)(s,e)||t.useDefault&&t.reflect&&s===this._$Ej?.get(a)&&!this.hasAttribute(n._$Eu(a,t))))return;this.C(a,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(a,e,{useDefault:t,reflect:i,wrapped:s},n){t&&!(this._$Ej??=new Map).has(a)&&(this._$Ej.set(a,n??e??this[a]),s!==!0||n!==void 0)||(this._$AL.has(a)||(this.hasUpdated||t||(e=void 0),this._$AL.set(a,e)),i===!0&&this._$Em!==a&&(this._$Eq??=new Set).add(a))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let a=this.scheduleUpdate();return a!=null&&await a,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,s]of this._$Ep)this[i]=s;this._$Ep=void 0}let t=this.constructor.elementProperties;if(t.size>0)for(let[i,s]of t){let{wrapped:n}=s,r=this[i];n!==!0||this._$AL.has(i)||r===void 0||this.C(i,void 0,s,r)}}let a=!1,e=this._$AL;try{a=this.shouldUpdate(e),a?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw a=!1,this._$EM(),t}a&&this._$AE(e)}willUpdate(a){}_$AE(a){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(a)),this.updated(a)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(a){return!0}update(a){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(a){}firstUpdated(a){}};oe.elementStyles=[],oe.shadowRootOptions={mode:"open"},oe[ze("elementProperties")]=new Map,oe[ze("finalized")]=new Map,$s?.({ReactiveElement:oe}),(Ye.reactiveElementVersions??=[]).push("2.1.2");var At=globalThis,oi=l=>l,Je=At.trustedTypes,li=Je?Je.createPolicy("lit-html",{createHTML:l=>l}):void 0,Lt="$lit$",le=`lit$${Math.random().toFixed(9).slice(2)}$`,Mt="?"+le,ks=`<${Mt}>`,be=document,Ne=()=>be.createComment(""),De=l=>l===null||typeof l!="object"&&typeof l!="function",Ht=Array.isArray,mi=l=>Ht(l)||typeof l?.[Symbol.iterator]=="function",Et=`[ 	
\f\r]`,Oe=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,di=/-->/g,pi=/>/g,fe=RegExp(`>|${Et}(?:([^\\s"'>=/]+)(${Et}*=${Et}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),ci=/'/g,hi=/"/g,_i=/^(?:script|style|textarea|title)$/i,Ct=l=>(a,...e)=>({_$litType$:l,strings:a,values:e}),o=Ct(1),gi=Ct(2),An=Ct(3),de=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),ui=new WeakMap,ve=be.createTreeWalker(be,129);function fi(l,a){if(!Ht(l)||!l.hasOwnProperty("raw"))throw Error("invalid template strings array");return li!==void 0?li.createHTML(a):a}var vi=(l,a)=>{let e=l.length-1,t=[],i,s=a===2?"<svg>":a===3?"<math>":"",n=Oe;for(let r=0;r<e;r++){let d=l[r],u,m,g=-1,v=0;for(;v<d.length&&(n.lastIndex=v,m=n.exec(d),m!==null);)v=n.lastIndex,n===Oe?m[1]==="!--"?n=di:m[1]!==void 0?n=pi:m[2]!==void 0?(_i.test(m[2])&&(i=RegExp("</"+m[2],"g")),n=fe):m[3]!==void 0&&(n=fe):n===fe?m[0]===">"?(n=i??Oe,g=-1):m[1]===void 0?g=-2:(g=n.lastIndex-m[2].length,u=m[1],n=m[3]===void 0?fe:m[3]==='"'?hi:ci):n===hi||n===ci?n=fe:n===di||n===pi?n=Oe:(n=fe,i=void 0);let y=n===fe&&l[r+1].startsWith("/>")?" ":"";s+=n===Oe?d+ks:g>=0?(t.push(u),d.slice(0,g)+Lt+d.slice(g)+le+y):d+le+(g===-2?r:y)}return[fi(l,s+(l[e]||"<?>")+(a===2?"</svg>":a===3?"</math>":"")),t]},Ge=class l{constructor({strings:a,_$litType$:e},t){let i;this.parts=[];let s=0,n=0,r=a.length-1,d=this.parts,[u,m]=vi(a,e);if(this.el=l.createElement(u,t),ve.currentNode=this.el.content,e===2||e===3){let g=this.el.content.firstChild;g.replaceWith(...g.childNodes)}for(;(i=ve.nextNode())!==null&&d.length<r;){if(i.nodeType===1){if(i.hasAttributes())for(let g of i.getAttributeNames())if(g.endsWith(Lt)){let v=m[n++],y=i.getAttribute(g).split(le),w=/([.?@])?(.*)/.exec(v);d.push({type:1,index:s,name:w[2],strings:y,ctor:w[1]==="."?tt:w[1]==="?"?it:w[1]==="@"?st:xe}),i.removeAttribute(g)}else g.startsWith(le)&&(d.push({type:6,index:s}),i.removeAttribute(g));if(_i.test(i.tagName)){let g=i.textContent.split(le),v=g.length-1;if(v>0){i.textContent=Je?Je.emptyScript:"";for(let y=0;y<v;y++)i.append(g[y],Ne()),ve.nextNode(),d.push({type:2,index:++s});i.append(g[v],Ne())}}}else if(i.nodeType===8)if(i.data===Mt)d.push({type:2,index:s});else{let g=-1;for(;(g=i.data.indexOf(le,g+1))!==-1;)d.push({type:7,index:s}),g+=le.length-1}s++}}static createElement(a,e){let t=be.createElement("template");return t.innerHTML=a,t}};function ye(l,a,e=l,t){if(a===de)return a;let i=t!==void 0?e._$Co?.[t]:e._$Cl,s=De(a)?void 0:a._$litDirective$;return i?.constructor!==s&&(i?._$AO?.(!1),s===void 0?i=void 0:(i=new s(l),i._$AT(l,e,t)),t!==void 0?(e._$Co??=[])[t]=i:e._$Cl=i),i!==void 0&&(a=ye(l,i._$AS(l,a.values),i,t)),a}var et=class{constructor(a,e){this._$AV=[],this._$AN=void 0,this._$AD=a,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(a){let{el:{content:e},parts:t}=this._$AD,i=(a?.creationScope??be).importNode(e,!0);ve.currentNode=i;let s=ve.nextNode(),n=0,r=0,d=t[0];for(;d!==void 0;){if(n===d.index){let u;d.type===2?u=new ke(s,s.nextSibling,this,a):d.type===1?u=new d.ctor(s,d.name,d.strings,this,a):d.type===6&&(u=new nt(s,this,a)),this._$AV.push(u),d=t[++r]}n!==d?.index&&(s=ve.nextNode(),n++)}return ve.currentNode=be,i}p(a){let e=0;for(let t of this._$AV)t!==void 0&&(t.strings!==void 0?(t._$AI(a,t,e),e+=t.strings.length-2):t._$AI(a[e])),e++}},ke=class l{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(a,e,t,i){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=a,this._$AB=e,this._$AM=t,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let a=this._$AA.parentNode,e=this._$AM;return e!==void 0&&a?.nodeType===11&&(a=e.parentNode),a}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(a,e=this){a=ye(this,a,e),De(a)?a===p||a==null||a===""?(this._$AH!==p&&this._$AR(),this._$AH=p):a!==this._$AH&&a!==de&&this._(a):a._$litType$!==void 0?this.$(a):a.nodeType!==void 0?this.T(a):mi(a)?this.k(a):this._(a)}O(a){return this._$AA.parentNode.insertBefore(a,this._$AB)}T(a){this._$AH!==a&&(this._$AR(),this._$AH=this.O(a))}_(a){this._$AH!==p&&De(this._$AH)?this._$AA.nextSibling.data=a:this.T(be.createTextNode(a)),this._$AH=a}$(a){let{values:e,_$litType$:t}=a,i=typeof t=="number"?this._$AC(a):(t.el===void 0&&(t.el=Ge.createElement(fi(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===i)this._$AH.p(e);else{let s=new et(i,this),n=s.u(this.options);s.p(e),this.T(n),this._$AH=s}}_$AC(a){let e=ui.get(a.strings);return e===void 0&&ui.set(a.strings,e=new Ge(a)),e}k(a){Ht(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,t,i=0;for(let s of a)i===e.length?e.push(t=new l(this.O(Ne()),this.O(Ne()),this,this.options)):t=e[i],t._$AI(s),i++;i<e.length&&(this._$AR(t&&t._$AB.nextSibling,i),e.length=i)}_$AR(a=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);a!==this._$AB;){let t=oi(a).nextSibling;oi(a).remove(),a=t}}setConnected(a){this._$AM===void 0&&(this._$Cv=a,this._$AP?.(a))}},xe=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(a,e,t,i,s){this.type=1,this._$AH=p,this._$AN=void 0,this.element=a,this.name=e,this._$AM=i,this.options=s,t.length>2||t[0]!==""||t[1]!==""?(this._$AH=Array(t.length-1).fill(new String),this.strings=t):this._$AH=p}_$AI(a,e=this,t,i){let s=this.strings,n=!1;if(s===void 0)a=ye(this,a,e,0),n=!De(a)||a!==this._$AH&&a!==de,n&&(this._$AH=a);else{let r=a,d,u;for(a=s[0],d=0;d<s.length-1;d++)u=ye(this,r[t+d],e,d),u===de&&(u=this._$AH[d]),n||=!De(u)||u!==this._$AH[d],u===p?a=p:a!==p&&(a+=(u??"")+s[d+1]),this._$AH[d]=u}n&&!i&&this.j(a)}j(a){a===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,a??"")}},tt=class extends xe{constructor(){super(...arguments),this.type=3}j(a){this.element[this.name]=a===p?void 0:a}},it=class extends xe{constructor(){super(...arguments),this.type=4}j(a){this.element.toggleAttribute(this.name,!!a&&a!==p)}},st=class extends xe{constructor(a,e,t,i,s){super(a,e,t,i,s),this.type=5}_$AI(a,e=this){if((a=ye(this,a,e,0)??p)===de)return;let t=this._$AH,i=a===p&&t!==p||a.capture!==t.capture||a.once!==t.once||a.passive!==t.passive,s=a!==p&&(t===p||i);i&&this.element.removeEventListener(this.name,this,t),s&&this.element.addEventListener(this.name,this,a),this._$AH=a}handleEvent(a){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,a):this._$AH.handleEvent(a)}},nt=class{constructor(a,e,t){this.element=a,this.type=6,this._$AN=void 0,this._$AM=e,this.options=t}get _$AU(){return this._$AM._$AU}_$AI(a){ye(this,a)}},bi={M:Lt,P:le,A:Mt,C:1,L:vi,R:et,D:mi,V:ye,I:ke,H:xe,N:it,U:st,B:tt,F:nt},Ss=At.litHtmlPolyfillSupport;Ss?.(Ge,ke),(At.litHtmlVersions??=[]).push("3.3.3");var yi=(l,a,e)=>{let t=e?.renderBefore??a,i=t._$litPart$;if(i===void 0){let s=e?.renderBefore??null;t._$litPart$=i=new ke(a.insertBefore(Ne(),s),s,void 0,e??{})}return i._$AI(l),i};var Pt=globalThis,E=class extends oe{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let a=super.createRenderRoot();return this.renderOptions.renderBefore??=a.firstChild,a}update(a){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(a),this._$Do=yi(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return de}};E._$litElement$=!0,E.finalized=!0,Pt.litElementHydrateSupport?.({LitElement:E});var Ts=Pt.litElementPolyfillSupport;Ts?.({LitElement:E});(Pt.litElementVersions??=[]).push("4.2.2");var Es={attribute:!0,type:String,converter:Ie,reflect:!1,hasChanged:Xe},As=(l=Es,a,e)=>{let{kind:t,metadata:i}=e,s=globalThis.litPropertyMetadata.get(i);if(s===void 0&&globalThis.litPropertyMetadata.set(i,s=new Map),t==="setter"&&((l=Object.create(l)).wrapped=!0),s.set(e.name,l),t==="accessor"){let{name:n}=e;return{set(r){let d=a.get.call(this);a.set.call(this,r),this.requestUpdate(n,d,l,!0,r)},init(r){return r!==void 0&&this.C(n,void 0,l,r),r}}}if(t==="setter"){let{name:n}=e;return function(r){let d=this[n];a.call(this,r),this.requestUpdate(n,d,l,!0,r)}}throw Error("Unsupported decorator location: "+t)};function x(l){return(a,e)=>typeof e=="object"?As(l,a,e):((t,i,s)=>{let n=i.hasOwnProperty(s);return i.constructor.createProperty(s,t),n?Object.getOwnPropertyDescriptor(i,s):void 0})(l,a,e)}function f(l){return x({...l,state:!0,attribute:!1})}var xi={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},rt=l=>(...a)=>({_$litDirective$:l,values:a}),Se=class{constructor(a){}get _$AU(){return this._$AM._$AU}_$AT(a,e,t){this._$Ct=a,this._$AM=e,this._$Ci=t}_$AS(a,e){return this.update(a,e)}update(a,e){return this.render(...e)}};var{I:Ls}=bi,wi=l=>l;var $i=()=>document.createComment(""),Te=(l,a,e)=>{let t=l._$AA.parentNode,i=a===void 0?l._$AB:a._$AA;if(e===void 0){let s=t.insertBefore($i(),i),n=t.insertBefore($i(),i);e=new Ls(s,n,l,l.options)}else{let s=e._$AB.nextSibling,n=e._$AM,r=n!==l;if(r){let d;e._$AQ?.(l),e._$AM=l,e._$AP!==void 0&&(d=l._$AU)!==n._$AU&&e._$AP(d)}if(s!==i||r){let d=e._$AA;for(;d!==s;){let u=wi(d).nextSibling;wi(t).insertBefore(d,i),d=u}}}return e},ce=(l,a,e=l)=>(l._$AI(a,e),l),Ms={},ot=(l,a=Ms)=>l._$AH=a,ki=l=>l._$AH,lt=l=>{l._$AR(),l._$AA.remove()};var ee=rt(class extends Se{constructor(){super(...arguments),this.key=p}render(l,a){return this.key=l,a}update(l,[a,e]){return a!==this.key&&(ot(l),this.key=a),e}});var Si=(l,a,e)=>{let t=new Map;for(let i=a;i<=e;i++)t.set(l[i],i);return t},Q=rt(class extends Se{constructor(l){if(super(l),l.type!==xi.CHILD)throw Error("repeat() can only be used in text expressions")}dt(l,a,e){let t;e===void 0?e=a:a!==void 0&&(t=a);let i=[],s=[],n=0;for(let r of l)i[n]=t?t(r,n):n,s[n]=e(r,n),n++;return{values:s,keys:i}}render(l,a,e){return this.dt(l,a,e).values}update(l,[a,e,t]){let i=ki(l),{values:s,keys:n}=this.dt(a,e,t);if(!Array.isArray(i))return this.ut=n,s;let r=this.ut??=[],d=[],u,m,g=0,v=i.length-1,y=0,w=s.length-1;for(;g<=v&&y<=w;)if(i[g]===null)g++;else if(i[v]===null)v--;else if(r[g]===n[y])d[y]=ce(i[g],s[y]),g++,y++;else if(r[v]===n[w])d[w]=ce(i[v],s[w]),v--,w--;else if(r[g]===n[w])d[w]=ce(i[g],s[w]),Te(l,d[w+1],i[g]),g++,w--;else if(r[v]===n[y])d[y]=ce(i[v],s[y]),Te(l,i[g],i[v]),v--,y++;else if(u===void 0&&(u=Si(n,y,w),m=Si(r,g,v)),u.has(r[g]))if(u.has(r[v])){let L=m.get(n[y]),M=L!==void 0?i[L]:null;if(M===null){let T=Te(l,i[g]);ce(T,s[y]),d[y]=T}else d[y]=ce(M,s[y]),Te(l,i[g],M),i[L]=null;y++}else lt(i[v]),v--;else lt(i[g]),g++;for(;y<=w;){let L=Te(l,d[w+1]);ce(L,s[y]),d[y++]=L}for(;g<=v;){let L=i[g++];L!==null&&lt(L)}return this.ut=n,ot(l,d),de}});var Hs={nothing_playing:"Nichts l\xE4uft",no_player:"Kein Player gew\xE4hlt",player_missing:"Player nicht gefunden",not_ready:"Mixtape ist nicht eingerichtet oder startet noch",not_connected:"Keine Verbindung zu Music Assistant",play:"Wiedergabe",pause:"Pause",next:"N\xE4chster Titel",previous:"Vorheriger Titel",rotation:"Rotation",rotation_start:"Rotation starten",stage_fold:"Player einklappen",stage_unfold:"Player ausklappen",rotation_stop:"Rotation beenden",rotation_on:"Rotation l\xE4uft",rotation_off:"Rotation ist aus",rotation_custom:"Eigene Einstellung",volume:"Lautst\xE4rke",mute:"Stumm",open_player:"Gro\xDFen Player \xF6ffnen",close:"Schlie\xDFen",up_next:"Danach",queue:"Warteschlange",tab_short_queue:"Warteliste",mix:"Mix",settings:"Einstellungen",tab_short_settings:"Optionen",more_actions:"Weitere Aktionen",lyrics:"Songtext",lyrics_none:"Kein Songtext gefunden.",lyrics_from_lrclib:"Songtext von LRCLIB",sleep_timer:"Schlummer-Timer",sleep_off:"Aus",sleep_minutes:"{n} Min.",sleep_left:"Stoppt in {time}",sleep_set:"Stoppt in {n} Minuten",sleep_cleared:"Schlummer-Timer aus",radio:"Mehr davon",radio_started:"Mehr wie \u201E{title}\u201C l\xE4uft",add_library:"Zur Mediathek hinzuf\xFCgen",added_library:"\u201E{title}\u201C ist in der Mediathek",add_playlist:"Zur Playlist hinzuf\xFCgen",added_playlist:"Zu \u201E{name}\u201C hinzugef\xFCgt",no_playlists:"Keine Playlist, die sich \xE4ndern l\xE4sst.",play_on:"Auf anderem Ger\xE4t abspielen",why:"Warum dieser Song?",why_rank:"Platz {rank} von {songs}",why_interval:"Kommt {when}",why_relative:"{n}\xD7 so oft wie ein durchschnittlicher Song der Auswahl",why_rating:"Bewertung",why_age:"Alter",why_skips:"\xDCbersprungen",why_factor:"\xD7{n}",why_age_days:"{n} alt",why_excluded:"Mit diesen Einstellungen kommt dieser Song nicht vor.",why_plays:"{done} ganz geh\xF6rt, {skipped} \xFCbersprungen",ma_shuffle:"Zufallswiedergabe von Music Assistant",repeat_off:"Wiederholen: aus",repeat_all:"Wiederholen: alle",repeat_one:"Wiederholen: ein Titel",suggestions:"Weiterh\xF6ren",resume:"Fortsetzen",recent:"Zuletzt geh\xF6rt",cat_recent:"Zuletzt",group:"Zur Gruppe",ungroup:"Aus Gruppe",leave_group:"Gruppe verlassen",listen_along:"Mith\xF6ren",in_group:"In deiner Gruppe",grouped_with:"H\xF6rt mit \u201E{name}\u201C",stats:"Statistik",stats_songs:"Songs",stats_rated:"bewertet",stats_favorites:"Favoriten",stats_plays:"Wiedergaben",stats_hours:"Stunden geh\xF6rt",stats_days:"Wiedergaben der letzten 14 Tage",stats_today:"heute",stats_days_ago:"vor {n} Tagen",stats_yesterday:"gestern",stats_day_plays:"{n} Wiedergaben",stats_ratings:"Verteilung der Bewertungen",stats_top_month:"Meistgeh\xF6rt in den letzten 30 Tagen",stats_top_ever:"Meistgeh\xF6rt insgesamt",stats_forgotten:"Lange nicht geh\xF6rt",stats_forgotten_hint:"Favoriten und Songs ab 4 Sternen, deren letzte Wiedergabe am l\xE4ngsten her ist",stats_empty:"Noch keine Wiedergaben protokolliert.",stats_times:"{n}\xD7",refresh:"Aktualisieren",source:"Quelle",source_library:"Ganze Mediathek",rating_round:"Bewertungsrunde",rating_round_hint:"Spielt nur Songs, die noch keine Bewertung haben",only_unrated:"Nur unbewertete Songs",skip_learning:"Aus \xDCberspringen lernen",skip_learning_hint:"Oft \xFCbersprungene Songs kommen seltener. Standardm\xE4\xDFig aus.",curve:"Wie oft nach Alter",curve_hover:"{age} alt: {n}\xD7 so oft wie am h\xE4ufigsten",age_now:"neu",export:"Exportieren",export_hint:"Alle Songs mit Bewertung, Herz, Daten und Wiedergaben",exported:"{n} Songs gespeichert in {path}",unlinked:"Nicht zugeordnete Songs",unlinked_hint:"Songs mit Bewertung oder Herz, die gerade nicht in der Mediathek stehen. Verkn\xFCpfe sie mit dem passenden Titel.",unlinked_none:"Alle bewerteten Songs sind zugeordnet.",link_to:"Verkn\xFCpfen",link_search:"Titel in der Mediathek suchen",linked:"\u201E{title}\u201C verkn\xFCpft",ed_lyrics_online:"Songtexte auch von LRCLIB laden",ed_pause_view:"Nach Pause",ed_pause_overlay:"Vorschl\xE4ge \xFCber dem Cover",ed_pause_none:"Nichts zeigen",ed_effects:"Darstellung",ed_effects_full:"Volle Effekte",ed_effects_lite:"Sparmodus f\xFCr schwache Displays",library:"Mediathek",search_placeholder:"Suchen in Mediathek und Katalog",clear:"Leeren",cat_playlist:"Playlists",cat_album:"Alben",cat_artist:"K\xFCnstler",cat_track:"Titel",only_favorites:"Nur Favoriten",empty_list:"Nichts gefunden.",loading:"L\xE4dt \u2026",load_more:"Mehr laden",back:"Zur\xFCck",play_all:"Abspielen",add_end:"Ans Ende",added_end:"\u201E{title}\u201C steht am Ende",playing_now:"\u201E{title}\u201C wird abgespielt",replace_question:"Es l\xE4uft gerade etwas. Warteschlange ersetzen?",replace:"Ersetzen",rather_next:"Lieber als N\xE4chstes",waiting_question:"In der Warteschlange warten {n} Titel. Ersetzen oder Rotation danach starten?",start_after:"Danach starten",in_library:"In der Mediathek",need_player:"W\xE4hle zuerst einen Player.",count_tracks:"{n} Titel",devices:"Ger\xE4te",control:"Steuern",controlling:"Wird hier gesteuert",bring_here:"Hierher holen",brought_here:"Musik von \u201E{name}\u201C geholt",state_playing:"Spielt",state_paused:"Pausiert",state_idle:"Bereit",state_off:"Nicht erreichbar",no_devices:"Keine Player von Music Assistant gefunden.",queue_empty:"Die Warteschlange ist leer.",queue_yours:"Von dir eingereiht",queue_auto:"Automatisch",queue_more:"und {n} weitere",play_now:"Jetzt abspielen",play_next:"Als N\xE4chstes",remove:"Entfernen",removed:"\u201E{title}\u201C entfernt",moved_next:"\u201E{title}\u201C kommt als N\xE4chstes",undo:"R\xFCckg\xE4ngig",removed_mark:"Entfernt",drag_row:"Ziehen zum Verschieben",move_up:"Nach oben",move_down:"Nach unten",failed:"Das hat nicht geklappt: {detail}",rate:"Bewerten",favorite:"Favorit",rated_stars:"{n} Sterne",rated_star:"1 Stern",rated_none:"Bewertung entfernt",favorite_on:"Als Favorit markiert",favorite_off:"Favorit entfernt",presets:"Presets",weighting:"Gewichtung",rating_strength:"Bewertung z\xE4hlt",rating_strength_low:"kaum",rating_strength_high:"stark",steepness:"Alter z\xE4hlt",steepness_low:"mehr \xE4ltere",steepness_high:"mehr neue",date:"Alter gemessen ab",date_added:"Hinzugef\xFCgt",date_released:"Erschienen",weight_favorite:"Favoriten",weight_other:"Ohne Herz",weight_new:"Noch nie ganz geh\xF6rt",details:"Feinheiten",peak:"Am h\xE4ufigsten",peak_now:"das Neueste",curvature:"Verlauf",curvature_low:"flacht ab",curvature_high:"f\xE4llt steiler",unrated_stars:"Unbewertet z\xE4hlt wie",filters:"Filter",added_last:"Hinzugef\xFCgt in den letzten",all:"alle",months:"{n} Monate",month:"1 Monat",years:"{n} Jahre",year:"1 Jahr",min_rating:"Mindestens",any:"egal",include_unrated:"Unbewertete Songs spielen",released_from:"Erschienen ab",released_to:"Erschienen bis",year_hint:"Jahr",genres:"Genres",options:"Wiederholungen",repeat_hours:"Song nicht wiederholen f\xFCr",off:"aus",hours:"{n} Stunden",days:"{n} Tage",week:"1 Woche",artist_gap:"Titel Abstand je K\xFCnstler",preview:"So oft kommt ein Song",preview_songs:"{n} Songs in der Auswahl, bei etwa {p} Songs am Tag",preview_empty:"Mit diesen Filtern bleibt kein Song \xFCbrig.",group_month:"Bis 1 Monat alt",group_months:"1 bis 12 Monate alt",group_years:"1 bis 5 Jahre alt",group_decade:"\xC4lter als 5 Jahre",group_count:"{n} Songs",every_day_n:"ca. {n}\xD7 t\xE4glich",every_day:"etwa t\xE4glich",every_days:"alle ~{n} Tage",every_weeks:"alle ~{n} Wochen",every_months:"alle ~{n} Monate",every_year:"~1\xD7 pro Jahr",every_years:"alle ~{n} Jahre",save_preset:"Als Preset speichern",update_preset:"\u201E{name}\u201C aktualisieren",delete_preset:"Preset l\xF6schen",delete_confirm:"\u201E{name}\u201C wirklich l\xF6schen?",preset_name:"Name des Presets",save:"Speichern",cancel:"Abbrechen",delete:"L\xF6schen",saved:"Preset gespeichert",rating_mode:"Bewertungsart",mode_heart:"Herz",mode_stars:"Sterne",threshold:"Favorit ab",threshold_80:"4 Sternen",threshold_100:"5 Sternen",half_stars:"Halbe Sterne",changes:"Alle Bewertungen bleiben erhalten. Bei {n} Songs werden Herz und Sterne angeglichen, auch beim Musikanbieter.",changes_none:"Alle Bewertungen bleiben erhalten. Es \xE4ndert sich nichts.",apply:"\xDCbernehmen",applied:"Einstellungen gespeichert",view_numbers:"Zahlen",view_history:"Verlauf",range_today:"Heute",range_week:"7 Tage",range_month:"30 Tage",range_all:"Alles",filter_kind:"Art",filter_origin:"Herkunft",all_kinds:"Alle Arten",all_origins:"Jede Herkunft",all_profiles:"Alle Profile",kind_rating:"Bewertung",kind_library:"Mediathek",kind_preset:"Preset",kind_setting:"Bewertungsart",kind_playlist:"Playlist",kind_link:"Verkn\xFCpfung",kind_profile:"Profil",kind_undo:"Zur\xFCckgenommen",origin_card:"Card",origin_voice:"Sprachbefehl",origin_action:"Aktion",origin_automation:"Automation",origin_sync:"Music Assistant",origin_system:"Mixtape",origin_undo:"Zur\xFCcknehmen",origin_legacy:"Vor dem Protokoll",history_empty:"Keine \xC4nderungen in diesem Zeitraum",today:"Heute",yesterday:"Gestern",unrated:"unbewertet",on:"an",undone_mark:"zur\xFCckgenommen",show_parts:"{n} Einzelne zeigen",undo_change:"Zur\xFCcknehmen",undo_shown:"Alles Gezeigte zur\xFCcknehmen",undo_entry:"{n} \xC4nderungen zur\xFCckgenommen",undo_will:"{n} \xC4nderungen werden zur\xFCckgenommen.",undo_nothing:"Hier gibt es nichts zur\xFCckzunehmen.",undo_conflicts:"{n} davon wurden seitdem noch einmal ge\xE4ndert und bleiben, wie sie jetzt sind, au\xDFer mit \u201ETrotzdem alle\u201C.",undo_impossible:"{n} lassen sich nicht zur\xFCcknehmen, etwa Verkn\xFCpfungen.",undo_outside:"Was bei Music Assistant ankam, wird dort ebenfalls zur\xFCckgesetzt.",undo_without_changed:"Ohne die ge\xE4nderten",undo_anyway:"Trotzdem alle",undone_done:"{n} \xC4nderungen zur\xFCckgenommen",undone_failed:"{n} zur\xFCckgenommen, {failed} bei Music Assistant fehlgeschlagen",songs_in:"{n} Songs in die Mediathek",songs_out:"{n} Songs aus der Mediathek",library_in:"In die Mediathek",library_out:"Aus der Mediathek",library_copied:"Mediathek von {name} \xFCbernommen",preset_created:"Angelegt",preset_deleted:"Gel\xF6scht",preset_changed:"Ge\xE4ndert",playlist_added:"{n} Songs hinzugef\xFCgt",linked_with:"Verkn\xFCpft mit {title}",user_assigned:"Benutzer einem Profil zugeordnet",profile_created:"Profil angelegt",profile_deleted:"Profil gel\xF6scht",rating_profile_hint:"Gilt f\xFCr dein Profil {name}.",plays_for:"Spielt f\xFCr {name}",profile:"Profil",profile_hint_main:"Deine Mediathek und deine Herzen sind die von Music Assistant.",profile_hint_own:"Deine Mediathek liegt in Mixtape. Was du hinzuf\xFCgst oder mit einem Herz markierst, kommt nicht beim Konto des Anbieters an.",profile_name:"Name",profile_saved:"Gespeichert",copy_library:"Mediathek \xFCbernehmen",copy_library_hint:"Holt die Songs eines anderen Profils in deine Mediathek, ohne Bewertungen und Herzen.",copy_from:"Von",copy_all:"Alle Songs",copy_favorites:"Nur Favoriten",copied:"{n} Songs \xFCbernommen",profiles_admin:"Profile verwalten",people:"Personen",people_hint:"Wer sich bei Home Assistant anmeldet, handelt als das gew\xE4hlte Profil. So z\xE4hlt ein Benutzer f\xFCr ein Terminal als du.",own_new_profile:"Eigenes Profil (neu)",not_used_yet:"Noch nicht genutzt",profiles_list:"Profile",main_badge:"Hauptprofil",delete_profile_question:"\u201E{name}\u201C mit Mediathek, Bewertungen, Presets und Wiedergaben l\xF6schen?",deleted_profile:"Profil \u201E{name}\u201C gel\xF6scht",player_defaults:"Player",player_defaults_hint:"F\xFCr wen ein Player spielt, solange niemand dort Musik gestartet hat.",ed_entity:"Player von Music Assistant",ed_entity_help:"Leer lassen, um den Player \xFCber View Assist oder den zuerst spielenden Player zu w\xE4hlen.",ed_size:"Gr\xF6\xDFe",ed_size_auto:"Automatisch nach Platz",ed_size_icon:"Nur Symbol",ed_size_mini:"Mini",ed_size_compact:"Kompakt",ed_size_medium:"Mittel",ed_size_large:"Gro\xDF",ed_view_assist_sensor:"View-Assist-Sensor",ed_fallback_entity:"Ersatz-Player",ed_show_next:"\u201EDanach\u201C anzeigen",ed_show_volume:"Lautst\xE4rke anzeigen",ed_swipe:"Wischen f\xFCr Weiter und Zur\xFCck",ed_accent_from_cover:"Akzentfarbe aus dem Cover",card_description:"Player f\xFCr Music Assistant mit Bewertung und Rotation",remove_library:"Aus der Mediathek entfernen",remove_library_question:"\u201E{title}\u201C aus der Mediathek entfernen? Es verschwindet auch bei deinem Musikanbieter. Mixtape beh\xE4lt Bewertung, Hinzuf\xFCgedatum und Wiedergaben.",removed_library:"\u201E{title}\u201C ist nicht mehr in der Mediathek",back_in_library:"\u201E{title}\u201C ist wieder in der Mediathek",prefs:"Bedienung",prefs_hint:"Gilt nur auf diesem Ger\xE4t.",pref_confirm_remove:"Vor dem Entfernen aus der Mediathek fragen",pref_swipe_right:"Ganz nach rechts wischen in der Mediathek",this_device_is:"Dieses Ger\xE4t ist",group_tag:"Gruppe",group_volume:"Ganze Gruppe",edit_members:"Mitglieder bearbeiten",group_changed:"ge\xE4ndert",group_adopt:"F\xFCr {name} \xFCbernehmen",group_reset_button:"Zur\xFCcksetzen",group_adopted:"\u201E{name}\u201C \xFCbernimmt die neue Zusammensetzung",group_reset:"\u201E{name}\u201C ist wieder wie gespeichert",group_rejoin:"Zur\xFCckholen",plays_elsewhere:"spielt gerade etwas anderes",group_lost_one:"{name} ist nicht erreichbar und spielt nicht mit",group_lost:"{n} Ger\xE4te sind nicht erreichbar und spielen nicht mit",sleep_set_group:"Die Gruppe h\xE4lt in {n} Minuten an",rotation_started_on:"Rotation l\xE4uft auf {name}",rotation_stopped:"Rotation beendet",group_options:"Gruppe speichern, umbenennen oder l\xF6schen",group_restore_hint:"Tippen: Gruppe herstellen \xB7 Gedr\xFCckt halten: umbenennen oder l\xF6schen",pref_room_headings:"Raumnamen in der Ger\xE4teliste",group_save:"Gruppe speichern",group_name:"Name der Gruppe",group_saved:"Gruppe \u201E{name}\u201C gespeichert",group_deleted:"Gruppe \u201E{name}\u201C gel\xF6scht",group_restore:"Gruppe herstellen",group_restored:"Gruppe \u201E{name}\u201C hergestellt",no_room:"Ohne Raum",rename:"Umbenennen",dissolve_group:"Gruppe aufl\xF6sen",devices_gone:"Nicht erreichbar ({n})",unmute:"Ton an",this_device_auto:"Automatisch (was gerade spielt)",this_device:"Dieses Ger\xE4t",new_playlist:"Neue Playlist \u2026",playlist_name:"Name der Playlist",create:"Anlegen",added_new_playlist:"\u201E{title}\u201C ist in der neuen Playlist \u201E{name}\u201C",lyrics_offset_later:"Text {n} s sp\xE4ter",lyrics_offset_earlier:"Text {n} s fr\xFCher",lyrics_offset_none:"Text ohne Versatz",lyrics_later:"Text sp\xE4ter",lyrics_earlier:"Text fr\xFCher",radio_like:"\xC4hnliche Titel wie \u201E{title}\u201C",radio_source:"Quelle",radio_library:"Nur meine Mediathek",radio_catalog:"Alles",radio_now:"Sofort spielen",radio_queued:"{n} \xE4hnliche Titel eingereiht",radio_playing:"{n} \xE4hnliche Titel laufen jetzt",radio_none:"Keine \xE4hnlichen Titel gefunden",radio_removed:"Die \xE4hnlichen Titel sind wieder entfernt",card_updated:"Mixtape wurde aktualisiert.",reload:"Neu laden",later:"Sp\xE4ter",in_your_library:"In deiner Mediathek",in_catalog:"Im Katalog von {provider}",in_catalog_any:"Im Katalog des Anbieters",rate_song:"\u201E{title}\u201C bewerten",why_short:"Warum?"},Ti={nothing_playing:"Nothing is playing",no_player:"No player chosen",player_missing:"Player not found",not_ready:"Mixtape is not set up or still starting",not_connected:"No connection to Music Assistant",play:"Play",pause:"Pause",next:"Next track",previous:"Previous track",rotation:"Rotation",rotation_start:"Start Rotation",stage_fold:"Fold the player",stage_unfold:"Unfold the player",rotation_stop:"Stop Rotation",rotation_on:"Rotation is running",rotation_off:"Rotation is off",rotation_custom:"Own settings",volume:"Volume",mute:"Mute",open_player:"Open the large player",close:"Close",up_next:"Up next",queue:"Queue",tab_short_queue:"Queue",mix:"Mix",settings:"Settings",tab_short_settings:"Settings",more_actions:"More actions",lyrics:"Lyrics",lyrics_none:"No lyrics found.",lyrics_from_lrclib:"Lyrics from LRCLIB",sleep_timer:"Sleep timer",sleep_off:"Off",sleep_minutes:"{n} min",sleep_left:"Stops in {time}",sleep_set:"Stops in {n} minutes",sleep_cleared:"Sleep timer off",radio:"More like this",radio_started:"Playing more like \u201C{title}\u201D",add_library:"Add to library",added_library:"\u201C{title}\u201D is in the library",add_playlist:"Add to playlist",added_playlist:"Added to \u201C{name}\u201D",no_playlists:"No playlist that can be changed.",play_on:"Play on another device",why:"Why this song?",why_rank:"Rank {rank} of {songs}",why_interval:"Comes up {when}",why_relative:"{n}\xD7 as often as an average song of the selection",why_rating:"Rating",why_age:"Age",why_skips:"Skipped",why_factor:"\xD7{n}",why_age_days:"{n} old",why_excluded:"With these settings this song does not come up.",why_plays:"{done} heard to the end, {skipped} skipped",ma_shuffle:"Music Assistant shuffle",repeat_off:"Repeat: off",repeat_all:"Repeat: all",repeat_one:"Repeat: one track",suggestions:"Keep listening",resume:"Resume",recent:"Recently played",cat_recent:"Recent",group:"Add to group",ungroup:"Remove from group",leave_group:"Leave group",listen_along:"Listen along",in_group:"In your group",grouped_with:"Listens along with \u201C{name}\u201D",stats:"Statistics",stats_songs:"songs",stats_rated:"rated",stats_favorites:"favorites",stats_plays:"plays",stats_hours:"hours heard",stats_days:"Plays in the last 14 days",stats_today:"today",stats_days_ago:"{n} days ago",stats_yesterday:"yesterday",stats_day_plays:"{n} plays",stats_ratings:"Spread of the ratings",stats_top_month:"Most played in the last 30 days",stats_top_ever:"Most played overall",stats_forgotten:"Not heard for a long time",stats_forgotten_hint:"Favorites and songs with 4 stars or more whose last play is the longest ago",stats_empty:"No plays logged yet.",stats_times:"{n}\xD7",refresh:"Refresh",source:"Source",source_library:"Whole library",rating_round:"Rating round",rating_round_hint:"Plays only songs that have no rating yet",only_unrated:"Only unrated songs",skip_learning:"Learn from skips",skip_learning_hint:"Songs that are skipped often come up less. Off by default.",curve:"How often by age",curve_hover:"{age} old: {n}\xD7 as often as the most often",age_now:"new",export:"Export",export_hint:"All songs with rating, heart, dates and plays",exported:"{n} songs saved in {path}",unlinked:"Unlinked songs",unlinked_hint:"Songs with a rating or a heart that are not in the library right now. Link them to the matching track.",unlinked_none:"All rated songs are linked.",link_to:"Link",link_search:"Search a track in the library",linked:"Linked \u201C{title}\u201D",ed_lyrics_online:"Also load lyrics from LRCLIB",ed_pause_view:"After pausing",ed_pause_overlay:"Suggestions over the cover",ed_pause_none:"Show nothing",ed_effects:"Look",ed_effects_full:"Full effects",ed_effects_lite:"Lite mode for weak displays",library:"Library",search_placeholder:"Search library and catalog",clear:"Clear",cat_playlist:"Playlists",cat_album:"Albums",cat_artist:"Artists",cat_track:"Tracks",only_favorites:"Favorites only",empty_list:"Nothing found.",loading:"Loading \u2026",load_more:"Load more",back:"Back",play_all:"Play",add_end:"Add to end",added_end:"\u201C{title}\u201D is at the end",playing_now:"Playing \u201C{title}\u201D",replace_question:"Something is playing. Replace the queue?",replace:"Replace",rather_next:"Rather play next",waiting_question:"{n} songs wait in the queue. Replace them or start Rotation after them?",start_after:"Start after them",in_library:"In the library",need_player:"Choose a player first.",count_tracks:"{n} tracks",devices:"Devices",control:"Control",controlling:"Controlled here",bring_here:"Bring here",brought_here:"Brought the music from \u201C{name}\u201D",state_playing:"Playing",state_paused:"Paused",state_idle:"Ready",state_off:"Not reachable",no_devices:"No Music Assistant players found.",queue_empty:"The queue is empty.",queue_yours:"Queued by you",queue_auto:"Automatic",queue_more:"and {n} more",play_now:"Play now",play_next:"Play next",remove:"Remove",removed:"Removed \u201C{title}\u201D",moved_next:"\u201C{title}\u201D plays next",undo:"Undo",removed_mark:"Removed",drag_row:"Drag to move",move_up:"Move up",move_down:"Move down",failed:"That did not work: {detail}",rate:"Rate",favorite:"Favorite",rated_stars:"{n} stars",rated_star:"1 star",rated_none:"Rating cleared",favorite_on:"Marked as favorite",favorite_off:"Favorite removed",presets:"Presets",weighting:"Weighting",rating_strength:"Rating counts",rating_strength_low:"hardly",rating_strength_high:"a lot",steepness:"Age counts",steepness_low:"more older",steepness_high:"more new",date:"Age counted from",date_added:"Added",date_released:"Released",weight_favorite:"Favorites",weight_other:"Without a heart",weight_new:"Never heard to the end",details:"Fine tuning",peak:"Most often",peak_now:"the newest",curvature:"Curve",curvature_low:"levels out",curvature_high:"drops faster",unrated_stars:"Unrated counts as",filters:"Filters",added_last:"Added in the last",all:"all",months:"{n} months",month:"1 month",years:"{n} years",year:"1 year",min_rating:"At least",any:"any",include_unrated:"Play unrated songs",released_from:"Released from",released_to:"Released until",year_hint:"Year",genres:"Genres",options:"Repeats",repeat_hours:"Do not repeat a song for",off:"off",hours:"{n} hours",days:"{n} days",week:"1 week",artist_gap:"tracks between songs of one artist",preview:"How often a song comes up",preview_songs:"{n} songs in the selection, at about {p} songs a day",preview_empty:"No song is left with these filters.",group_month:"Up to 1 month old",group_months:"1 to 12 months old",group_years:"1 to 5 years old",group_decade:"Older than 5 years",group_count:"{n} songs",every_day_n:"about {n}\xD7 a day",every_day:"about daily",every_days:"every ~{n} days",every_weeks:"every ~{n} weeks",every_months:"every ~{n} months",every_year:"~once a year",every_years:"every ~{n} years",save_preset:"Save as preset",update_preset:"Update \u201C{name}\u201D",delete_preset:"Delete preset",delete_confirm:"Really delete \u201C{name}\u201D?",preset_name:"Name of the preset",save:"Save",cancel:"Cancel",delete:"Delete",saved:"Preset saved",rating_mode:"Rating style",mode_heart:"Heart",mode_stars:"Stars",threshold:"Favorite from",threshold_80:"4 stars",threshold_100:"5 stars",half_stars:"Half stars",changes:"All ratings are kept. {n} songs get heart and stars brought into line, also at the music provider.",changes_none:"All ratings are kept. Nothing changes.",apply:"Apply",applied:"Settings saved",view_numbers:"Numbers",view_history:"History",range_today:"Today",range_week:"7 days",range_month:"30 days",range_all:"All",filter_kind:"Kind",filter_origin:"Origin",all_kinds:"All kinds",all_origins:"Any origin",all_profiles:"All profiles",kind_rating:"Rating",kind_library:"Library",kind_preset:"Preset",kind_setting:"Rating style",kind_playlist:"Playlist",kind_link:"Link",kind_profile:"Profile",kind_undo:"Taken back",origin_card:"Card",origin_voice:"Voice",origin_action:"Action",origin_automation:"Automation",origin_sync:"Music Assistant",origin_system:"Mixtape",origin_undo:"Taking back",origin_legacy:"Before the log",history_empty:"No changes in this time",today:"Today",yesterday:"Yesterday",unrated:"unrated",on:"on",undone_mark:"taken back",show_parts:"Show {n} single ones",undo_change:"Take back",undo_shown:"Take back everything shown",undo_entry:"{n} changes taken back",undo_will:"{n} changes will be taken back.",undo_nothing:"There is nothing to take back here.",undo_conflicts:"{n} of them were changed again since and stay as they are now, unless you choose \u201CAll the same\u201D.",undo_impossible:"{n} cannot be taken back, such as links.",undo_outside:"What reached Music Assistant is set back there too.",undo_without_changed:"Without the changed ones",undo_anyway:"All the same",undone_done:"{n} changes taken back",undone_failed:"{n} taken back, {failed} failed at Music Assistant",songs_in:"{n} songs into the library",songs_out:"{n} songs out of the library",library_in:"Into the library",library_out:"Out of the library",library_copied:"Library of {name} taken over",preset_created:"Created",preset_deleted:"Deleted",preset_changed:"Changed",playlist_added:"{n} songs added",linked_with:"Linked with {title}",user_assigned:"User given to a profile",profile_created:"Profile created",profile_deleted:"Profile deleted",rating_profile_hint:"Applies to your profile {name}.",plays_for:"Playing for {name}",profile:"Profile",profile_hint_main:"Your library and your hearts are those of Music Assistant.",profile_hint_own:"Your library lives in Mixtape. What you add or heart does not reach the provider's account.",profile_name:"Name",profile_saved:"Saved",copy_library:"Take over a library",copy_library_hint:"Brings the songs of another profile into your library, without ratings and hearts.",copy_from:"From",copy_all:"All songs",copy_favorites:"Only favorites",copied:"{n} songs taken over",profiles_admin:"Manage profiles",people:"People",people_hint:"Whoever signs in to Home Assistant acts as the chosen profile. That way a user for a shared screen counts as you.",own_new_profile:"Own profile (new)",not_used_yet:"Not used yet",profiles_list:"Profiles",main_badge:"Main profile",delete_profile_question:"Delete \u201C{name}\u201D with its library, ratings, presets and plays?",deleted_profile:"Profile \u201C{name}\u201D deleted",player_defaults:"Players",player_defaults_hint:"Whom a player plays for while nobody has started music on it.",ed_entity:"Music Assistant player",ed_entity_help:"Leave empty to pick the player through View Assist or the first one that plays.",ed_size:"Size",ed_size_auto:"Automatic, by the space",ed_size_icon:"Icon only",ed_size_mini:"Mini",ed_size_compact:"Compact",ed_size_medium:"Medium",ed_size_large:"Large",ed_view_assist_sensor:"View Assist sensor",ed_fallback_entity:"Fallback player",ed_show_next:"Show \u201CUp next\u201D",ed_show_volume:"Show volume",ed_swipe:"Swipe for next and previous",ed_accent_from_cover:"Accent colour from the cover",card_description:"Player for Music Assistant with ratings and Rotation",remove_library:"Remove from library",remove_library_question:"Remove \u201C{title}\u201D from the library? It also leaves your music service. Mixtape keeps its rating, date added and plays.",removed_library:"\u201C{title}\u201D is no longer in the library",back_in_library:"\u201C{title}\u201D is back in the library",prefs:"Controls",prefs_hint:"Applies to this device only.",pref_confirm_remove:"Ask before removing from the library",pref_swipe_right:"Full swipe right in the library",this_device_is:"This device is",group_tag:"Group",group_volume:"Whole group",edit_members:"Edit members",group_changed:"changed",group_adopt:"Keep for {name}",group_reset_button:"Reset",group_adopted:"\u201C{name}\u201D keeps the new members",group_reset:"\u201C{name}\u201D is back as kept",group_rejoin:"Bring back",plays_elsewhere:"plays something else now",group_lost_one:"{name} cannot be reached and is not playing along",group_lost:"{n} devices cannot be reached and are not playing along",sleep_set_group:"The group stops in {n} minutes",rotation_started_on:"Rotation runs on {name}",rotation_stopped:"Rotation stopped",group_options:"Save, rename or delete the group",group_restore_hint:"Tap: bring the group together \xB7 Hold: rename or delete",pref_room_headings:"Room names in the device list",group_save:"Save group",group_name:"Name of the group",group_saved:"Group \u201C{name}\u201D saved",group_deleted:"Group \u201C{name}\u201D deleted",group_restore:"Bring the group together",group_restored:"Group \u201C{name}\u201D brought together",no_room:"No room",rename:"Rename",dissolve_group:"Dissolve group",devices_gone:"Not reachable ({n})",unmute:"Unmute",this_device_auto:"Automatic (what is playing)",this_device:"This device",new_playlist:"New playlist \u2026",playlist_name:"Playlist name",create:"Create",added_new_playlist:"\u201C{title}\u201D is in the new playlist \u201C{name}\u201D",lyrics_offset_later:"Lyrics {n} s later",lyrics_offset_earlier:"Lyrics {n} s earlier",lyrics_offset_none:"Lyrics without offset",lyrics_later:"Lyrics later",lyrics_earlier:"Lyrics earlier",radio_like:"Songs like \u201C{title}\u201D",radio_source:"Source",radio_library:"Only my library",radio_catalog:"Everything",radio_now:"Play now",radio_queued:"{n} similar songs queued",radio_playing:"{n} similar songs playing now",radio_none:"No similar songs found",radio_removed:"The similar songs are removed again",card_updated:"Mixtape was updated.",reload:"Reload",later:"Later",in_your_library:"In your library",in_catalog:"In the {provider} catalog",in_catalog_any:"In the provider's catalog",rate_song:"Rate \u201C{title}\u201D",why_short:"Why?"};function dt(l,a){return!a||!Number.isFinite(a)||a<=0?null:a<.75?l("every_day_n",{n:Math.round(1/a)}):a<1.5?l("every_day"):a<10?l("every_days",{n:Math.round(a)}):a<45?l("every_weeks",{n:Math.round(a/7)}):a<320?l("every_months",{n:Math.round(a/30.44)}):a<550?l("every_year"):l("every_years",{n:Math.round(a/365.25)})}function $(l){let a=(l?.language??navigator.language??"en").toLowerCase().startsWith("de")?Hs:Ti;return(e,t)=>{let i=a[e]??Ti[e]??e;if(t)for(let[s,n]of Object.entries(t))i=i.replace(`{${s}}`,String(n));return i}}var Cs={play:"M8,5.14V19.14L19,12.14L8,5.14Z",pause:"M14,19H18V5H14M6,19H10V5H6V19Z",next:"M16,18H18V6H16M6,18L14.5,12L6,6V18Z",prev:"M6,18V6H8V18H6M9.5,12L18,6V18L9.5,12Z",shuffle:"M17,3L22.25,7.5L17,12L22.25,16.5L17,21V18H14.26L11.44,15.18L13.56,13.06L15.5,15H17V12L17,9H15.5L6.5,18H2V15H5.26L14.26,6H17V3M2,6H6.5L9.32,8.82L7.2,10.94L5.26,9H2V6Z",heart:"M12,21.35L10.55,20.03C5.4,15.36 2,12.27 2,8.5C2,5.41 4.42,3 7.5,3C9.24,3 10.91,3.81 12,5.08C13.09,3.81 14.76,3 16.5,3C19.58,3 22,5.41 22,8.5C22,12.27 18.6,15.36 13.45,20.03L12,21.35Z",heartOutline:"M12.1,18.55L12,18.65L11.89,18.55C7.14,14.24 4,11.39 4,8.5C4,6.5 5.5,5 7.5,5C9.04,5 10.54,6 11.07,7.36H12.93C13.46,6 14.96,5 16.5,5C18.5,5 20,6.5 20,8.5C20,11.39 16.86,14.24 12.1,18.55M16.5,3C14.76,3 13.09,3.81 12,5.08C10.91,3.81 9.24,3 7.5,3C4.42,3 2,5.41 2,8.5C2,12.27 5.4,15.36 10.55,20.03L12,21.35L13.45,20.03C18.6,15.36 22,12.27 22,8.5C22,5.41 19.58,3 16.5,3Z",star:"M12,17.27L18.18,21L16.54,13.97L22,9.24L14.81,8.62L12,2L9.19,8.62L2,9.24L7.45,13.97L5.82,21L12,17.27Z",starOutline:"M12,15.39L8.24,17.66L9.23,13.38L5.91,10.5L10.29,10.13L12,6.09L13.71,10.13L18.09,10.5L14.77,13.38L15.76,17.66M22,9.24L14.81,8.63L12,2L9.19,8.63L2,9.24L7.45,13.97L5.82,21L12,17.27L18.18,21L16.54,13.97L22,9.24Z",starHalf:"M12,15.4V6.1L13.71,10.13L18.09,10.5L14.77,13.39L15.76,17.67M22,9.24L14.81,8.63L12,2L9.19,8.63L2,9.24L7.45,13.97L5.82,21L12,17.27L18.18,21L16.54,13.97L22,9.24Z",queue:"M15,6H3V8H15V6M15,10H3V12H15V10M3,16H11V14H3V16M17,6V14.18C16.69,14.07 16.35,14 16,14A3,3 0 0,0 13,17A3,3 0 0,0 16,20A3,3 0 0,0 19,17V8H22V6H17Z",close:"M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",expand:"M10,21V19H6.41L10.91,14.5L9.5,13.09L5,17.59V14H3V21H10M14.5,10.91L19,6.41V10H21V3H14V5H17.59L13.09,9.5L14.5,10.91Z",volume:"M14,3.23V5.29C16.89,6.15 19,8.83 19,12C19,15.17 16.89,17.84 14,18.7V20.77C18,19.86 21,16.28 21,12C21,7.72 18,4.14 14,3.23M16.5,12C16.5,10.23 15.5,8.71 14,7.97V16C15.5,15.29 16.5,13.76 16.5,12M3,9V15H7L12,20V4L7,9H3Z",volumeOff:"M12,4L9.91,6.09L12,8.18M4.27,3L3,4.27L7.73,9H3V15H7L12,20V13.27L16.25,17.53C15.58,18.04 14.83,18.46 14,18.7V20.77C15.38,20.45 16.63,19.82 17.68,18.96L19.73,21L21,19.73L12,10.73M19,12C19,12.94 18.8,13.82 18.46,14.64L19.97,16.15C20.62,14.91 21,13.5 21,12C21,7.72 18,4.14 14,3.23V5.29C16.89,6.15 19,8.83 19,12M16.5,12C16.5,10.23 15.5,8.71 14,7.97V10.18L16.45,12.63C16.5,12.43 16.5,12.21 16.5,12Z",playNext:"M3 10H14V12H3V10M3 6H14V8H3V6M3 14H10V16H3V14M16 13V21L22 17L16 13Z",music:"M12 3V13.55C11.41 13.21 10.73 13 10 13C7.79 13 6 14.79 6 17S7.79 21 10 21 14 19.21 14 17V7H18V3H12Z",tune:"M3,17V19H9V17H3M3,5V7H13V5H3M13,21V19H21V17H13V15H11V21H13M7,9V11H3V13H7V15H9V9H7M21,13V11H11V13H21M15,9H17V7H21V5H17V3H15V9Z",trash:"M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z",check:"M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z",alert:"M12,2L1,21H23M12,6L19.53,19H4.47M11,10V14H13V10M11,16V18H13V16",search:"M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z",back:"M15.41,16.58L10.83,12L15.41,7.41L14,6L8,12L14,18L15.41,16.58Z",addEnd:"M3 16H10V14H3M18 14V10H16V14H12V16H16V20H18V16H22V14M14 6H3V8H14M14 10H3V12H14V10Z",more:"M12,16A2,2 0 0,1 14,18A2,2 0 0,1 12,20A2,2 0 0,1 10,18A2,2 0 0,1 12,16M12,10A2,2 0 0,1 14,12A2,2 0 0,1 12,14A2,2 0 0,1 10,12A2,2 0 0,1 12,10M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8A2,2 0 0,1 10,6A2,2 0 0,1 12,4Z",quote:"M9 22C8.4 22 8 21.6 8 21V18H4C2.9 18 2 17.1 2 16V4C2 2.9 2.9 2 4 2H20C21.1 2 22 2.9 22 4V16C22 17.1 21.1 18 20 18H13.9L10.2 21.7C10 21.9 9.8 22 9.5 22H9M10 16V19.1L13.1 16H20V4H4V16H10M16.3 6L14.9 9H17V13H13V8.8L14.3 6H16.3M10.3 6L8.9 9H11V13H7V8.8L8.3 6H10.3Z",sleep:"M18.73,18C15.4,21.69 9.71,22 6,18.64C2.33,15.31 2.04,9.62 5.37,5.93C6.9,4.25 9,3.2 11.27,3C7.96,6.7 8.27,12.39 12,15.71C13.63,17.19 15.78,18 18,18C18.25,18 18.5,18 18.73,18Z",radio:"M19,1L17.74,3.75L15,5L17.74,6.26L19,9L20.25,6.26L23,5L20.25,3.75M9,4L6.5,9.5L1,12L6.5,14.5L9,20L11.5,14.5L17,12L11.5,9.5M19,15L17.74,17.74L15,19L17.74,20.25L19,23L20.25,20.25L23,19L20.25,17.74",libAdd:"M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M13,7H11V11H7V13H11V17H13V13H17V11H13V7Z",help:"M10,19H13V22H10V19M12,2C17.35,2.22 19.68,7.62 16.5,11.67C15.67,12.67 14.33,13.33 13.67,14.17C13,15 13,16 13,17H10C10,15.33 10,13.92 10.67,12.92C11.33,11.92 12.67,11.33 13.5,10.67C15.92,8.43 15.32,5.26 12,5A3,3 0 0,0 9,8H6A6,6 0 0,1 12,2Z",speakers:"M14,10A3,3 0 0,0 11,13A3,3 0 0,0 14,16A3,3 0 0,0 17,13A3,3 0 0,0 14,10M14,18A5,5 0 0,1 9,13A5,5 0 0,1 14,8A5,5 0 0,1 19,13A5,5 0 0,1 14,18M14,2A2,2 0 0,1 16,4A2,2 0 0,1 14,6A2,2 0 0,1 12,4A2,2 0 0,1 14,2M19,0H9A2,2 0 0,0 7,2V18A2,2 0 0,0 9,20H19A2,2 0 0,0 21,18V2A2,2 0 0,0 19,0M5,22H17V24H5A2,2 0 0,1 3,22V4H5",repeat:"M17,17H7V14L3,18L7,22V19H19V13H17M7,7H17V10L21,6L17,2V5H5V11H7V7Z",repeatOnce:"M13,15V9H12L10,10V11H11.5V15M17,17H7V14L3,18L7,22V19H19V13H17M7,7H17V10L21,6L17,2V5H5V11H7V7Z",chart:"M22,21H2V3H4V19H6V10H10V19H12V6H16V19H18V14H22V21Z",undo:"M12.5,8C9.85,8 7.45,9 5.6,10.6L2,7V16H11L7.38,12.38C8.77,11.22 10.54,10.5 12.5,10.5C16.04,10.5 19.05,12.81 20.1,16L22.47,15.22C21.08,11.03 17.15,8 12.5,8Z",account:"M12,4A4,4 0 0,1 16,8A4,4 0 0,1 12,12A4,4 0 0,1 8,8A4,4 0 0,1 12,4M12,14C16.42,14 20,15.79 20,18V20H4V18C4,15.79 7.58,14 12,14Z",link:"M3.9,12C3.9,10.29 5.29,8.9 7,8.9H11V7H7A5,5 0 0,0 2,12A5,5 0 0,0 7,17H11V15.1H7C5.29,15.1 3.9,13.71 3.9,12M8,13H16V11H8V13M17,7H13V8.9H17C18.71,8.9 20.1,10.29 20.1,12C20.1,13.71 18.71,15.1 17,15.1H13V17H17A5,5 0 0,0 22,12A5,5 0 0,0 17,7Z",download:"M5,20H19V18H5M19,9H15V3H9V9H5L12,16L19,9Z",chevron:"M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z",minus:"M19,13H5V11H19V13Z",plus:"M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",libRemove:"M2,6V8H14V6H2M2,10V12H11V10H2M14.17,10.76L12.76,12.17L15.59,15L12.76,17.83L14.17,19.24L17,16.41L19.83,19.24L21.24,17.83L18.41,15L21.24,12.17L19.83,10.76L17,13.59L14.17,10.76M2,14V16H11V14H2Z",playlistAdd:"M3,16H10V14H3M18,14V10H16V14H12V16H16V20H18V16H22V14M14,6H3V8H14M14,10H3V12H14V10Z",drag:"M21,11H3V9H21V11M21,13H3V15H21V13Z",devSpeaker:"M12,12A3,3 0 0,0 9,15A3,3 0 0,0 12,18A3,3 0 0,0 15,15A3,3 0 0,0 12,12M12,20A5,5 0 0,1 7,15A5,5 0 0,1 12,10A5,5 0 0,1 17,15A5,5 0 0,1 12,20M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8C10.89,8 10,7.1 10,6C10,4.89 10.89,4 12,4M17,2H7C5.89,2 5,2.89 5,4V20A2,2 0 0,0 7,22H17A2,2 0 0,0 19,20V4C19,2.89 18.1,2 17,2Z",devTv:"M21,17H3V5H21M21,3H3A2,2 0 0,0 1,5V17A2,2 0 0,0 3,19H8V21H16V19H21A2,2 0 0,0 23,17V5A2,2 0 0,0 21,3Z",devWeb:"M16.36,14C16.44,13.34 16.5,12.68 16.5,12C16.5,11.32 16.44,10.66 16.36,10H19.74C19.9,10.64 20,11.31 20,12C20,12.69 19.9,13.36 19.74,14M14.59,19.56C15.19,18.45 15.65,17.25 15.97,16H18.92C17.96,17.65 16.43,18.93 14.59,19.56M14.34,14H9.66C9.56,13.34 9.5,12.68 9.5,12C9.5,11.32 9.56,10.65 9.66,10H14.34C14.43,10.65 14.5,11.32 14.5,12C14.5,12.68 14.43,13.34 14.34,14M12,19.96C11.17,18.76 10.5,17.43 10.09,16H13.91C13.5,17.43 12.83,18.76 12,19.96M8,8H5.08C6.03,6.34 7.57,5.06 9.4,4.44C8.8,5.55 8.35,6.75 8,8M5.08,16H8C8.35,17.25 8.8,18.45 9.4,19.56C7.57,18.93 6.03,17.65 5.08,16M4.26,14C4.1,13.36 4,12.69 4,12C4,11.31 4.1,10.64 4.26,10H7.64C7.56,10.66 7.5,11.32 7.5,12C7.5,12.68 7.56,13.34 7.64,14M12,4.03C12.83,5.23 13.5,6.57 13.91,8H10.09C10.5,6.57 11.17,5.23 12,4.03M18.92,8H15.97C15.65,6.75 15.19,5.55 14.59,4.44C16.43,5.07 17.96,6.34 18.92,8M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z",devReceiver:"M20,7H4A2,2 0 0,0 2,9V15A2,2 0 0,0 4,17H5V18C5,18.6 5.4,19 6,19H8C8.6,19 9,18.6 9,18V17H15V18C15,18.6 15.4,19 16,19H18C18.6,19 19,18.6 19,18V17H20A2,2 0 0,0 22,15V9A2,2 0 0,0 20,7M14,12H4V10H14V12M18,13A2,2 0 0,1 16,11A2,2 0 0,1 18,9A2,2 0 0,1 20,11A2,2 0 0,1 18,13M6,15H4V14H6V15M10,15H8V14H10V15M14,15H12V14H14V15Z",devGroup:"M14,10A3,3 0 0,0 11,13A3,3 0 0,0 14,16A3,3 0 0,0 17,13A3,3 0 0,0 14,10M14,18A5,5 0 0,1 9,13A5,5 0 0,1 14,8A5,5 0 0,1 19,13A5,5 0 0,1 14,18M14,2A2,2 0 0,1 16,4A2,2 0 0,1 14,6A2,2 0 0,1 12,4A2,2 0 0,1 14,2M19,0H9A2,2 0 0,0 7,2V18A2,2 0 0,0 9,20H19A2,2 0 0,0 21,18V2A2,2 0 0,0 19,0M5,22H17V24H5A2,2 0 0,1 3,22V4H5",devLaptop:"M4,6H20V16H4M20,18A2,2 0 0,0 22,16V6C22,4.89 21.1,4 20,4H4C2.89,4 2,4.89 2,6V16A2,2 0 0,0 4,18H0V20H24V18H20Z",devLights:"M15 14V16A1 1 0 0 1 14 17H10A1 1 0 0 1 9 16V14A5 5 0 1 1 15 14M14 18H10V19A1 1 0 0 0 11 20H13A1 1 0 0 0 14 19M7 19V18H5V19A1 1 0 0 0 6 20H7.17A2.93 2.93 0 0 1 7 19M5 10A6.79 6.79 0 0 1 5.68 7A4 4 0 0 0 4 14.45V16A1 1 0 0 0 5 17H7V14.88A6.92 6.92 0 0 1 5 10M17 18V19A2.93 2.93 0 0 1 16.83 20H18A1 1 0 0 0 19 19V18M18.32 7A6.79 6.79 0 0 1 19 10A6.92 6.92 0 0 1 17 14.88V17H19A1 1 0 0 0 20 16V14.45A4 4 0 0 0 18.32 7Z",devSmart:"M16.5 3H21.5C22.3 3 23 3.7 23 4.5V7.5C23 8.3 22.3 9 21.5 9H18L15 12V4.5C15 3.7 15.7 3 16.5 3M3 3C1.9 3 1 3.9 1 5V19C1 20.1 1.9 21 3 21H11C12.1 21 13 20.1 13 19V5C13 3.9 12.1 3 11 3H3M7 5C8.1 5 9 5.9 9 7S8.1 9 7 9 5 8.1 5 7 5.9 5 7 5M7 11C9.2 11 11 12.8 11 15S9.2 19 7 19 3 17.2 3 15 4.8 11 7 11M7 13C5.9 13 5 13.9 5 15S5.9 17 7 17 9 16.1 9 15 8.1 13 7 13",devTablet:"M19,18H5V6H19M21,4H3C1.89,4 1,4.89 1,6V18A2,2 0 0,0 3,20H21A2,2 0 0,0 23,18V6C23,4.89 22.1,4 21,4Z",save:"M15,9H5V5H15M12,19A3,3 0 0,1 9,16A3,3 0 0,1 12,13A3,3 0 0,1 15,16A3,3 0 0,1 12,19M17,3H5C3.89,3 3,3.9 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V7L17,3Z",linkOff:"M17,7H13V8.9H17C18.71,8.9 20.1,10.29 20.1,12C20.1,13.43 19.12,14.63 17.79,15L19.25,16.44C20.88,15.61 22,13.95 22,12A5,5 0 0,0 17,7M16,11H13.81L15.81,13H16V11M2,4.27L5.11,7.38C3.29,8.12 2,9.91 2,12A5,5 0 0,0 7,17H11V15.1H7C5.29,15.1 3.9,13.71 3.9,12C3.9,10.41 5.11,9.1 6.66,8.93L8.73,11H8V13H10.73L13,15.27V17H14.73L18.74,21L20,19.74L3.27,3L2,4.27Z",headphones:"M12,1C7,1 3,5 3,10V17A3,3 0 0,0 6,20H9V12H5V10A7,7 0 0,1 12,3A7,7 0 0,1 19,10V12H15V20H18A3,3 0 0,0 21,17V10C21,5 16.97,1 12,1Z",bringHere:"M20,5.41L18.59,4L7,15.59V9H5V19H15V17H8.41L20,5.41Z",remoteTv:"M9,2C7.89,2 7,2.89 7,4V20C7,21.11 7.89,22 9,22H15C16.11,22 17,21.11 17,20V4C17,2.89 16.11,2 15,2H13V4H11V2H9M11,6H13V8H15V10H13V12H11V10H9V8H11V6M9,14H11V16H9V14M13,14H15V16H13V14M9,18H11V20H9V18M13,18H15V20H13V18Z",remote:"M12,0C8.96,0 6.21,1.23 4.22,3.22L5.63,4.63C7.26,3 9.5,2 12,2C14.5,2 16.74,3 18.36,4.64L19.77,3.23C17.79,1.23 15.04,0 12,0M7.05,6.05L8.46,7.46C9.37,6.56 10.62,6 12,6C13.38,6 14.63,6.56 15.54,7.46L16.95,6.05C15.68,4.78 13.93,4 12,4C10.07,4 8.32,4.78 7.05,6.05M12,15A2,2 0 0,1 10,13A2,2 0 0,1 12,11A2,2 0 0,1 14,13A2,2 0 0,1 12,15M15,9H9A1,1 0 0,0 8,10V22A1,1 0 0,0 9,23H15A1,1 0 0,0 16,22V10A1,1 0 0,0 15,9Z",phone:"M17,19H7V5H17M17,1H7C5.89,1 5,1.89 5,3V21A2,2 0 0,0 7,23H17A2,2 0 0,0 19,21V3C19,1.89 18.1,1 17,1Z",settings:"M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z",arrowUp:"M13,20H11V8L5.5,13.5L4.08,12.08L12,4.16L19.92,12.08L18.5,13.5L13,8V20Z",arrowDown:"M11,4H13V16L18.5,10.5L19.92,11.92L12,19.84L4.08,11.92L5.5,10.5L11,16V4Z"},_=(l,a="")=>gi`<svg class="ic ${a}" viewBox="0 0 24 24" aria-hidden="true"><path d=${Cs[l]}></path></svg>`;var te=l=>{if(!Number.isFinite(l)||l<0)return"0:00";l=Math.floor(l);let a=Math.floor(l/3600),e=Math.floor(l%3600/60),t=String(l%60).padStart(2,"0");return a?`${a}:${String(e).padStart(2,"0")}:${t}`:`${e}:${t}`};function Ei(l,a){let e=a.steepness;if(e===0)return 1;let t=Math.max(a.peak_days*86400,604800),i=Math.abs(Math.log2(Math.max(l,604800)/t)),s=a.curvature,n=i;if(Math.abs(s)>=1e-9){let r=1.25**s;n=(r**i-1)/Math.log(r)}return 2**Math.max(-1e3,Math.min(1e3,-e*n))}function we(l,a){let e=a.toLowerCase().startsWith("de"),t=(i,s,n)=>`${i.toLocaleString(a)} ${i===1?s:n}`;return l<14?t(Math.max(1,Math.round(l)),e?"Tag":"day",e?"Tage":"days"):l<60?t(Math.round(l/7),e?"Woche":"week",e?"Wochen":"weeks"):l<548?t(Math.round(l/30.44),e?"Monat":"month",e?"Monate":"months"):t(Math.round(l/365.25),e?"Jahr":"year",e?"Jahre":"years")}var pt=(l,a,e)=>Math.max(a,Math.min(e,l));function se(l){try{return window.localStorage.getItem(l)}catch{return null}}function he(l,a){try{window.localStorage.setItem(l,a)}catch{}}async function Ai(l){try{let a=new Image;a.crossOrigin="anonymous",a.decoding="async",a.src=l,await a.decode();let e=24,t=document.createElement("canvas");t.width=t.height=e;let i=t.getContext("2d",{willReadFrequently:!0});if(!i)return null;i.drawImage(a,0,0,e,e);let{data:s}=i.getImageData(0,0,e,e),n=Array.from({length:12},()=>({weight:0,h:0,s:0}));for(let m=0;m<s.length;m+=4){let[g,v,y]=Ps(s[m],s[m+1],s[m+2]),w=v*Math.max(0,1-Math.abs(y-.5)*1.8);if(w<.08)continue;let L=n[Math.min(11,Math.floor(g*12))];L.weight+=w,L.h+=g*w,L.s+=v*w}let r=n.reduce((m,g)=>g.weight>m.weight?g:m);if(r.weight<4)return null;let d=Math.round(r.h/r.weight*360),u=Math.round(pt(r.s/r.weight,.45,.85)*100);return`hsl(${d} ${u}% 64%)`}catch{return null}}function Ps(l,a,e){l/=255,a/=255,e/=255;let t=Math.max(l,a,e),i=Math.min(l,a,e),s=(t+i)/2;if(t===i)return[0,0,s];let n=t-i,r=s>.5?n/(2-t-i):n/(t+i),d;return t===l?d=(a-e)/n+(a<e?6:0):t===a?d=(e-l)/n+2:d=(l-a)/n+4,[d/6,r,s]}function qt(l,a,e,t,i=Date.now()){let s=l;return e&&Number.isFinite(a)&&(s+=(i-a)/1e3),t?pt(s,0,t):Math.max(0,s)}var Ee=class{constructor(a){this._tick=a;this._pace=0}run(a,e=1e3){a&&(this._timer===void 0||this._pace!==e)?(window.clearInterval(this._timer),this._pace=e,this._timer=window.setInterval(this._tick,e)):a||this.stop()}stop(){window.clearInterval(this._timer),this._timer=void 0}},re=class extends E{constructor(){super(...arguments);this.position=0;this.reportedAt=Number.NaN;this.duration=0;this.playing=!1;this.label="";this._seek=null;this._now=Date.now();this._ticker=new Ee(()=>this._now=Date.now())}static{this.styles=C`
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
  `}disconnectedCallback(){super.disconnectedCallback(),this._ticker.stop(),window.clearTimeout(this._release)}updated(){this._ticker.run(this.isConnected&&this.playing)}render(){let e=this.duration,t=this._seek??qt(this.position,this.reportedAt,this.playing,e,this._now);return o`<span class="time">${te(t)}</span>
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
      <span class="time">${e?te(e):""}</span>`}_fraction(e){let t=e.currentTarget.getBoundingClientRect();return pt((e.clientX-t.left)/t.width,0,1)}_start(e){this.duration&&(window.clearTimeout(this._release),e.currentTarget.setPointerCapture(e.pointerId),this._seek=this._fraction(e)*this.duration)}_move(e){this._seek!==null&&(this._seek=this._fraction(e)*this.duration)}_end(){this._seek!==null&&(this.dispatchEvent(new CustomEvent("mx-seek",{detail:{position:Math.round(this._seek)},bubbles:!0,composed:!0})),window.clearTimeout(this._release),this._release=window.setTimeout(()=>this._seek=null,1200))}};h([x({type:Number})],re.prototype,"position",2),h([x({type:Number})],re.prototype,"reportedAt",2),h([x({type:Number})],re.prototype,"duration",2),h([x({type:Boolean})],re.prototype,"playing",2),h([x()],re.prototype,"label",2),h([f()],re.prototype,"_seek",2),h([f()],re.prototype,"_now",2);var Ue=class extends E{constructor(){super(...arguments);this.until=0;this._now=Date.now();this._ticker=new Ee(()=>this._now=Date.now())}disconnectedCallback(){super.disconnectedCallback(),this._ticker.stop()}updated(){this._ticker.run(this.isConnected&&this.until*1e3>this._now)}render(){return te(Math.max(0,this.until-this._now/1e3))}};h([x({type:Number})],Ue.prototype,"until",2),h([f()],Ue.prototype,"_now",2);customElements.get("cloudless-mixtape-progress")||customElements.define("cloudless-mixtape-progress",re);customElements.get("cloudless-mixtape-countdown")||customElements.define("cloudless-mixtape-countdown",Ue);var Rt=class extends HTMLElement{constructor(){super(...arguments);this._slide=null;this._down=e=>{let t=this._input;if(!(!t||t.disabled)&&(this._quiet(),this._slide={id:e.pointerId,x:e.clientX,y:e.clientY,start:Number(t.value),mode:"wait"},e.pointerType==="mouse")){let i=t.getBoundingClientRect(),[s,n]=this._range(t),r=Math.min(1,Math.max(0,(e.clientX-i.left)/(i.width||1)));this._set(t,s+r*(n-s)),this._slide.start=Number(t.value),this._slide.mode="drag",this.setPointerCapture(e.pointerId),t.focus({preventScroll:!0})}};this._move=e=>{let t=this._slide,i=this._input;if(!t||!i||t.id!==e.pointerId||t.mode==="scroll")return;let s=e.clientX-t.x,n=e.clientY-t.y;if(t.mode==="wait"){if(Math.abs(n)>8&&Math.abs(n)>=Math.abs(s)){t.mode="scroll";return}if(Math.abs(s)<10||Math.abs(s)<Math.abs(n)*1.5)return;t.mode="drag",t.x=e.clientX,this.setPointerCapture(e.pointerId),navigator.vibrate?.(5);return}let[r,d]=this._range(i),u=i.getBoundingClientRect().width||1;this._set(i,t.start+(e.clientX-t.x)/u*(d-r))};this._up=e=>{let t=this._slide,i=this._input;!t||t.id!==e.pointerId||(this._slide=null,!(t.mode!=="drag"||!i)&&i.dispatchEvent(new Event("change",{bubbles:!0})))};this._cancel=e=>{let t=this._slide,i=this._input;!t||t.id!==e.pointerId||(this._slide=null,t.mode==="drag"&&i&&this._set(i,t.start))}}connectedCallback(){this.style.touchAction="pan-y",this.style.display||(this.style.display="flex"),this.style.alignItems="center",this.style.cursor="pointer",this._quiet(),this.addEventListener("pointerdown",this._down),this.addEventListener("pointermove",this._move),this.addEventListener("pointerup",this._up),this.addEventListener("pointercancel",this._cancel)}disconnectedCallback(){this.removeEventListener("pointerdown",this._down),this.removeEventListener("pointermove",this._move),this.removeEventListener("pointerup",this._up),this.removeEventListener("pointercancel",this._cancel)}get _input(){return this.querySelector('input[type="range"]')}_quiet(){let e=this._input;e&&(e.style.pointerEvents="none",e.style.flex=e.style.flex||"1",e.style.minWidth="0")}_range(e){let t=Number(e.min||0),i=Number(e.max||100);return[t,i>t?i:t+1]}_set(e,t){let i=e.value,[s,n]=this._range(e);e.value=String(Math.min(n,Math.max(s,t))),e.value!==i&&e.dispatchEvent(new Event("input",{bubbles:!0}))}};customElements.get("cloudless-mixtape-steady")||customElements.define("cloudless-mixtape-steady",Rt);var J=C`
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
`;try{CSS.registerProperty?.({name:"--mx-accent",syntax:"<color>",inherits:!0,initialValue:"hsl(252 85% 76%)"})}catch{}function O(l){return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches||getComputedStyle(l).getPropertyValue("--mx-motion").trim()==="0"?0:1}function Le(l){let a=new Map;return l?.querySelectorAll("[data-flip]").forEach(e=>{a.set(e.dataset.flip,e.getBoundingClientRect().top)}),a}function ct(l,a,e){!l||!a.size||!O(e)||l.querySelectorAll("[data-flip]").forEach(t=>{let i=a.get(t.dataset.flip);if(i===void 0)return;let s=i-t.getBoundingClientRect().top;Math.abs(s)<1||Math.abs(s)>2e3||t.animate([{transform:`translateY(${s}px)`},{transform:"none"}],{duration:280,easing:"cubic-bezier(0.2, 0.8, 0.2, 1)"})})}var ht="cubic-bezier(0.2, 0.8, 0.2, 1)",Mi="cubic-bezier(0.4, 0, 0.2, 1)",Ae=class extends E{constructor(){super(...arguments);this.open=!1;this.content=null;this._shown=!1;this._animation=null}createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),this.style.display=this._shown?"block":"none"}willUpdate(e){e.has("open")&&this.open&&(this._shown=!0)}render(){return this._shown&&this.content?this.content():p}updated(e){if(this.style.display=this._shown?"block":"none",!e.has("open"))return;let t=e.get("open");this.open?this._grow():t&&this._shrink()}_grow(){this._animation?.cancel(),O(this)&&(this.style.height="0px",this.style.overflow="hidden",requestAnimationFrame(()=>{if(!this.open)return;let e=this.scrollHeight;this.style.height="";let t=this.animate([{height:"0px",opacity:0},{height:`${e}px`,opacity:1}],{duration:Math.min(360,230+e*.5),easing:ht});this._animation=t,t.onfinish=t.oncancel=()=>{this._animation===t&&(this.style.overflow="")}}))}_shrink(){if(this._animation?.cancel(),!O(this)){this._shown=!1;return}let e=this.offsetHeight;this.style.overflow="hidden";let t=this.animate([{height:`${e}px`,opacity:1},{height:"0px",opacity:0}],{duration:Math.min(300,190+e*.4),easing:Mi,fill:"forwards"});this._animation=t,t.onfinish=()=>{this._animation===t&&(this.open||(this._shown=!1),this.updateComplete.then(()=>{t.cancel(),this.style.overflow=""}))}}};h([x({type:Boolean})],Ae.prototype,"open",2),h([x({attribute:!1})],Ae.prototype,"content",2),h([f()],Ae.prototype,"_shown",2);customElements.get("cloudless-mixtape-fold")||customElements.define("cloudless-mixtape-fold",Ae);var Li=new WeakSet;function Hi(l,a){l?.querySelectorAll("details").forEach(e=>{if(Li.has(e))return;Li.add(e);let t=e.querySelector(":scope > summary");t?.addEventListener("click",i=>{if(!O(a))return;i.preventDefault();let s=t.offsetHeight,n=e.offsetHeight;if(e.getAnimations().forEach(r=>r.cancel()),e.style.overflow="hidden",e.open){let r=e.animate([{height:`${n}px`},{height:`${s}px`}],{duration:Math.min(280,150+(n-s)*.35),easing:Mi});r.onfinish=()=>{e.open=!1,e.style.overflow=""}}else{e.open=!0;let r=e.scrollHeight,d=e.animate([{height:`${n}px`},{height:`${r}px`}],{duration:Math.min(340,180+(r-n)*.4),easing:ht});d.onfinish=()=>e.style.overflow=""}})})}function ut(l){!l||!O(l)||l.animate([{boxShadow:"inset 0 0 0 999px color-mix(in srgb, var(--mx-accent, #a99bf7) 32%, transparent)"},{boxShadow:"inset 0 0 0 999px transparent"}],{duration:900,easing:"ease-out"})}function Ci(l){!l||!O(l)||l.animate([{transform:"scale(1)"},{transform:"scale(1.14)",color:"var(--mx-accent, #a99bf7)"},{transform:"scale(1)"}],{duration:520,easing:ht})}function Pi(l,a){if(!l||!O(l)||!a)return;let e=l.offsetHeight;Math.abs(e-a)<2||l.animate([{height:`${a}px`,overflow:"hidden"},{height:`${e}px`,overflow:"hidden"}],{duration:Math.min(320,160+Math.abs(e-a)*.4),easing:ht})}var ie=C`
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
`;var Ri="cloudless_mixtape_prefs",Vt="cloudless-mixtape-prefs",qi={confirm_library_remove:!0,library_swipe_right:"end",radio_source:"catalog",stage_folded:!1,device_player:null,room_headings:!1};function Y(){try{let l=JSON.parse(se(Ri)??"{}"),a={...qi};return typeof l?.confirm_library_remove=="boolean"&&(a.confirm_library_remove=l.confirm_library_remove),(l?.library_swipe_right==="next"||l?.library_swipe_right==="end")&&(a.library_swipe_right=l.library_swipe_right),(l?.radio_source==="library"||l?.radio_source==="catalog")&&(a.radio_source=l.radio_source),typeof l?.stage_folded=="boolean"&&(a.stage_folded=l.stage_folded),typeof l?.device_player=="string"&&l.device_player&&(a.device_player=l.device_player),typeof l?.room_headings=="boolean"&&(a.room_headings=l.room_headings),a}catch{return{...qi}}}function ue(l,a){let e={...Y(),[l]:a};he(Ri,JSON.stringify(e)),window.dispatchEvent(new CustomEvent(Vt))}function mt(l){return window.addEventListener(Vt,l),()=>window.removeEventListener(Vt,l)}var qs=92,Vi=8,Rs=36,zt=400,Vs=6e3,zs=450,Is=2500,zi=(()=>{let l=[];for(let e=0;e<=32;e+=1){let t=e/32,i=1-Math.exp(-6.2*t)*Math.cos(9.5*t);l.push(i.toFixed(4))}let a=`linear(${l.join(", ")})`;try{if(CSS.supports("transition-timing-function",a))return a}catch{}return"cubic-bezier(0.34, 1.36, 0.64, 1)"})(),U=null,_t=!1;function It(l){_t=l}function Ii(l,a){let e=Math.abs(l);if(e<=a)return l;let t=e-a,i=Math.max(a*.35,40);return Math.sign(l)*(a+i*(1-1/(t/i+1)))}var F=class extends E{constructor(){super(...arguments);this.start=[];this.end=[];this.disabled=!1;this.removed=!1;this.removedText="";this.undoText="";this.undoable=!1;this.longPress=!1;this._offset=0;this._dragging=!1;this._armed=!1;this._flying=!1;this._gone=!1;this._gesture=null;this._guardUntil=0;this._onOutside=e=>{e.composedPath().includes(this)||this.close()};this._onScroll=e=>{e.composedPath().includes(this)||this.close()};this._down=e=>{this.disabled||this.removed||this._gone||_t||e.pointerType==="mouse"&&e.button!==0||e.composedPath().some(i=>i instanceof Element&&(i.hasAttribute("data-noswipe")||i.classList.contains("bg")))||(U&&U!==this&&U.close(),this._gesture={x:e.clientX,y:e.clientY,base:this._offset,id:e.pointerId,decided:!1,horizontal:!1,type:e.pointerType},window.clearTimeout(this._pressTimer),this.longPress&&e.pointerType!=="mouse"&&this._offset===0&&(this._pressTimer=window.setTimeout(()=>{let i=this._gesture;!i||i.decided||i.id!==e.pointerId||(this._gesture=null,this._guardUntil=Date.now()+zt*2,navigator.vibrate?.(12),this.dispatchEvent(new CustomEvent("mx-longpress",{detail:{pointerId:i.id,x:i.x,y:i.y,row:this},bubbles:!0,composed:!0})))},zs)))};this._move=e=>{let t=this._gesture;if(!t||e.pointerId!==t.id)return;if(_t){this._gesture=null;return}let i=e.clientX-t.x,s=e.clientY-t.y;if(!t.decided){if(Math.abs(i)<Vi&&Math.abs(s)<Vi)return;if(t.decided=!0,window.clearTimeout(this._pressTimer),t.horizontal=Math.abs(i)>Math.abs(s)*1.2,!t.horizontal){this._gesture=null;return}try{this.setPointerCapture(e.pointerId)}catch{}this._dragging=!0}let n=this.clientWidth||1,r=t.base+i;r>0&&!this.start.length||r<0&&!this.end.length?r=Ii(r,0)*.35:r=Ii(r,n*.9);let d=Math.abs(r)>=this._commitAt()&&(r>0?this.start.length:this.end.length)>0;d&&!this._armed&&navigator.vibrate?.(10),this._armed=d,this._offset=r};this._up=e=>{let t=this._gesture;if(window.clearTimeout(this._pressTimer),!t||e.pointerId!==t.id)return;if(this._gesture=null,!t.horizontal){this._offset!==0&&(this._guardUntil=Date.now()+zt,this.close());return}this._guardUntil=Date.now()+zt,this._dragging=!1;let i=this._offset,s=i>0?this.start:this.end;if(this._armed&&s.length){this._run(s[0]);return}this._armed=!1,Math.abs(i)>=Rs&&s.length?(this._offset=Math.sign(i)*this._openWidth(s),U&&U!==this&&U.close(),U=this,this._listen()):this.close()};this._cancel=e=>{let t=this._gesture;!t||e.pointerId!==t.id||e.type==="lostpointercapture"&&(!this._dragging||e.target!==this)||(window.clearTimeout(this._pressTimer),this._gesture=null,this._dragging=!1,this._armed=!1,this.close())}}static{this.styles=C`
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
  `}disconnectedCallback(){super.disconnectedCallback(),this._unlisten(),window.clearTimeout(this._restoreTimer),window.clearTimeout(this._pressTimer),window.clearTimeout(this._leaveTimer),U===this&&(U=null)}connectedCallback(){super.connectedCallback(),this.style.setProperty("--mx-spring",zi),this.addEventListener("pointerdown",this._down),this.addEventListener("pointermove",this._move),this.addEventListener("pointerup",this._up),this.addEventListener("pointercancel",this._cancel),this.addEventListener("lostpointercapture",this._cancel),this.addEventListener("dragstart",e=>e.preventDefault()),this.addEventListener("touchmove",e=>{_t&&e.cancelable&&e.preventDefault()},{passive:!1}),this.addEventListener("click",e=>{Date.now()<this._guardUntil&&!e.composedPath()[0]?.closest?.(".bg, .gone-bar")&&(e.stopPropagation(),e.preventDefault())},!0)}willUpdate(e){e.has("removed")&&this.removed&&(window.clearTimeout(this._leaveTimer),this._gesture=null,this._dragging=!1,this._armed=!1,this._flying=!1,this._offset=0,U===this&&(U=null),this._unlisten())}updated(e){e.has("_gone")&&this.toggleAttribute("gone",this._gone),e.has("removed")&&this.removed&&O(this)&&this.renderRoot.querySelector(".fg")?.animate([{opacity:0,transform:"translateX(-12px)"},{opacity:1,transform:"none"}],{duration:260,easing:"cubic-bezier(0.2, 0.8, 0.2, 1)"}),e.has("_armed")&&this._armed&&this._dragging&&O(this)&&this.renderRoot.querySelector(".peek .mark .ic")?.animate([{transform:"scale(1)"},{transform:"scale(1.35)"},{transform:"scale(1.12)"}],{duration:320,easing:zi})}render(){let e=this._offset,t=this.clientWidth||1,i=e>0?this.start:e<0?this.end:[],s=this._dragging||this._armed||this._flying,n=!s&&e!==0&&Math.abs(e)<=this._openWidth(i)+1,r=[this._dragging?"dragging":"",n?"open":"",this._flying?"flying":""].join(" ");return o`<div class="wrap ${r}">
      ${this._renderSide("start",this.start,e>0?Math.min(e,t):0,s)}
      ${this._renderSide("end",this.end,e<0?Math.min(-e,t):0,s)}
      <div class="fg" style="transform: translateX(${e}px)"><slot></slot></div>
      ${this.removed?o`<div class="gone-bar" role="status">
            <span>${this.removedText}</span>
            ${this.undoable?o`<button
                  @click=${d=>{d.stopPropagation(),this.dispatchEvent(new CustomEvent("mx-undo",{bubbles:!0,composed:!0}))}}
                >
                  ${this.undoText}
                </button>`:p}
          </div>`:p}
    </div>`}_renderSide(e,t,i,s){if(!t.length)return p;let n=i>0,r=t[0],d=r.tone??"accent";if(s){let u=n?Math.min(1,i/this._commitAt()):0,m=.6+.4*u;return o`<div
        class="bg peek ${e} ${d} ${n&&this._armed?"armed":""}"
        style="width:${i}px; --p:${(u*.92).toFixed(3)}; --s:${this._armed?1.12:m.toFixed(3)}"
        aria-hidden="true"
      >
        <i class="fill"></i>
        <span class="mark">
          ${e==="start"?o`<span class="label">${r.label}</span>`:p}${_(r.icon)}${e==="end"?o`<span class="label">${r.label}</span>`:p}
        </span>
      </div>`}return o`<div class="bg ${e} ${d}" style="width:${i}px" aria-hidden=${n?"false":"true"}>
      ${n?t.map(u=>o`<button
              class=${u.tone??"accent"}
              tabindex="0"
              aria-label=${u.label}
              @click=${m=>{m.stopPropagation(),this._run(u)}}
            >
              ${_(u.icon)}<span>${u.label}</span>
            </button>`):p}
    </div>`}close(){window.clearTimeout(this._leaveTimer),!(this._offset===0&&!this._armed&&!this._flying)&&(this._offset=0,this._armed=!1,this._flying=!1,U===this&&(U=null),this._unlisten())}flyOut(e=-1){let t=e>0?this.start:this.end;return!O(this)||!t.length?Promise.resolve():(U&&U!==this&&U.close(),this._dragging=!1,this._armed=!0,this._flying=!0,this._offset=e*(this.clientWidth||300),this._waitForList(),new Promise(i=>window.setTimeout(i,230)))}collapse(){this._gone||(this._fold(),window.clearTimeout(this._restoreTimer),this._restoreTimer=window.setTimeout(()=>this.restore(),Vs+240))}vanish(){if(this._gone||!this.isConnected)return Promise.resolve();let e=this._fold();return new Promise(t=>window.setTimeout(t,e+20))}restore(){window.clearTimeout(this._restoreTimer),this._gone&&(this._gone=!1,this.getAnimations().forEach(e=>e.cancel()),this._offset=0,this._armed=!1,this._flying=!1,this.animate([{opacity:0,transform:"scale(0.98)"},{opacity:1,transform:"none"}],{duration:220*O(this),easing:"ease-out"}))}_fold(){this._gone=!0;let e=this.offsetHeight,t=Math.round(Math.min(320,200+e*.8)*O(this));return t&&this.animate([{height:`${e}px`,opacity:1},{height:"0px",opacity:0,marginTop:"-2px"}],{duration:t,easing:"cubic-bezier(0.4, 0, 0.2, 1)",fill:"forwards"}),t}_waitForList(){window.clearTimeout(this._leaveTimer),this._leaveTimer=window.setTimeout(()=>{!this.removed&&!this._gone&&this.close()},Is)}_run(e){let t=this.start.includes(e)?1:-1,i=this.clientWidth||1;if(this._unlisten(),U===this&&(U=null),this._dragging=!1,this._armed=!0,this._flying=!0,this._offset=t*i,this.dispatchEvent(new CustomEvent("mx-swipe",{detail:{id:e.id,row:this}})),e.leaves){this._waitForList();return}let s=230*O(this);window.setTimeout(()=>{this._flying=!1,this._armed=!1,this._offset=0},s)}_openWidth(e){return Math.min(e.length*qs,(this.clientWidth||300)*.7)}_commitAt(){let e=this.clientWidth||300;return Math.max(120,Math.min(e*.55,340))}_listen(){document.addEventListener("pointerdown",this._onOutside,!0),document.addEventListener("scroll",this._onScroll,!0)}_unlisten(){document.removeEventListener("pointerdown",this._onOutside,!0),document.removeEventListener("scroll",this._onScroll,!0)}};h([x({attribute:!1})],F.prototype,"start",2),h([x({attribute:!1})],F.prototype,"end",2),h([x({type:Boolean})],F.prototype,"disabled",2),h([x({type:Boolean,reflect:!0})],F.prototype,"removed",2),h([x({attribute:!1})],F.prototype,"removedText",2),h([x({attribute:!1})],F.prototype,"undoText",2),h([x({type:Boolean})],F.prototype,"undoable",2),h([x({type:Boolean})],F.prototype,"longPress",2),h([f()],F.prototype,"_offset",2),h([f()],F.prototype,"_dragging",2),h([f()],F.prototype,"_armed",2),h([f()],F.prototype,"_flying",2),h([f()],F.prototype,"_gone",2);customElements.get("cloudless-mixtape-swipe")||customElements.define("cloudless-mixtape-swipe",F);var Be=null,We=null;function gt(l,a=!1){return!a&&Be&&Date.now()-Be.at<3e5?Promise.resolve(Be.items):We||(We=l.callWS({type:"cloudless_mixtape/library/recent",limit:12}).then(e=>(Be={at:Date.now(),items:e},e)).catch(()=>Be?.items??[]).finally(()=>{We=null}),We)}var Oi=["recent","playlist","album","artist","track"],Ot=["track","album","artist","playlist"],Os=60,Ns=350,Nt="cloudless_mixtape_library_category",Ds=520,Ni=5e3,Gs={apple_music:"Apple Music",spotify:"Spotify",tidal:"Tidal",deezer:"Deezer",qobuz:"Qobuz",ytmusic:"YouTube Music",soundcloud:"SoundCloud",plex:"Plex",jellyfin:"Jellyfin",subsonic:"Subsonic",opensubsonic:"Subsonic",tunein:"TuneIn"},D=class extends E{constructor(){super(...arguments);this.snapshot=null;this.playing=!1;this._category=Oi.includes(se(Nt))?se(Nt):"recent";this._favorites=!1;this._query="";this._items=null;this._more=!1;this._loading=!1;this._found=null;this._stack=[];this._open=null;this._confirm=null;this._removing=null;this._ghosts=new Map;this._ghostTimers=new Map;this._wide=!1;this._prefs=Y();this._listKey="";this._navDir=0;this._scrolls=[];this._scrollTo=null;this._swipeCache=new Map;this._lastConfirm=null;this._lastRemoving=null;this._flipBefore=null}static{this.styles=[J,ie,C`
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
    `]}connectedCallback(){super.connectedCallback(),this._observer=new ResizeObserver(e=>{let t=e[0].contentRect.width>=Ds;t!==this._wide&&(this._wide=t,this._open=null)}),this._observer.observe(this),this._stopPrefs=mt(()=>this._prefs=Y())}disconnectedCallback(){super.disconnectedCallback(),window.clearTimeout(this._searchTimer),this._observer?.disconnect(),this._stopPrefs?.()}willUpdate(e){(e.has("_items")||e.has("_found")||e.has("_stack"))&&(this._flipBefore=Le(this.renderRoot)),this._confirm&&(this._lastConfirm=this._confirm),this._removing&&(this._lastRemoving=this._removing.item)}updated(e){if(this._flipBefore&&((!e.has("_stack")||e.get("_stack")?.length===this._stack.length)&&ct(this.renderRoot,this._flipBefore,this),this._flipBefore=null),this.hass&&!this._stack.length&&this._load(),this._scrollTo!==null&&e.has("_stack")){let t=this.parentElement;t&&(t.scrollTop=this._scrollTo),this._scrollTo=null}}get _searching(){return this._query.trim().length>=2}_load(){let e=this._query.trim(),t=this._searching?`search|${e}`:`${this._category}|${this._favorites}`;if(t!==this._listKey){if(this._listKey=t,window.clearTimeout(this._searchTimer),this._searching){this._loading=!0,this._searchTimer=window.setTimeout(async()=>{try{let i=await this.hass.callWS({type:"cloudless_mixtape/library/search",query:e,limit:8});t===this._listKey&&(this._found=i)}catch(i){t===this._listKey&&(this._found={track:[],album:[],artist:[],playlist:[]}),this._fail(i)}finally{t===this._listKey&&(this._loading=!1)}},Ns);return}if(this._found=null,this._items=null,this._category==="recent"){this._more=!1,gt(this.hass,!0).then(i=>{t===this._listKey&&(this._items=this._favorites?i.filter(s=>s.favorite):i)});return}this._page(t,0)}}async _page(e,t){this._loading=!0;try{let i=await this.hass.callWS({type:"cloudless_mixtape/library/list",media_type:this._category,favorite:this._favorites,limit:Os,offset:t});if(e!==this._listKey)return;this._items=t?[...this._items??[],...i.items]:i.items,this._more=i.more}catch(i){e===this._listKey&&(this._items=this._items??[]),this._fail(i)}finally{e===this._listKey&&(this._loading=!1)}}async _enter(e){let t={item:e,tracks:null,albums:[]};this._scrolls.push(this.parentElement?.scrollTop??0),this._scrollTo=0,this._navDir=1,this._stack=[...this._stack,t],this._open=null;try{let i=await this.hass.callWS({type:"cloudless_mixtape/library/open",media_type:e.media_type,item_id:e.item_id,provider:e.provider});t.tracks=i.tracks??[],t.albums=i.albums??[]}catch(i){t.tracks=[],t.failed=!0,this._fail(i)}this._stack=[...this._stack]}render(){let e=$(this.hass),t=this._stack[this._stack.length-1];return o`${ee(this._stack.length,o`<div class="pane ${this._navDir?"mx-pane-in":""}" style="--mx-dir:${this._navDir||1}">
          ${t?this._renderDetail(e,t):this._renderBrowse(e)}
        </div>`)}
      <cloudless-mixtape-fold class="confirm-fold" .open=${!!this._confirm} .content=${()=>this._renderConfirm(e)}></cloudless-mixtape-fold>
      <cloudless-mixtape-fold class="confirm-fold" .open=${!!this._removing} .content=${()=>this._renderRemoving(e)}></cloudless-mixtape-fold>`}_renderBrowse(e){return o`
      <div class="bar">
        <div class="search">
          ${_("search")}
          <input
            type="text"
            inputmode="search"
            enterkeyhint="search"
            autocomplete="off"
            placeholder=${e("search_placeholder")}
            aria-label=${e("search_placeholder")}
            .value=${this._query}
            @input=${t=>this._query=t.target.value}
          />
          ${this._query?o`<button aria-label=${e("clear")} @click=${()=>this._query=""}>${_("close")}</button>`:p}
        </div>
        ${this._searching?p:o`<div class="chips">
              ${Oi.map(t=>o`<button class="pill ${t===this._category?"on":""}" @click=${()=>this._choose(t)}>
                    <span>${e(`cat_${t}`)}</span>
                  </button>`)}
              <button
                class="pill ${this._favorites?"on":""}"
                aria-pressed=${this._favorites?"true":"false"}
                aria-label=${e("only_favorites")}
                title=${e("only_favorites")}
                @click=${()=>this._favorites=!this._favorites}
              >
                ${_(this._favorites?"heart":"heartOutline")}
              </button>
            </div>`}
      </div>
      ${this._searching?this._renderFound(e):this._renderList(e)}
    `}_renderList(e){let t=this._items;return t?t.length?o`<div class="list">
      ${this._rows(e,t,!1)}
      ${this._more?o`<button class="pill more" ?disabled=${this._loading} @click=${()=>this._page(this._listKey,t.length)}>
            <span>${e(this._loading?"loading":"load_more")}</span>
          </button>`:p}
    </div>`:o`<p class="sub mx-fade-in">${e("empty_list")}</p>`:this._renderSkeleton()}_renderFound(e){let t=this._found;if(!t)return this._renderSkeleton();let i=u=>Ot.map(m=>[m,(t[m]??[]).filter(g=>!!g.in_library===u)]).filter(([,m])=>m.length),s=i(!0),n=i(!1);if(!s.length&&!n.length)return o`<p class="sub">${e(this._loading?"loading":"empty_list")}</p>`;let r=Us(n[0]?.[1][0]?.provider),d=(u,m,g)=>m.length?o`<h3 class="section">${u}</h3>
            ${m.map(([v,y])=>o`<h4>${e(`cat_${v}`)}</h4>${this._rows(e,y,g)}`)}`:p;return o`<div class="list">
      ${d(e("in_your_library"),s,!1)}
      ${d(r?e("in_catalog",{provider:r}):e("in_catalog_any"),n,!0)}
    </div>`}_renderDetail(e,t){let{item:i,tracks:s,albums:n}=t,r=i.media_type==="artist";return o`
      <button class="back" @click=${this._back}>${_("back")}${e("back")}</button>
      <div class="head">
        ${i.image?o`<img class="art ${r?"round":""}" src=${i.image} alt="" />`:o`<span class="art ${r?"round":""}">${_("music")}</span>`}
        <div class="text">
          <span class="name">${ft(i)}</span>
          <span class="by">${Di(i)}</span>
          ${s?o`<span class="by">${e("count_tracks",{n:s.length})}</span>`:p}
        </div>
      </div>
      <div class="head-actions">
        <button class="pill primary" ?disabled=${!this.player} @click=${()=>this._add(i,"play")}>${_("play")}<span>${e("play_all")}</span></button>
        <button class="pill" ?disabled=${!this.player} @click=${()=>this._add(i,"next")}>${_("playNext")}<span>${e("play_next")}</span></button>
        <button class="pill" ?disabled=${!this.player} @click=${()=>this._add(i,"end")}>${_("addEnd")}<span>${e("add_end")}</span></button>
        <button class="pill" aria-label=${e("more_actions")} title=${e("more_actions")} @click=${()=>this._menu(i)}>${_("more")}</button>
      </div>
      ${s?o`<div class="list">
            ${n.length?o`<h3>${e("cat_album")}</h3>${this._rows(e,n,!1)}`:p}
            ${n.length&&s.length?o`<h3>${e("cat_track")}</h3>`:p}
            ${this._rows(e,s,!1)}
            ${!s.length&&!n.length?o`<p class="sub">${e("empty_list")}</p>`:p}
          </div>`:this._renderSkeleton()}
    `}_renderRow(e,t,i,s=0,n=t.uri){let r=this.snapshot?.settings,d=r?.rating_mode==="stars",u=t.media_type==="track",m=this._wide,g=!m&&this._open===n,v=t.media_type==="artist",y=u?d?t.rating!==null&&t.rating!==void 0?o`<span class="mark">${_("star")}${(t.rating/20).toLocaleString(this.hass?.language)}</span>`:p:t.favorite?o`<span class="mark">${_("heart")}</span>`:p:p,w=this._swipe(e,t),L=u&&!!r&&!!(t.song_id||t.uri),M=this._ghosts.get(t.uri);return o`<cloudless-mixtape-swipe
      class="row mx-row-in ${g&&!M?"open":""}"
      style="--i:${s}"
      data-flip=${n}
      data-uri=${t.uri}
      ?disabled=${!this.player||!!M}
      .removed=${!!M&&!M.restoring}
      .removedText=${e("removed_mark")}
      .undoText=${e("undo")}
      .undoable=${!!M?.restore}
      .start=${w.start}
      .end=${w.end}
      @mx-swipe=${T=>this._swiped(t,T.detail.id,T.detail.row)}
      @mx-undo=${()=>void this._undoRemove(t)}
    >
      <div class="line">
        <button
          class="main"
          ?disabled=${!!M}
          aria-expanded=${u&&!m&&!M?g?"true":"false":p}
          @click=${()=>!M&&this._tap(t,n)}
          @contextmenu=${T=>{T.preventDefault(),this._menu(t)}}
        >
          ${t.image?o`<img class="art ${v?"round":""}" src=${t.image} alt="" loading="lazy" draggable="false" />`:o`<span class="art ${v?"round":""}">${_("music")}</span>`}
          <span class="text">
            <span class="name">${ft(t)}</span>
            <span class="by">${Di(t)}</span>
          </span>
          ${i&&t.in_library?o`<span class="mark lib" title=${e("in_library")} aria-label=${e("in_library")}>${_("check")}</span>`:p}
          ${y} ${u?o`<span class="time">${t.duration?te(t.duration):""}</span>`:p}
        </button>
        ${m&&!M?o`<span class="inline">
              <button class="icon-btn" ?disabled=${!this.player} aria-label=${e("play_next")} title=${e("play_next")} @click=${()=>this._add(t,"next")}>
                ${_("playNext")}
              </button>
              <button class="icon-btn" ?disabled=${!this.player} aria-label=${e("add_end")} title=${e("add_end")} @click=${()=>this._add(t,"end")}>
                ${_("addEnd")}
              </button>
              ${L?this._rateButton(e,t,!0):p}
              <button class="icon-btn" aria-label=${e("more_actions")} title=${e("more_actions")} @click=${()=>this._menu(t)}>
                ${_("more")}
              </button>
            </span>`:p}
      </div>
      ${u&&!m&&!M?o`<cloudless-mixtape-fold
            data-noswipe
            .open=${g}
            .content=${()=>o`<div class="actions">
              ${L?this._rateButton(e,t,!1):o`<span></span>`}
              <span class="buttons">
                <button class="icon-btn" ?disabled=${!this.player} aria-label=${e("play_now")} title=${e("play_now")} @click=${()=>this._add(t,"play")}>
                  ${_("play")}
                </button>
                <button class="icon-btn" ?disabled=${!this.player} aria-label=${e("play_next")} title=${e("play_next")} @click=${()=>this._add(t,"next")}>
                  ${_("playNext")}
                </button>
                <button class="icon-btn" ?disabled=${!this.player} aria-label=${e("add_end")} title=${e("add_end")} @click=${()=>this._add(t,"end")}>
                  ${_("addEnd")}
                </button>
                <button class="icon-btn" aria-label=${e("more_actions")} title=${e("more_actions")} @click=${()=>this._menu(t)}>
                  ${_("more")}
                </button>
              </span>
            </div>`}
          ></cloudless-mixtape-fold>`:p}
    </cloudless-mixtape-swipe>`}_rateButton(e,t,i){let s=this.snapshot?.settings.rating_mode==="stars",n=s?t.rating!==null&&t.rating!==void 0:t.favorite,r=_(s?n?"star":"starOutline":n?"heart":"heartOutline"),d=e("rate_song",{title:t.title}),u=()=>this._rateWindow(t);return i?o`<button class="icon-btn ${n?"rated":""}" aria-label=${d} title=${e("rate")} @click=${u}>${r}</button>`:o`<button class="rate-btn ${n?"rated":""}" aria-label=${d} @click=${u}>
      ${r}<span>${s&&n?(t.rating/20).toLocaleString(this.hass?.language):e("rate")}</span>
    </button>`}_rows(e,t,i){let s=new Map,n=t.map(r=>{let d=s.get(r.uri)??0;return s.set(r.uri,d+1),{item:r,key:d?`${r.uri}#${d}`:r.uri}});return Q(n,r=>r.key,(r,d)=>this._renderRow(e,r.item,i,d,r.key))}_renderSkeleton(e=8){return o`<div class="list" aria-busy="true">
      ${Array.from({length:e},()=>o`<div class="skeleton"><i></i><span><b></b><b></b></span></div>`)}
    </div>`}_swipe(e,t){let i=(t.media_type==="track"||t.media_type==="album")&&t.in_library,s=this._prefs.library_swipe_right,n=this._prefs.confirm_library_remove,r=`${this.hass?.language}|${s}|${i}|${n}`,d=this._swipeCache.get(r);if(!d){let u={id:"next",label:e("play_next"),icon:"playNext",tone:s==="next"?"accent":"muted"},m={id:"end",label:e("add_end"),icon:"addEnd",tone:s==="end"?"accent":"muted"},g={id:"play",label:e("play_now"),icon:"play",tone:"muted"},v={id:"more",label:e("more_actions"),icon:"more",tone:"muted"};d={start:s==="next"?[u,m,g]:[m,u,g],end:i?[{id:"remove",label:e("remove"),icon:"libRemove",tone:"danger",leaves:!n},v]:[v]},this._swipeCache.set(r,d)}return d}_swiped(e,t,i){t==="more"?this._menu(e):t==="remove"?this._askRemove(e,i):this._add(e,t,!1,i)}_renderConfirm(e){let t=this._confirm??this._lastConfirm;return t?o`<div class="confirm" role="alertdialog">
      <span>${e("replace_question")}</span>
      <span class="buttons">
        <button class="pill primary" @click=${()=>this._add(t,"play",!0)}>${e("replace")}</button>
        <button class="pill" @click=${()=>this._add(t,"next")}>${e("rather_next")}</button>
        <button class="pill quiet" @click=${()=>this._confirm=null}>${e("cancel")}</button>
      </span>
    </div>`:p}_renderRemoving(e){let t=this._removing?.item??this._lastRemoving;return t?o`<div class="confirm" role="alertdialog">
      <span>${e("remove_library_question",{title:ft(t)})}</span>
      <span class="buttons">
        <button class="pill danger" @click=${()=>this._confirmRemove()}>${_("libRemove")}<span>${e("remove")}</span></button>
        <button class="pill quiet" @click=${()=>this._removing=null}>${e("cancel")}</button>
      </span>
    </div>`:p}_choose(e){this._category=e,this._open=null,he(Nt,e)}_back(){this._scrollTo=this._scrolls.pop()??0,this._navDir=-1,this._stack=this._stack.slice(0,-1),this._open=null}_tap(e,t){e.media_type!=="track"?this._enter(e):this._wide?this._menu(e):this._open=this._open===t?null:t}async _add(e,t,i=!1,s){let n=$(this.hass),r=this.player;if(!r||!this.hass)return this._toast(n("need_player"));if(t==="play"&&this.playing&&!i){this._confirm=e;return}this._confirm=null;let d;try{d=await this.hass.callWS({type:"cloudless_mixtape/queue/add",player_id:r.player_id,uris:[e.uri],mode:t})}catch(g){return this._fail(g)}this._open=null,ut(s??this._rowOf(e.uri)),this.dispatchEvent(new CustomEvent("mx-queued",{detail:{mode:t},bubbles:!0,composed:!0}));let u=d?.item_ids??[],m=t!=="play"&&u.length?async()=>{try{for(let g of u)await this.hass.callWS({type:"cloudless_mixtape/queue/remove",player_id:r.player_id,item_id:g});this._toast(n("removed",{title:e.title}))}catch(g){this._fail(g)}}:void 0;this._toast(n(t==="play"?"playing_now":t==="next"?"moved_next":"added_end",{title:e.title}),m)}_askRemove(e,t){this._prefs.confirm_library_remove?this._removing={item:e,row:t}:this._remove(e,t)}_confirmRemove(){let e=this._removing;this._removing=null,e&&this._remove(e.item,e.row)}async _remove(e,t){if(!this.hass||this._ghosts.has(e.uri))return;let i=t?.isConnected?t:this._rowOf(e.uri);i&&!(t&&t===i&&!this._prefs.confirm_library_remove)&&await i.flyOut(-1),this._setGhost(e.uri,{restoring:!1});let s;try{s=await this.hass.callWS({type:"cloudless_mixtape/library/remove",uri:e.uri})}catch(n){return this._dropGhost(e.uri),this._fail(n)}this._setGhost(e.uri,{restoring:!1,restore:s?.restore_uri??void 0}),this._ghostTimers.set(e.uri,window.setTimeout(()=>void this._vanish(e.uri),Ni))}async _vanish(e){let t=this._ghosts.get(e);if(!t||t.restoring)return;let i=[...this.renderRoot.querySelectorAll("cloudless-mixtape-swipe")].filter(s=>s.dataset.uri===e);await Promise.all(i.map(s=>s.vanish())),this._drop(e),this._dropGhost(e)}async _undoRemove(e){let t=this._ghosts.get(e.uri);if(!(!t?.restore||t.restoring||!this.hass)){window.clearTimeout(this._ghostTimers.get(e.uri)),this._setGhost(e.uri,{...t,restoring:!0});try{let i=await this.hass.callWS({type:"cloudless_mixtape/library/add",uri:t.restore});this._dropGhost(e.uri),i?.uri&&i.uri!==e.uri&&this._patch(e.uri,{uri:i.uri,in_library:!0})}catch(i){this._setGhost(e.uri,{...t,restoring:!1}),this._ghostTimers.set(e.uri,window.setTimeout(()=>void this._vanish(e.uri),Ni)),this._fail(i)}}}_setGhost(e,t){let i=new Map(this._ghosts);i.set(e,t),this._ghosts=i}_dropGhost(e){if(window.clearTimeout(this._ghostTimers.get(e)),this._ghostTimers.delete(e),!this._ghosts.has(e))return;let t=new Map(this._ghosts);t.delete(e),this._ghosts=t}_drop(e){let t={items:-1,found:null,stack:[]},i=s=>s.filter(n=>n.uri!==e);if(this._items&&(t.items=this._items.findIndex(s=>s.uri===e),this._items=i(this._items)),this._found){let s=this._found,n=Ot.find(r=>s[r]?.some(d=>d.uri===e));n&&(t.found={type:n,index:s[n].findIndex(r=>r.uri===e)},this._found={...s,[n]:i(s[n])})}return this._stack=this._stack.map((s,n)=>{let r=s.tracks?.findIndex(u=>u.uri===e)??-1,d=s.albums.findIndex(u=>u.uri===e);return t.stack[n]={tracks:r,albums:d},r<0&&d<0?s:{...s,tracks:s.tracks?i(s.tracks):null,albums:i(s.albums)}}),t}_rowOf(e){return[...this.renderRoot.querySelectorAll("cloudless-mixtape-swipe")].find(t=>t.dataset.uri===e)??null}_menu(e){this.dispatchEvent(new CustomEvent("mx-sheet",{detail:{kind:"item",item:e},bubbles:!0,composed:!0}))}_rateWindow(e){let t={song_id:e.song_id??null,uri:e.uri,title:ft(e),artists:e.artists,image:e.image,rating:e.rating??null,favorite:e.favorite};this.dispatchEvent(new CustomEvent("mx-sheet",{detail:{kind:"rate",target:t},bubbles:!0,composed:!0}))}markInLibrary(e,t){this._patch(e,t?{in_library:!0,uri:t}:{in_library:!0})}patchSong(e,t){this._patch(e,t)}_patch(e,t){let i=s=>s.map(n=>n.uri===e?{...n,...t}:n);if(this._items&&(this._items=i(this._items)),this._found){let s=this._found;this._found=Object.fromEntries(Ot.map(n=>[n,i(s[n]??[])]))}this._stack=this._stack.map(s=>({...s,tracks:s.tracks?i(s.tracks):null,albums:i(s.albums)}))}_fail(e){this._toast($(this.hass)("failed",{detail:e?.message??String(e)}))}_toast(e,t){this.dispatchEvent(new CustomEvent("mx-toast",{detail:{text:e,undo:t},bubbles:!0,composed:!0}))}};h([x({attribute:!1})],D.prototype,"hass",2),h([x({attribute:!1})],D.prototype,"snapshot",2),h([x({attribute:!1})],D.prototype,"player",2),h([x({type:Boolean})],D.prototype,"playing",2),h([f()],D.prototype,"_category",2),h([f()],D.prototype,"_favorites",2),h([f()],D.prototype,"_query",2),h([f()],D.prototype,"_items",2),h([f()],D.prototype,"_more",2),h([f()],D.prototype,"_loading",2),h([f()],D.prototype,"_found",2),h([f()],D.prototype,"_stack",2),h([f()],D.prototype,"_open",2),h([f()],D.prototype,"_confirm",2),h([f()],D.prototype,"_removing",2),h([f()],D.prototype,"_ghosts",2),h([f()],D.prototype,"_wide",2),h([f()],D.prototype,"_prefs",2);function Us(l){if(!l||l==="library")return"";let a=l.split("--")[0];return Gs[a]??""}function ft(l){return l.version?`${l.title} (${l.version})`:l.title}function Di(l){return l.media_type==="track"?l.artists.join(", "):l.media_type==="album"?[l.artists.join(", "),l.year].filter(Boolean).join(" \xB7 "):l.media_type==="playlist"?l.owner:""}customElements.get("cloudless-mixtape-library")||customElements.define("cloudless-mixtape-library",D);var Bs=.3,Gi=.5,Ui=10,j=class extends E{constructor(){super(...arguments);this.player="";this.song="";this.position=0;this.reportedAt=Number.NaN;this.duration=0;this.playing=!1;this.online=!0;this.offset=0;this._offset=null;this._lyrics=null;this._loading=!1;this._now=Date.now();this._for="";this._line=-1;this._ticker=new Ee(()=>this._now=Date.now())}disconnectedCallback(){super.disconnectedCallback(),this._ticker.stop(),window.clearTimeout(this._offsetTimer)}static{this.styles=C`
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
  `}willUpdate(e){e.has("offset")&&this._offset!==null&&Math.abs(this.offset-this._offset)<.01&&(this._offset=null);let t=`${this.player}|${this.song}|${this.online}`;t!==this._for&&this.hass&&this.player&&this.song&&(this._for=t,this._load(t))}async _load(e){this._loading=!0,this._lyrics=null,this._line=-1;try{let t=await this.hass.callWS({type:"cloudless_mixtape/lyrics",player_id:this.player,online:this.online});e===this._for&&(this._lyrics=t)}catch{e===this._for&&(this._lyrics=null)}finally{e===this._for&&(this._loading=!1)}}render(){let e=$(this.hass),t=this._lyrics;if(this._loading)return o`<div class="note">…</div>`;if(!t||!t.synced&&!t.plain)return o`<div class="note">${e("lyrics_none")}</div>`;let i=t.source==="lrclib"?o`<div class="source">${e("lyrics_from_lrclib")}</div>`:p;if(!t.synced)return o`<div class="scroll"><div class="plain">${t.plain}</div>${i}</div>`;let s=this._current(t.synced);return o`<div class="scroll">
        <div class="lines">
          ${t.synced.map(([,n],r)=>o`<div class="line ${r===s?"now":r<s?"past":""} ${n?"":"gap"}" data-line=${r}>${n}</div>`)}
        </div>
        ${i}
      </div>
      ${this._renderShift()}`}_renderShift(){let e=$(this.hass),t=this._offset??this.offset,i=n=>n.toLocaleString(this.hass?.language,{maximumFractionDigits:1}),s=Math.abs(t)<.01?e("lyrics_offset_none"):t>0?e("lyrics_offset_later",{n:i(t)}):e("lyrics_offset_earlier",{n:i(-t)});return o`<div class="shift ${this._offset!==null?"moved":""}" @click=${n=>n.stopPropagation()}>
      <button aria-label=${e("lyrics_earlier")} title=${e("lyrics_earlier")} @click=${()=>this._shift(-Gi)}>${_("minus")}</button>
      <span aria-live="polite">${s}</span>
      <button aria-label=${e("lyrics_later")} title=${e("lyrics_later")} @click=${()=>this._shift(Gi)}>${_("plus")}</button>
    </div>`}_shift(e){let t=this._offset??this.offset,i=Math.max(-Ui,Math.min(Ui,Math.round((t+e)*2)/2));this._offset=i,window.clearTimeout(this._offsetTimer),this._offsetTimer=window.setTimeout(async()=>{try{await this.hass?.callWS({type:"cloudless_mixtape/lyrics/offset",player_id:this.player,seconds:i})}catch{this._offset===i&&(this._offset=null)}},600)}_current(e){let t=this._offset??this.offset,i=qt(this.position,this.reportedAt,this.playing,this.duration,this._now)+Bs-t,s=-1;for(let n=0;n<e.length&&e[n][0]<=i;n++)s=n;return s}updated(){let e=this._lyrics?.synced;if(this._ticker.run(this.isConnected&&this.playing&&!!e,250),!e)return;let t=this._current(e);if(t===this._line)return;this._line=t;let i=this.renderRoot.querySelector(`[data-line="${Math.max(t,0)}"]`);if(!i)return;let s=this.renderRoot.querySelector(".scroll");if(!s)return;let n=i.offsetTop-s.clientHeight*.4,r=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;s.scrollTo({top:Math.max(0,n),behavior:r?"auto":"smooth"})}};h([x({attribute:!1})],j.prototype,"hass",2),h([x()],j.prototype,"player",2),h([x()],j.prototype,"song",2),h([x({type:Number})],j.prototype,"position",2),h([x({type:Number})],j.prototype,"reportedAt",2),h([x({type:Number})],j.prototype,"duration",2),h([x({type:Boolean})],j.prototype,"playing",2),h([x({type:Boolean})],j.prototype,"online",2),h([x({type:Number})],j.prototype,"offset",2),h([f()],j.prototype,"_offset",2),h([f()],j.prototype,"_lyrics",2),h([f()],j.prototype,"_loading",2),h([f()],j.prototype,"_now",2);customElements.get("cloudless-mixtape-lyrics")||customElements.define("cloudless-mixtape-lyrics",j);var $e=class extends E{constructor(){super(...arguments);this._stats=null;this._failed=!1;this._hover=null;this._loading=!1}static{this.styles=[J,ie,C`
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
    `,C`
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
    `]}connectedCallback(){super.connectedCallback(),this._stats||this._load()}async _load(){if(!(!this.hass||this._loading)){this._loading=!0;try{this._stats=await this.hass.callWS({type:"cloudless_mixtape/statistics"}),this._failed=!1}catch{this._failed=!0}finally{this._loading=!1}}}updated(){!this._stats&&!this._failed&&this.hass&&this._load()}render(){let e=$(this.hass),t=this._stats;if(!t)return this._failed?o`<p class="sub">${e("not_ready")}</p>`:o`<div class="stats-skeleton" aria-busy="true">
        <div class="tiles-sk">${Array.from({length:5},()=>o`<b></b>`)}</div>
        <b class="wide"></b>
        <b class="wide"></b>
      </div>`;let i=n=>n.toLocaleString(this.hass?.language),s=Math.round(t.seconds/3600);return o`
      <div class="group">
        <div class="head">
          <h3>${e("stats")}</h3>
          <button class="pill quiet" @click=${()=>this._load()}><span>${e("refresh")}</span></button>
        </div>
        <div class="tiles">
          ${this._tile(i(t.songs),e("stats_songs"),0)} ${this._tile(i(t.rated),e("stats_rated"),1)}
          ${this._tile(i(t.favorites),e("stats_favorites"),2)} ${this._tile(i(t.plays),e("stats_plays"),3)}
          ${this._tile(i(s),e("stats_hours"),4)}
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
    `}_tile(e,t,i){return o`<div class="tile" style="--i:${i}"><b>${e}</b><span>${t}</span></div>`}_renderDays(e,t){let i=Math.max(1,...t),s=this._hover?.chart==="days"?this._hover.index:null,n=r=>{let d=t.length-1-r;return d===0?e("stats_today"):d===1?e("stats_yesterday"):e("stats_days_ago",{n:d})};return t.some(Boolean)?o`<div>
      <div
        class="bars ${s!==null?"hovering":""}"
        style="grid-template-columns: repeat(${t.length}, minmax(0, 1fr))"
        @pointerleave=${()=>this._hover=null}
      >
        ${t.map((r,d)=>o`<div
              class="bar ${r?"":"empty"} ${s===d?"on":""}"
              aria-label="${n(d)}: ${e("stats_day_plays",{n:r})}"
              @pointerenter=${()=>this._hover={chart:"days",index:d}}
            >
              <i style="height:${r/i*100}%;--i:${d}"></i>
            </div>`)}
        ${s!==null?o`<span class="tip" style="left:${(s+.5)/t.length*100}%">
              ${n(s)}: ${e("stats_day_plays",{n:t[s]})}
            </span>`:p}
      </div>
      <div class="axis"><span>${n(0)}</span><span>${e("stats_today")}</span></div>
    </div>`:o`<p class="sub">${e("stats_empty")}</p>`}_renderRatings(e,t){let i=Math.max(1,...t);return t.some(Boolean)?o`<div class="ratings">
      ${[5,4,3,2,1].map((s,n)=>o`<div class="rating-row">
            <span class="label">${s}${_("star")}</span>
            <span class="track"><i style="width:${t[s]/i*100}%;--i:${n}"></i></span>
            <span class="count">${t[s].toLocaleString(this.hass?.language)}</span>
          </div>`)}
    </div>`:o`<p class="sub">${e("stats_empty")}</p>`}_renderList(e,t,i,s){return t.length?o`<div class="group">
      <h3>${e}</h3>
      ${s?o`<p class="sub">${s}</p>`:p}
      <ol>
        ${t.map((n,r)=>o`<li class="mx-row-in" style="--i:${r}">
              <span class="pos">${r+1}</span>
              <span class="text"><span>${n.title}</span><span class="by">${n.artists.join(", ")}</span></span>
              <span class="value">${i(n)}</span>
            </li>`)}
      </ol>
    </div>`:p}_date(e){return e?new Date(e*1e3).toLocaleDateString(this.hass?.language,{day:"numeric",month:"short",year:"numeric"}):""}};h([x({attribute:!1})],$e.prototype,"hass",2),h([f()],$e.prototype,"_stats",2),h([f()],$e.prototype,"_failed",2),h([f()],$e.prototype,"_hover",2);customElements.get("cloudless-mixtape-stats")||customElements.define("cloudless-mixtape-stats",$e);var Bi=100,Dt=864e5,Wi="cloudless_mixtape_stats_view",Ws=["today","week","month","all"],Fs=["rating","library","preset","setting","playlist","link","profile","undo"],js=["card","voice","action","automation","sync","system","undo","legacy"],Ks={rating:"star",library:"libAdd",preset:"tune",setting:"settings",playlist:"playlistAdd",link:"link",profile:"account",undo:"undo"},Me=class extends E{constructor(){super(...arguments);this.snapshot=null;this._view=se(Wi)==="history"?"history":"numbers"}static{this.styles=[J,C`
      :host {
        display: block;
      }
      .switch-row {
        display: flex;
        justify-content: center;
        margin-bottom: 14px;
      }
    `]}render(){let e=$(this.hass);return o`<div class="switch-row">
        <div class="segmented">
          ${["numbers","history"].map(t=>o`<button class=${this._view===t?"on":""} @click=${()=>this._choose(t)}>
                ${e(t==="numbers"?"view_numbers":"view_history")}
              </button>`)}
        </div>
      </div>
      ${this._view==="history"?o`<cloudless-mixtape-history .hass=${this.hass} .snapshot=${this.snapshot}></cloudless-mixtape-history>`:o`<cloudless-mixtape-stats .hass=${this.hass}></cloudless-mixtape-stats>`}`}_choose(e){this._view=e,he(Wi,e)}};h([x({attribute:!1})],Me.prototype,"hass",2),h([x({attribute:!1})],Me.prototype,"snapshot",2),h([f()],Me.prototype,"_view",2);var X=class extends E{constructor(){super(...arguments);this.snapshot=null;this._range="week";this._kind="";this._origin="";this._everybody=!1;this._entries=null;this._more=!1;this._loading=!1;this._open=new Map;this._pending=null;this._busy=!1;this._key="";this._lastAnchor=null;this._shown=null}static{this.styles=[J,ie,C`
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
    `]}updated(){this._load()}_query(){let e={},t=this._since();return t!==null&&(e.since=t),this._kind&&(e.kind=this._kind),this._origin&&(e.origin=this._origin),this._everybody&&(e.all=!0),e}_since(){let e=new Date;return e.setHours(0,0,0,0),this._range==="today"?Math.floor(e.getTime()/1e3):this._range==="week"?Math.floor((e.getTime()-6*Dt)/1e3):this._range==="month"?Math.floor((e.getTime()-29*Dt)/1e3):null}_load(e=!1){if(!this.hass)return;let t=JSON.stringify(this._query());t===this._key&&!e||(this._key=t,this._entries=null,this._open=new Map,this._page(t,null))}async _page(e,t){this._loading=!0;try{let i=await this.hass.callWS({type:"cloudless_mixtape/changes",limit:Bi,...this._query(),...t?{before_id:t}:{}});if(e!==this._key)return;this._entries=t?[...this._entries??[],...i]:i,this._more=i.length>=Bi}catch(i){e===this._key&&(this._entries=this._entries??[]),this._fail(i)}finally{e===this._key&&(this._loading=!1)}}async _toggle(e){let t=new Map(this._open);if(t.has(e.id)){t.delete(e.id),this._open=t;return}t.set(e.id,null),this._open=t;try{let i=await this.hass.callWS({type:"cloudless_mixtape/changes/parts",change_id:e.id,...this._everybody?{all:!0}:{}});this._open=new Map(this._open).set(e.id,i)}catch(i){this._fail(i)}}render(){let e=$(this.hass),t=!!this.hass?.user?.is_admin,i=this._entries,s=this._range!=="all"||!!this._kind||!!this._origin;return o`
      <div class="filters">
        <div class="chips">
          ${Ws.map(n=>o`<button class="pill ${this._range===n?"on":""}" @click=${()=>this._range=n}>
                <span>${e(`range_${n}`)}</span>
              </button>`)}
        </div>
        <div class="selects">
          <select aria-label=${e("filter_kind")} @change=${n=>this._kind=n.target.value}>
            <option value="" ?selected=${!this._kind}>${e("all_kinds")}</option>
            ${Fs.map(n=>o`<option value=${n} ?selected=${this._kind===n}>${e(`kind_${n}`)}</option>`)}
          </select>
          <select aria-label=${e("filter_origin")} @change=${n=>this._origin=n.target.value}>
            <option value="" ?selected=${!this._origin}>${e("all_origins")}</option>
            ${js.map(n=>o`<option value=${n} ?selected=${this._origin===n}>${e(`origin_${n}`)}</option>`)}
          </select>
        </div>
        ${t?o`<div class="row">
              <span>${e("all_profiles")}</span>
              <button
                class="switch ${this._everybody?"on":""}"
                role="switch"
                aria-checked=${this._everybody?"true":"false"}
                aria-label=${e("all_profiles")}
                @click=${()=>this._everybody=!this._everybody}
              ></button>
            </div>`:p}
        ${s&&i?.length?o`<div class="chips">
              <button class="pill" ?disabled=${this._busy} @click=${()=>this._ask({title:e("undo_shown"),anchor:"shown",filter:this._query()})}>
                ${_("undo")}<span>${e("undo_shown")}</span>
              </button>
            </div>`:p}
        ${this._question(e,"shown")}
      </div>
      ${i?i.length?o`<div class="list">
              ${this._days(e,i)}
              ${this._more?o`<button class="pill more" ?disabled=${this._loading} @click=${()=>this._page(this._key,i[i.length-1].id)}>
                    <span>${e(this._loading?"loading":"load_more")}</span>
                  </button>`:p}
            </div>`:o`<p class="sub mx-fade-in">${e("history_empty")}</p>`:o`<p class="sub">${e("loading")}</p>`}
    `}_question(e,t){let i=this._pending?.anchor===t;return i&&(this._lastAnchor=t),o`<cloudless-mixtape-fold
      data-anchor=${String(t)}
      .open=${i}
      .content=${()=>this._lastAnchor===t?this._renderPending(e):p}
    ></cloudless-mixtape-fold>`}_days(e,t){let i=new Map;for(let s of t){let n=this._dayLabel(e,s.at);i.set(n,[...i.get(n)??[],s])}return[...i].map(([s,n])=>o`<h4>${s}</h4>
          ${Q(n,r=>r.id,r=>this._renderEntry(e,r))}`)}_dayLabel(e,t){let i=new Date(t*1e3);i.setHours(0,0,0,0);let s=new Date;s.setHours(0,0,0,0);let n=Math.round((s.getTime()-i.getTime())/Dt);return n===0?e("today"):n===1?e("yesterday"):i.toLocaleDateString(this.hass?.language,{weekday:"short",day:"numeric",month:"long"})}_renderEntry(e,t){let i=this._open.get(t.id),s=!!t.undone_by,n=!s&&t.kind!=="link"&&!(t.kind==="profile"&&(t.old===null||t.new===null)),r=new Date(t.at*1e3).toLocaleTimeString(this.hass?.language,{hour:"2-digit",minute:"2-digit"}),d=t.user_name||e(`origin_${t.origin}`),u=this._everybody&&t.profile_name?` \xB7 ${t.profile_name}`:"";return o`<div class="entry mx-row-in ${s?"undone":""}">
        ${_(Ks[t.kind]??"music")}
        <span class="text">
          <span class="what">${this._what(e,t)}</span>
          <span class="how">${this._how(e,t)}</span>
          <span class="by">${r} · ${d}${t.user_name&&t.origin!=="card"?` (${e(`origin_${t.origin}`)})`:""}${u}${s?` \xB7 ${e("undone_mark")}`:""}</span>
        </span>
        <span class="actions">
          ${t.parts?o`<button
                class="icon-btn fold ${i===void 0?"":"open"}"
                aria-expanded=${i===void 0?"false":"true"}
                aria-label=${e("show_parts",{n:t.parts})}
                title=${e("show_parts",{n:t.parts})}
                @click=${()=>this._toggle(t)}
              >
                ${_("chevron")}
              </button>`:p}
          ${n?o`<button class="icon-btn" aria-label=${e("undo_change")} title=${e("undo_change")} @click=${()=>this._ask({title:this._what(e,t),anchor:t.id,ids:[t.id]})}>
                ${_("undo")}
              </button>`:p}
        </span>
      </div>
      ${this._question(e,t.id)}
      ${i!==void 0?o`<div class="parts">
            ${i===null?o`<p class="sub">${e("loading")}</p>`:i.map(m=>o`<div class="entry ${m.undone_by?"undone":""}">
                    <span class="text"><span class="what">${this._what(e,m)}</span><span class="how">${this._how(e,m)}</span></span>
                  </div>`)}
          </div>`:p}`}_what(e,t){return t.kind==="undo"?e("undo_entry",{n:t.label||"0"}):t.kind==="setting"?e("kind_setting"):t.kind==="library"&&t.subject.startsWith("profile:")?t.new?.copied_from!==void 0?e("library_copied",{name:t.label}):e("kind_library"):t.label||e(`kind_${t.kind}`)}_how(e,t){let i=t.old??{},s=t.new??{};switch(t.kind){case"rating":return`${this._rating(e,t.old)} \u2192 ${this._rating(e,t.new)}`;case"library":{let n=s.songs??i.songs,r=s.in_library===!0;return n?e(r?"songs_in":"songs_out",{n}):e(r?"library_in":"library_out")}case"preset":return e(t.old===null?"preset_created":t.new===null?"preset_deleted":"preset_changed");case"setting":return Object.keys(s).map(n=>`${this._setting(e,n,i[n])} \u2192 ${this._setting(e,n,s[n])}`).join(", ");case"playlist":return e("playlist_added",{n:(s.uris??[]).length});case"link":return e("linked_with",{title:i.label??""});case"profile":return t.subject.startsWith("user:")?e("user_assigned"):t.old===null?e("profile_created"):t.new===null?e("profile_deleted"):`${i.name??""} \u2192 ${s.name??""}`;case"undo":return"";default:return""}}_rating(e,t){if(!t)return e("unrated");let i=[];return t.rating!==null&&t.rating!==void 0&&i.push(`\u2605 ${(t.rating/20).toLocaleString(this.hass?.language)}`),t.favorite&&i.push("\u2665"),i.join(" ")||e("unrated")}_setting(e,t,i){return t==="rating_mode"?e(i==="stars"?"mode_stars":"mode_heart"):t==="favorite_threshold"?e(i===100?"threshold_100":"threshold_80"):t==="half_stars"?`${e("half_stars")}: ${e(i?"on":"off")}`:String(i)}_renderPending(e){let t=this._pending??this._shown;if(!t)return p;let i=t.preview;if(!i)return o`<div class="confirm"><span>${e("loading")}</span></div>`;let s=i.conflicts.length,n=i.impossible.length;return o`<div class="confirm" role="alertdialog">
      <strong>${t.title}</strong>
      <span>${i.steps?e("undo_will",{n:i.steps}):e("undo_nothing")}</span>
      ${s?o`<span class="sub">${e("undo_conflicts",{n:s})}</span>`:p}
      ${n?o`<span class="sub">${e("undo_impossible",{n})}</span>`:p}
      ${i.outside?o`<span class="sub">${e("undo_outside")}</span>`:p}
      <div class="chips">
        ${i.steps?o`<button class="pill primary" ?disabled=${this._busy} @click=${()=>this._undo(!1)}>
              ${_("undo")}<span>${e(s?"undo_without_changed":"undo_change")}</span>
            </button>`:p}
        ${s?o`<button class="pill danger" ?disabled=${this._busy} @click=${()=>this._undo(!0)}><span>${e("undo_anyway")}</span></button>`:p}
        <button class="pill quiet" @click=${()=>this._pending=null}>${e("cancel")}</button>
      </div>
    </div>`}async _ask(e){if(this._pending?.anchor===e.anchor){this._pending=null;return}this._pending={...e,preview:null},this._shown=this._pending,this.updateComplete.then(()=>this.renderRoot.querySelector(`[data-anchor="${e.anchor}"]`)?.scrollIntoView({block:"nearest",behavior:"smooth"}));try{let t=await this.hass.callWS(this._undoMessage(e,!1,!0));this._pending?.anchor===e.anchor&&(this._pending={...e,preview:t},this._shown=this._pending,await this.updateComplete,this.renderRoot.querySelector(`[data-anchor="${e.anchor}"]`)?.scrollIntoView({block:"nearest",behavior:"smooth"}))}catch(t){this._pending=null,this._fail(t)}}_undoMessage(e,t,i){return{type:"cloudless_mixtape/changes/undo",...e.ids?{ids:e.ids}:e.filter??{},...this._everybody&&e.ids?{all:!0}:{},force:t,preview:i}}async _undo(e){let t=this._pending;if(!t||!this.hass)return;let i=$(this.hass);this._busy=!0;try{let s=await this.hass.callWS(this._undoMessage(t,e,!1));this._pending=null,this._toast(s.failed.length?i("undone_failed",{n:s.steps,failed:s.failed.length}):i("undone_done",{n:s.steps})),this._load(!0)}catch(s){this._fail(s)}finally{this._busy=!1}}_fail(e){this._toast($(this.hass)("failed",{detail:e?.message??String(e)}))}_toast(e){this.dispatchEvent(new CustomEvent("mx-toast",{detail:{text:e},bubbles:!0,composed:!0}))}};h([x({attribute:!1})],X.prototype,"hass",2),h([x({attribute:!1})],X.prototype,"snapshot",2),h([f()],X.prototype,"_range",2),h([f()],X.prototype,"_kind",2),h([f()],X.prototype,"_origin",2),h([f()],X.prototype,"_everybody",2),h([f()],X.prototype,"_entries",2),h([f()],X.prototype,"_more",2),h([f()],X.prototype,"_loading",2),h([f()],X.prototype,"_open",2),h([f()],X.prototype,"_pending",2),h([f()],X.prototype,"_busy",2);customElements.get("cloudless-mixtape-history")||customElements.define("cloudless-mixtape-history",X);customElements.get("cloudless-mixtape-insights")||customElements.define("cloudless-mixtape-insights",Me);async function vt(l,a){if(a.rotation||a.state!=="playing"&&a.state!=="paused")return 0;try{let e=await l.callWS({type:"cloudless_mixtape/queue",player_id:a.player_id});return e.total>10?e.total:0}catch{return 0}}var Qs=350,Ys=700,Xs={rating_strength:1,date:"added",peak_days:0,steepness:1,curvature:-1,unrated_stars:3,weight_favorite:3,weight_other:1,weight_new:2,added_since:null,added_last_months:null,released_from:null,released_to:null,min_rating:null,include_unrated:!0,genres:[],repeat_hours:0,repeat_tracks:0,artist_gap:0,only_unrated:!1,playlist:null,skip_learning:!1},Fi=[0,30,182,365,730,1826,3652],Js=[null,1,3,6,12,24,60],ji=[0,2,6,12,24,48,168],K=class extends E{constructor(){super(...arguments);this.snapshot=null;this._draft=null;this._presetId=null;this._preview=null;this._genres=null;this._naming=!1;this._deleting=!1;this._busy=!1;this._playlists=null;this._curveAt=null;this._waiting=null;this._adopted="";this._previewFor="";this._heights=new Map;this._lastWaiting=null}static{this.styles=[J,ie,C`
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
    `]}disconnectedCallback(){super.disconnectedCallback(),window.clearTimeout(this._previewTimer),this._applyTimer!==void 0&&(window.clearTimeout(this._applyTimer),this._applyTimer=void 0,this._apply())}_measureParts(){this.renderRoot?.querySelectorAll("[data-glide]").forEach(e=>this._heights.set(e.dataset.glide,e.offsetHeight))}updated(e){Hi(this.renderRoot,this),this.renderRoot.querySelectorAll("[data-glide]").forEach(t=>{let i=this._heights.get(t.dataset.glide);i!==void 0&&e.size&&Pi(t,i)})}willUpdate(){this._measureParts();let e=this.player?.rotation;if(e){let t=JSON.stringify([e.settings,e.preset_id]);t!==this._adopted&&this._applyTimer===void 0&&(this._adopted=t,this._draft={...e.settings},this._presetId=e.preset_id)}else if(!this._draft&&this.snapshot){let t=this.snapshot.presets[0];this._draft={...Xs,...t?.settings??{}},this._presetId=t?.id??null}this._draft&&this._schedulePreview()}render(){let e=$(this.hass),t=this._draft;if(!this.snapshot||!t)return o`<p class="sub">${e("not_ready")}</p>`;let i=!!this.player?.rotation,s=this.snapshot.presets.find(r=>r.id===this._presetId),n=this.snapshot.settings.rating_mode==="stars";return o`
      <div class="group">
        <div class="state">
          <div class="what">
            <span class="sub">${e(i?"rotation_on":"rotation_off")}</span>
            <span class="name">${s?.name??e("rotation_custom")}</span>
          </div>
          <button class="pill ${i?"":"primary"}" ?disabled=${this._busy||!this.player} @click=${this._toggle}>
            ${_(i?"close":"shuffle")}<span>${e(i?"rotation_stop":"rotation_start")}</span>
          </button>
        </div>
        <cloudless-mixtape-fold .open=${!!this._waiting} .content=${()=>this._renderWaiting(e)}></cloudless-mixtape-fold>
        <div class="chips">
          ${this.snapshot.presets.map(r=>o`<button class="pill ${r.id===this._presetId?"on":""}" @click=${()=>this._choose(r)}>
                <span>${r.name}</span>
              </button>`)}
          <button
            class="pill ${t.only_unrated?"on":"quiet"}"
            title=${e("rating_round_hint")}
            ?disabled=${!this.player}
            @click=${this._ratingRound}
          >
            ${_("star")}<span>${e("rating_round")}</span>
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
        ${n?this._slider(e,"rating_strength",0,3,.25,"rating_strength_low","rating_strength_high"):o`${this._slider(e,"weight_favorite",0,10,.5)} ${this._slider(e,"weight_other",0,10,.5)}
            ${this._slider(e,"weight_new",0,10,.5)}`}
        ${this._slider(e,"steepness",-2,3,.25,"steepness_low","steepness_high")} ${this._renderCurve(e)}
        <div class="row">
          <span>${e("date")}</span>
          <div class="segmented">
            ${["added","released"].map(r=>o`<button class=${t.date===r?"on":""} @click=${()=>this._set({date:r})}>
                  ${e(`date_${r}`)}
                </button>`)}
          </div>
        </div>
        <details>
          <summary><span>${e("details")}</span>${_("chevron")}</summary>
          <div class="body">
            <div class="row">
              <span>${e("peak")}</span>
              ${this._select(Fi.map(r=>[String(r),r?en(e,r):e("peak_now")]),String(Ki(Fi,t.peak_days)),r=>this._set({peak_days:Number(r)}))}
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
          ${this._select(Js.map(r=>[String(r??""),r?Zi(e,r):e("all")]),String(t.added_last_months??""),r=>this._set({added_last_months:r?Number(r):null}))}
        </div>
        ${n?o`<div class="row">
                <span>${e("min_rating")}</span>
                ${this._select([["",e("any")],...[1,2,3,4,5].map(r=>[String(r*20),"\u2605".repeat(r)])],String(t.min_rating??""),r=>this._set({min_rating:r?Number(r):null}))}
              </div>
              ${this._switch(e,"include_unrated")}`:p}
        ${this._switch(e,"only_unrated")}
        <div class="row">
          <span>${e("date_released")}</span>
          <div class="years">
            ${this._year(e,"released_from")}<span class="sub">–</span>${this._year(e,"released_to")}
          </div>
        </div>
        <details @toggle=${this._loadGenres}>
          <summary>
            <span>${e("genres")}${t.genres.length?o` <span class="sub">(${t.genres.length})</span>`:p}</span>
            ${_("chevron")}
          </summary>
          <div class="body">
            <div class="chips">
              ${(this._genres??t.genres).map(r=>o`<button class="pill ${t.genres.includes(r)?"on":""}" @click=${()=>this._genre(r)}>
                    <span>${r}</span>
                  </button>`)}
            </div>
          </div>
        </details>
      </div>

      <div class="group">
        <h3>${e("options")}</h3>
        <div class="row">
          <span>${e("repeat_hours")}</span>
          ${this._select(ji.map(r=>[String(r),r?tn(e,r):e("off")]),String(Ki(ji,t.repeat_hours)),r=>this._set({repeat_hours:Number(r)}))}
        </div>
        <div class="row">
          <span>${e("artist_gap")}</span>
          <input
            type="number"
            min="0"
            max="50"
            .value=${String(t.artist_gap)}
            @change=${r=>this._set({artist_gap:Number(r.target.value)||0})}
          />
        </div>
        ${this._switch(e,"skip_learning")}
        <p class="sub">${e("skip_learning_hint")}</p>
      </div>

      <div class="group" data-glide="save">
        ${ee(this._naming?"naming":this._deleting?"deleting":"actions",o`<div class="mx-fade-in">${this._renderSave(e,s)}</div>`)}
      </div>
    `}_slider(e,t,i,s,n,r,d){let u=Number(this._draft[t]);return o`<div class="field">
      <div class="head"><label for=${t}>${e(t)}</label><span class="sub">${u.toLocaleString(this.hass?.language)}</span></div>
      <cloudless-mixtape-steady class="steady">
        <input
          id=${t}
          type="range"
          min=${i}
          max=${s}
          step=${n}
          .value=${String(u)}
          @input=${m=>this._set({[t]:Number(m.target.value)})}
        />
      </cloudless-mixtape-steady>
      ${r&&d?o`<div class="ends"><span>${e(r)}</span><span>${e(d)}</span></div>`:p}
    </div>`}_select(e,t,i){return o`<select @change=${s=>i(s.target.value)}>
      ${e.map(([s,n])=>o`<option value=${s} ?selected=${s===t}>${n}</option>`)}
    </select>`}_switch(e,t){let i=this._draft[t];return o`<div class="row">
      <span>${e(t)}</span>
      <button
        class="switch ${i?"on":""}"
        role="switch"
        aria-checked=${i?"true":"false"}
        aria-label=${e(t)}
        @click=${()=>this._set({[t]:!i})}
      ></button>
    </div>`}_year(e,t){let i=this._draft[t];return o`<input
      type="number"
      min="1900"
      max="2100"
      placeholder=${e("year_hint")}
      aria-label=${e(t)}
      .value=${i?i.slice(0,4):""}
      @change=${s=>{let n=s.target.value.trim(),r=/^\d{4}$/.test(n);this._set({[t]:r?t==="released_from"?`${n}-01-01`:`${n}-12-31`:null})}}
    />`}_renderSource(e){let t=this._draft.playlist,i=this._playlists??(t?[t]:[]),s=n=>`${n.provider}|${n.item_id}`;return o`<select
      aria-label=${e("source")}
      @focus=${this._loadPlaylists}
      @pointerdown=${this._loadPlaylists}
      @change=${n=>{let r=n.target.value;this._set({playlist:i.find(d=>s(d)===r)??null})}}
    >
      <option value="" ?selected=${!t}>${e("source_library")}</option>
      ${i.map(n=>o`<option value=${s(n)} ?selected=${!!t&&s(t)===s(n)}>${n.name}</option>`)}
    </select>`}async _loadPlaylists(){if(!(this._playlists||!this.hass)){this._playlists=this._draft?.playlist?[this._draft.playlist]:[];try{let e=await this.hass.callWS({type:"cloudless_mixtape/library/list",media_type:"playlist",limit:200});this._playlists=e.items.map(t=>({item_id:t.item_id,provider:t.provider,name:t.title}))}catch{}}}_renderCurve(e){let t=this._draft,i=300,s=76,n=4,r=3,d=20*365.25,u=H=>n+(Math.log(H)-Math.log(r))/(Math.log(d)-Math.log(r))*(i-2*n),m=64,g=[];for(let H=0;H<=m;H++){let q=Math.exp(Math.log(r)+H/m*(Math.log(d)-Math.log(r)));g.push([q,u(q),Ei(q*86400,t)])}let v=Math.max(...g.map(([,,H])=>H))||1,y=H=>s-n-H/v*(s-2*n),w=g.map(([,H,q],R)=>`${R?"L":"M"}${H.toFixed(1)},${y(q).toFixed(1)}`).join(""),L=`${w}L${(i-n).toFixed(1)},${s-n}L${n},${s-n}Z`,M=[[7,e("age_now")],[365.25,we(365.25,this.hass?.language??"en")],[5*365.25,we(5*365.25,this.hass?.language??"en")],[d,we(d,this.hass?.language??"en")]],T=this._curveAt===null?null:g[this._curveAt],P=H=>{let q=H.currentTarget.getBoundingClientRect(),R=Math.min(1,Math.max(0,(H.clientX-q.left)/q.width));this._curveAt=Math.round(R*m)};return o`<div class="curve">
      <div class="head"><span class="sub">${e("curve")}</span>
        <span class="sub">${T?e("curve_hover",{age:we(T[0],this.hass?.language??"en"),n:(T[2]/v).toLocaleString(this.hass?.language,{maximumFractionDigits:2})}):""}</span>
      </div>
      <svg
        viewBox="0 0 ${i} ${s}"
        preserveAspectRatio="none"
        role="img"
        aria-label=${e("curve")}
        @pointermove=${P}
        @pointerdown=${P}
        @pointerleave=${()=>this._curveAt=null}
      >
        <path class="area" d=${L}></path>
        <path class="line" d=${w} vector-effect="non-scaling-stroke"></path>
        ${T?o`<line class="cross" x1=${T[1]} x2=${T[1]} y1=${n} y2=${s-n} vector-effect="non-scaling-stroke"></line>`:p}
      </svg>
      <div class="ticks">
        ${M.map(([H,q])=>o`<span style="left:${u(H)/i*100}%">${q}</span>`)}
      </div>
    </div>`}_renderPreview(e){let t=this._preview;if(!t)return o`<p class="sub">…</p>`;if(!t.songs)return o`<p class="sub">${e("preview_empty")}</p>`;let i=s=>Math.round(s).toLocaleString(this.hass?.language);return o`<div class="preview">
      ${t.groups.map(s=>o`<div class="line">
            <span>${e(`group_${s.group}`)} <span class="sub">· ${e("group_count",{n:i(s.songs)})}</span></span>
            <b>${dt(e,s.interval_days)??""}</b>
          </div>`)}
      <span class="sub">${e("preview_songs",{n:i(t.songs),p:i(t.plays_per_day)})}</span>
    </div>`}_renderSave(e,t){if(this._naming)return o`<form class="name-row" @submit=${this._saveNew}>
        <input type="text" name="name" maxlength="80" required placeholder=${e("preset_name")} aria-label=${e("preset_name")} />
        <button class="pill primary" ?disabled=${this._busy}>${e("save")}</button>
        <button class="pill quiet" type="button" @click=${()=>this._naming=!1}>${e("cancel")}</button>
      </form>`;if(this._deleting&&t)return o`<div class="row">
        <span>${e("delete_confirm",{name:t.name})}</span>
        <div class="actions">
          <button class="pill danger" ?disabled=${this._busy} @click=${()=>this._delete(t)}>${e("delete")}</button>
          <button class="pill quiet" @click=${()=>this._deleting=!1}>${e("cancel")}</button>
        </div>
      </div>`;let i=!!t&&JSON.stringify(t.settings)!==JSON.stringify(this._draft);return o`<div class="actions">
      <button class="pill" @click=${this._startNaming}>${e("save_preset")}</button>
      ${i?o`<button class="pill" ?disabled=${this._busy} @click=${()=>this._update(t)}>
            <span>${e("update_preset",{name:t.name})}</span>
          </button>`:p}
      ${t?o`<button class="pill quiet danger" @click=${()=>this._deleting=!0}>${_("trash")}<span>${e("delete_preset")}</span></button>`:p}
    </div>`}get _playerId(){return this.player?.player_id}_set(e){this._draft={...this._draft,...e},this.player?.rotation&&(window.clearTimeout(this._applyTimer),this._applyTimer=window.setTimeout(()=>{this._applyTimer=void 0,this._apply()},Ys))}async _apply(){!this._playerId||!this._draft||!this.hass||await this._call({type:"cloudless_mixtape/rotation/start",player_id:this._playerId,...this._start(this._draft)})}async _ratingRound(){if(!this._playerId||!this._draft)return;let e={...this._draft,only_unrated:!this._draft.only_unrated};this._draft=e,window.clearTimeout(this._applyTimer),this._applyTimer=void 0;let t={type:"cloudless_mixtape/rotation/start",player_id:this._playerId,...this._start(e)};this.player?.rotation?await this._call(t):e.only_unrated&&await this._startFresh(t)}_genre(e){let t=this._draft.genres;this._set({genres:t.includes(e)?t.filter(i=>i!==e):[...t,e]})}async _choose(e){window.clearTimeout(this._applyTimer),this._applyTimer=void 0,this._draft={...e.settings},this._presetId=e.id,this._deleting=this._naming=!1,this.player?.rotation&&this._playerId&&await this._call({type:"cloudless_mixtape/rotation/start",player_id:this._playerId,preset:e.id})}async _toggle(){if(this._playerId){if(this.player?.rotation){window.clearTimeout(this._applyTimer),this._applyTimer=void 0,await this._call({type:"cloudless_mixtape/rotation/stop",player_id:this._playerId});return}await this._startFresh({type:"cloudless_mixtape/rotation/start",player_id:this._playerId,...this._start(this._draft)})}}async _startFresh(e){if(!this.hass||!this.player)return;this._busy=!0;let t=await vt(this.hass,this.player);this._busy=!1,t?this._waiting={count:t,message:e}:await this._call(e)}async _answerWaiting(e){let t=this._waiting;this._waiting=null,t&&await this._call({...t.message,upcoming:e})}_renderWaiting(e){this._waiting&&(this._lastWaiting=this._waiting);let t=this._waiting??this._lastWaiting;return t?o`<div class="confirm" role="alertdialog">
      <span>${e("waiting_question",{n:t.count})}</span>
      <div class="chips">
        <button class="pill primary" ?disabled=${this._busy} @click=${()=>this._answerWaiting("replace")}>${e("replace")}</button>
        <button class="pill" ?disabled=${this._busy} @click=${()=>this._answerWaiting("keep")}>${e("start_after")}</button>
        <button class="pill quiet" @click=${()=>this._waiting=null}>${e("cancel")}</button>
      </div>
    </div>`:p}_start(e){let t=this.snapshot?.presets.find(i=>i.id===this._presetId);return t?JSON.stringify(t.settings)===JSON.stringify(e)?{preset:t.id}:{preset:t.id,settings:e}:{settings:e}}async _startNaming(){this._naming=!0,await this.updateComplete,this.renderRoot.querySelector('input[name="name"]')?.focus()}async _saveNew(e){e.preventDefault();let t=String(new FormData(e.target).get("name")??"").trim();if(!t)return;let i=await this._call({type:"cloudless_mixtape/presets/save",name:t,settings:this._draft});i&&i!==!0&&(this._naming=!1,this._presetId=i.preset_id,this._toast($(this.hass)("saved")))}async _update(e){await this._call({type:"cloudless_mixtape/presets/save",name:e.name,settings:this._draft,preset_id:e.id})&&this._toast($(this.hass)("saved"))}async _delete(e){await this._call({type:"cloudless_mixtape/presets/delete",preset_id:e.id}),this._deleting=!1,this._presetId=null}async _loadGenres(e){if(!(!e.target.open||this._genres||!this.hass))try{this._genres=await this.hass.callWS({type:"cloudless_mixtape/genres"})}catch{this._genres=[]}}async _call(e){if(this.hass){this._busy=!0;try{return await this.hass.callWS(e)??!0}catch(t){this._toast($(this.hass)("failed",{detail:t?.message??String(t)}));return}finally{this._busy=!1}}}_toast(e){this.dispatchEvent(new CustomEvent("mx-toast",{detail:{text:e},bubbles:!0,composed:!0}))}_schedulePreview(){let e=JSON.stringify(this._draft);e!==this._previewFor&&(this._previewFor=e,window.clearTimeout(this._previewTimer),this._previewTimer=window.setTimeout(async()=>{if(this.hass)try{let t=await this.hass.callWS({type:"cloudless_mixtape/rotation/preview",settings:JSON.parse(e)});e===this._previewFor&&(this._preview=t)}catch{}},Qs))}};h([x({attribute:!1})],K.prototype,"hass",2),h([x({attribute:!1})],K.prototype,"snapshot",2),h([x({attribute:!1})],K.prototype,"player",2),h([f()],K.prototype,"_draft",2),h([f()],K.prototype,"_presetId",2),h([f()],K.prototype,"_preview",2),h([f()],K.prototype,"_genres",2),h([f()],K.prototype,"_naming",2),h([f()],K.prototype,"_deleting",2),h([f()],K.prototype,"_busy",2),h([f()],K.prototype,"_playlists",2),h([f()],K.prototype,"_curveAt",2),h([f()],K.prototype,"_waiting",2);function Ki(l,a){return l.reduce((e,t)=>Math.abs(t-a)<Math.abs(e-a)?t:e)}function Zi(l,a){return a%12===0?a===12?l("year"):l("years",{n:a/12}):a===1?l("month"):l("months",{n:a})}function en(l,a){return Zi(l,Math.max(1,Math.round(a/30.44)))}function tn(l,a){return a===168?l("week"):a>=48?l("days",{n:a/24}):l("hours",{n:a})}customElements.get("cloudless-mixtape-mix")||customElements.define("cloudless-mixtape-mix",K);function sn(l,a,e){let t=a*20,i=t-10;return l===t?e?i:null:e&&l===i?null:t}var pe=class extends E{constructor(){super(...arguments);this.mode="heart";this.rating=null;this.favorite=!1;this.halfStars=!1;this.readonly=!1;this.label=""}static{this.styles=C`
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
  `}render(){if(this.mode!=="stars")return o`<button
        class=${this.favorite?"on":"off"}
        aria-label=${this.label}
        aria-pressed=${this.favorite?"true":"false"}
        @click=${this._heart}
      >
        ${_(this.favorite?"heart":"heartOutline")}
      </button>`;if(this.readonly&&this.rating===null)return p;let e=this.rating??-1;return[1,2,3,4,5].map(t=>{let i=e>=t*20,s=!i&&e>=t*20-10;return o`<button class=${i||s?"on":"off"} aria-label="${this.label} ${t}" @click=${r=>this._star(r,t)}>
        ${_(i?"star":s?"starHalf":"starOutline")}
      </button>`})}_heart(e){e.stopPropagation(),this.favorite||this._spring([e.currentTarget],1.4),this._fire({favorite:!this.favorite})}_star(e,t){e.stopPropagation();let i=sn(this.rating,t,this.halfStars);i!==null&&this._spring([...this.renderRoot.querySelectorAll("button")].slice(0,t),1.3),this._fire({rating:i})}_spring(e,t){O(this)&&e.forEach((i,s)=>i.querySelector("svg")?.animate([{transform:"scale(1)"},{transform:`scale(${t})`},{transform:"scale(1)"}],{duration:340,delay:s*35,easing:"cubic-bezier(0.3, 1.5, 0.5, 1)"}))}_fire(e){this.dispatchEvent(new CustomEvent("rate",{detail:e,bubbles:!0,composed:!0}))}};h([x()],pe.prototype,"mode",2),h([x({type:Number})],pe.prototype,"rating",2),h([x({type:Boolean})],pe.prototype,"favorite",2),h([x({type:Boolean,attribute:"half-stars"})],pe.prototype,"halfStars",2),h([x({type:Boolean})],pe.prototype,"readonly",2),h([x()],pe.prototype,"label",2);customElements.get("cloudless-mixtape-rating")||customElements.define("cloudless-mixtape-rating",pe);var nn=350,B=class extends E{constructor(){super(...arguments);this.snapshot=null;this._draft=null;this._changes=null;this._busy=!1;this._unlinked=null;this._linking=null;this._query="";this._found=null;this._prefs=Y();this._profiles=null;this._users=null;this._name=null;this._copySource=null;this._deleting=null;this._profilesFor=null;this._loadingUnlinked=!1}static{this.styles=[J,ie,C`
      :host {
        display: block;
        color: var(--mx-text);
      }
      p {
        margin: 0;
      }
      .songs {
        display: grid;
        gap: 2px;
        margin: 0 -8px;
      }
      .song {
        border-radius: 12px;
        padding: 6px 8px;
      }
      .song.open {
        background: rgba(255, 255, 255, 0.08);
      }
      .song-head {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .song-text {
        flex: 1;
        min-width: 0;
        display: grid;
      }
      .song-text span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .song-text .by {
        font-size: 12.5px;
        color: var(--mx-sub);
      }
      .mark {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        font-size: 12.5px;
        color: var(--mx-sub);
      }
      .mark .ic {
        width: 14px;
        height: 14px;
        color: var(--mx-accent);
      }
      .finder {
        display: grid;
        gap: 6px;
        padding-top: 8px;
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
      .badge {
        font-size: 12px;
        color: var(--mx-sub);
      }
      .entry {
        display: flex;
        align-items: center;
        gap: 10px;
        min-height: 40px;
      }
      .entry .song-text {
        flex: 1;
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
    `]}render(){let e=$(this.hass),t=this.snapshot?.settings;if(!t)return o`<p class="sub">${e("not_ready")}</p>`;let i=!!this.hass?.user?.is_admin,s=this._draft??t,n=JSON.stringify(s)!==JSON.stringify(t),r=this.snapshot?.profile;return o`
      ${this._renderPrefs(e)} ${this._renderProfile(e)}
      <div class="group">
        <h3>${e("rating_mode")}</h3>
        <div class="row">
          <span>${e("rating_mode")}</span>
          <div class="segmented">
            ${["heart","stars"].map(d=>o`<button class=${s.rating_mode===d?"on":""} @click=${()=>this._set({rating_mode:d})}>
                  ${e(`mode_${d}`)}
                </button>`)}
          </div>
        </div>
        ${s.rating_mode==="stars"?o`<div class="row">
                <span>${e("threshold")}</span>
                <div class="segmented">
                  ${[80,100].map(d=>o`<button
                        class=${s.favorite_threshold===d?"on":""}
                        @click=${()=>this._set({favorite_threshold:d})}
                      >
                        ${e(`threshold_${d}`)}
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
        ${r?o`<p class="sub">${e("rating_profile_hint",{name:r.name})}</p>`:p}
        <cloudless-mixtape-fold
          .open=${n}
          .content=${()=>o`<div class="group-inner">
            <p class="sub">${this._changes===null?"\u2026":this._changes?e("changes",{n:this._changes}):e("changes_none")}</p>
            <div class="chips">
              <button class="pill primary" ?disabled=${this._busy||this._changes===null} @click=${this._apply}>${e("apply")}</button>
              <button class="pill quiet" @click=${()=>this._draft=null}>${e("cancel")}</button>
            </div>
          </div>`}
        ></cloudless-mixtape-fold>
      </div>
      <div class="group">
        <h3>${e("export")}</h3>
        <p class="sub">${e("export_hint")}</p>
        <div class="chips">
          <button class="pill" ?disabled=${this._busy} @click=${()=>this._export("json")}>${_("download")}<span>JSON</span></button>
          <button class="pill" ?disabled=${this._busy} @click=${()=>this._export("csv")}>${_("download")}<span>CSV</span></button>
        </div>
      </div>
      ${r?.main===!1?p:o`<div class="group">
            <h3>${e("unlinked")}</h3>
            <p class="sub">${e("unlinked_hint")}</p>
            ${this._renderUnlinked()}
          </div>`}
      ${i?this._renderAdmin(e):p}
    `}_renderProfile(e){let t=this.snapshot?.profile;if(!t)return p;let i=this._name??t.name,s=(this._profiles??[]).filter(r=>r.id!==t.id),n=this._copySource??s.find(r=>r.main)?.id??s[0]?.id??null;return o`<div class="group">
      <h3>${e("profile")}</h3>
      <div class="name-row">
        <input
          type="text"
          maxlength="60"
          aria-label=${e("profile_name")}
          .value=${i}
          @input=${r=>this._name=r.target.value}
          @keydown=${r=>r.key==="Enter"&&this._rename(t.id,i)}
        />
        <button class="pill" ?disabled=${!i.trim()||i.trim()===t.name} @click=${()=>this._rename(t.id,i)}>
          ${e("save")}
        </button>
      </div>
      <p class="sub">${e(t.main?"profile_hint_main":"profile_hint_own")}</p>
      ${!t.main&&s.length?o`<h3>${e("copy_library")}</h3>
            <p class="sub">${e("copy_library_hint")}</p>
            <div class="row">
              <span>${e("copy_from")}</span>
              <select @change=${r=>this._copySource=Number(r.target.value)}>
                ${s.map(r=>o`<option value=${r.id} ?selected=${r.id===n}>${r.name}</option>`)}
              </select>
            </div>
            <div class="chips">
              <button class="pill" ?disabled=${this._busy||n===null} @click=${()=>this._copy(n,!1)}>${e("copy_all")}</button>
              <button class="pill" ?disabled=${this._busy||n===null} @click=${()=>this._copy(n,!0)}>
                ${_("heart")}<span>${e("copy_favorites")}</span>
              </button>
            </div>`:p}
    </div>`}_renderAdmin(e){let t=this._profiles,i=this._users;if(!t||!i)return p;let s=(this.snapshot?.players??[]).filter(d=>d.available||d.entity_id),n=d=>t.find(u=>u.default_players?.includes(d))?.id??null,r=t.find(d=>d.main);return o`<div class="group">
      <h3>${e("profiles_admin")}</h3>
      <h3>${e("people")}</h3>
      <p class="sub">${e("people_hint")}</p>
      ${i.map(d=>o`<div class="row">
          <span>${d.name}</span>
          <select @change=${u=>this._assign(d,u.target.value)}>
            ${d.profile===null?o`<option value="" selected>${e("not_used_yet")}</option>`:p}
            ${t.map(u=>o`<option value=${u.id} ?selected=${u.id===d.profile}>${u.name}</option>`)}
            <option value="new">${e("own_new_profile")}</option>
          </select>
        </div>`)}
      <h3>${e("profiles_list")}</h3>
      ${t.map(d=>o`<div class="entry">
          ${_("account")}
          <span class="song-text">
            <span>${d.name}</span>
            <span class="by"
              >${[d.main?e("main_badge"):"",(d.users??[]).map(u=>u.name).join(", ")||(d.main?"":e("not_used_yet"))].filter(Boolean).join(" \xB7 ")}</span
            >
          </span>
          ${d.main?p:o`<button class="icon-btn" aria-label=${e("delete")} title=${e("delete")} @click=${()=>this._deleting=d}>${_("trash")}</button>`}
        </div>`)}
      <cloudless-mixtape-fold
        .open=${!!this._deleting}
        .content=${()=>o`<div class="group-inner">
          <p>${e("delete_profile_question",{name:this._deleting?.name??""})}</p>
          <div class="chips">
            <button class="pill danger" ?disabled=${this._busy} @click=${this._delete}>${_("trash")}<span>${e("delete")}</span></button>
            <button class="pill quiet" @click=${()=>this._deleting=null}>${e("cancel")}</button>
          </div>
        </div>`}
      ></cloudless-mixtape-fold>
      ${s.length?o`<h3>${e("player_defaults")}</h3>
            <p class="sub">${e("player_defaults_hint")}</p>
            ${s.map(d=>o`<div class="row">
                <span>${d.name}</span>
                <select @change=${u=>this._playerDefault(d.player_id,u.target.value)}>
                  ${t.map(u=>o`<option value=${u.id} ?selected=${(n(d.player_id)??r?.id)===u.id}>${u.name}</option>`)}
                </select>
              </div>`)}`:p}
    </div>`}_renderUnlinked(){let e=$(this.hass),t=this._unlinked;if(!t)return o`<p class="sub">${e("loading")}</p>`;if(!t.length)return o`<p class="sub">${e("unlinked_none")}</p>`;let i=this.snapshot?.settings.rating_mode==="stars";return o`<div class="songs">
      ${t.map((s,n)=>{let r=this._linking===s.id;return o`<div class="song mx-row-in ${r?"open":""}" style="--i:${n}">
          <div class="song-head">
            <span class="song-text"><span>${s.title}</span><span class="by">${s.artists.join(", ")}${s.album?` \xB7 ${s.album}`:""}</span></span>
            ${i&&s.rating!==null?o`<span class="mark">${_("star")}${(s.rating/20).toLocaleString(this.hass?.language)}</span>`:s.favorite?o`<span class="mark">${_("heart")}</span>`:p}
            <button class="pill" @click=${()=>this._startLink(s)}>${_("link")}<span>${e("link_to")}</span></button>
          </div>
          <cloudless-mixtape-fold
            .open=${r}
            .content=${()=>o`<div class="finder">
                <input
                  type="text"
                  inputmode="search"
                  placeholder=${e("link_search")}
                  aria-label=${e("link_search")}
                  .value=${this._query}
                  @input=${d=>this._search(d.target.value)}
                />
                ${(this._found??[]).map(d=>o`<button class="hit" @click=${()=>this._link(s,d)}>
                      <span class="song-text"><span>${d.title}${d.version?` (${d.version})`:""}</span><span class="by">${d.artists.join(", ")}${d.album?` \xB7 ${d.album}`:""}</span></span>
                      <span class="sub">${d.duration?te(d.duration):""}</span>
                    </button>`)}
              </div>`}
          ></cloudless-mixtape-fold>
        </div>`})}
    </div>`}_renderPrefs(e){let t=this._prefs;return o`<div class="group">
      <h3>${e("prefs")}</h3>
      <div class="row">
        <span>${e("pref_confirm_remove")}</span>
        <button
          class="switch ${t.confirm_library_remove?"on":""}"
          role="switch"
          aria-checked=${t.confirm_library_remove?"true":"false"}
          aria-label=${e("pref_confirm_remove")}
          @click=${()=>ue("confirm_library_remove",!t.confirm_library_remove)}
        ></button>
      </div>
      <div class="row">
        <span>${e("pref_swipe_right")}</span>
        <div class="segmented">
          ${["end","next"].map(i=>o`<button class=${t.library_swipe_right===i?"on":""} @click=${()=>ue("library_swipe_right",i)}>
                ${e(i==="end"?"add_end":"play_next")}
              </button>`)}
        </div>
      </div>
      <div class="row">
        <span>${e("this_device_is")}</span>
        <select @change=${i=>ue("device_player",i.target.value||null)}>
          <option value="" ?selected=${!t.device_player}>${e("this_device_auto")}</option>
          ${(this.snapshot?.players??[]).filter(i=>i.entity_id).map(i=>o`<option value=${i.entity_id} ?selected=${t.device_player===i.entity_id}>${i.name}</option>`)}
        </select>
      </div>
      <div class="row">
        <span>${e("pref_room_headings")}</span>
        <button
          class="switch ${t.room_headings?"on":""}"
          role="switch"
          aria-checked=${t.room_headings?"true":"false"}
          aria-label=${e("pref_room_headings")}
          @click=${()=>ue("room_headings",!t.room_headings)}
        ></button>
      </div>
      <p class="sub">${e("prefs_hint")}</p>
    </div>`}connectedCallback(){super.connectedCallback(),this._loadUnlinked(),this._stopPrefs=mt(()=>this._prefs=Y())}disconnectedCallback(){super.disconnectedCallback(),window.clearTimeout(this._searchTimer),this._stopPrefs?.()}async _loadUnlinked(){if(!(!this.hass||this._loadingUnlinked)){this._loadingUnlinked=!0;try{this._unlinked=await this.hass.callWS({type:"cloudless_mixtape/unlinked"})}catch{this._unlinked=[]}finally{this._loadingUnlinked=!1}}}updated(){this._unlinked===null&&this.hass&&this._loadUnlinked();let e=this.snapshot?.profile,t=e?`${e.id}|${e.name}`:null;this.hass&&t!==null&&t!==this._profilesFor&&(this._profilesFor=t,this._loadProfiles())}async _loadProfiles(){if(this.hass)try{this._profiles=await this.hass.callWS({type:"cloudless_mixtape/profiles"}),this._users=this.hass.user?.is_admin?await this.hass.callWS({type:"cloudless_mixtape/profiles/users"}):null}catch{this._profiles=this._profiles??[]}}async _rename(e,t){let i=$(this.hass),s=t.trim();if(s)try{await this.hass.callWS({type:"cloudless_mixtape/profiles/rename",target:e,name:s}),this._name=null,this._toast(i("profile_saved")),this._loadProfiles()}catch(n){this._toast(i("failed",{detail:n?.message??String(n)}))}}async _copy(e,t){let i=$(this.hass);this._busy=!0;try{let s=await this.hass.callWS({type:"cloudless_mixtape/profiles/copy_library",source:e,favorites_only:t});this._toast(i("copied",{n:s.songs.toLocaleString(this.hass?.language)}))}catch(s){this._toast(i("failed",{detail:s?.message??String(s)}))}finally{this._busy=!1}}async _assign(e,t){if(!t)return;let i=$(this.hass);try{this._profiles=await this.hass.callWS({type:"cloudless_mixtape/profiles/assign",user_id:e.user_id,target:t==="new"?null:Number(t)}),this._users=await this.hass.callWS({type:"cloudless_mixtape/profiles/users"}),this._toast(i("profile_saved"))}catch(s){this._toast(i("failed",{detail:s?.message??String(s)})),this._loadProfiles()}}async _delete(){let e=this._deleting;if(!e||!this.hass)return;let t=$(this.hass);this._busy=!0;try{this._profiles=await this.hass.callWS({type:"cloudless_mixtape/profiles/delete",target:e.id}),this._users=await this.hass.callWS({type:"cloudless_mixtape/profiles/users"}),this._deleting=null,this._toast(t("deleted_profile",{name:e.name}))}catch(i){this._toast(t("failed",{detail:i?.message??String(i)}))}finally{this._busy=!1}}async _playerDefault(e,t){let i=$(this.hass),s=this._profiles??[],n=Number(t);try{await this.hass.callWS({type:"cloudless_mixtape/profiles/player_default",player_id:e,target:s.find(r=>r.id===n)?.main?null:n}),this._toast(i("profile_saved")),this._loadProfiles()}catch(r){this._toast(i("failed",{detail:r?.message??String(r)}))}}_startLink(e){if(this._linking===e.id){this._linking=null;return}this._linking=e.id,this._search(`${e.artists[0]??""} ${e.title}`.trim())}_search(e){if(this._query=e,window.clearTimeout(this._searchTimer),e.trim().length<2){this._found=[];return}this._searchTimer=window.setTimeout(async()=>{try{let t=await this.hass.callWS({type:"cloudless_mixtape/library/list",media_type:"track",search:e,limit:12});e===this._query&&(this._found=t.items)}catch{e===this._query&&(this._found=[])}},nn)}async _link(e,t){let i=$(this.hass);try{await this.hass.callWS({type:"cloudless_mixtape/link",song_id:e.id,uri:t.uri}),this._unlinked=(this._unlinked??[]).filter(s=>s.id!==e.id),this._linking=null,this._toast(i("linked",{title:e.title}))}catch(s){this._toast(i("failed",{detail:s?.message??String(s)}))}}async _export(e){let t=$(this.hass);this._busy=!0;try{let i=await this.hass.callWS({type:"cloudless_mixtape/export",format:e});this._toast(t("exported",{n:i.songs.toLocaleString(this.hass?.language),path:i.path}))}catch(i){this._toast(t("failed",{detail:i?.message??String(i)}))}finally{this._busy=!1}}async _set(e){let t={...this._draft??this.snapshot.settings,...e};this._draft=t,this._changes=null;try{let i=await this.hass.callWS({type:"cloudless_mixtape/settings/preview",rating_mode:t.rating_mode,favorite_threshold:t.favorite_threshold});this._draft===t&&(this._changes=i.changes)}catch{this._draft===t&&(this._changes=0)}}async _apply(){let e=this._draft;if(!e||!this.hass)return;let t=$(this.hass);this._busy=!0;try{await this.hass.callWS({type:"cloudless_mixtape/settings/set",...e}),this._draft=null,this._toast(t("applied"))}catch(i){this._toast(t("failed",{detail:i?.message??String(i)}))}finally{this._busy=!1}}_toast(e){this.dispatchEvent(new CustomEvent("mx-toast",{detail:{text:e},bubbles:!0,composed:!0}))}};h([x({attribute:!1})],B.prototype,"hass",2),h([x({attribute:!1})],B.prototype,"snapshot",2),h([f()],B.prototype,"_draft",2),h([f()],B.prototype,"_changes",2),h([f()],B.prototype,"_busy",2),h([f()],B.prototype,"_unlinked",2),h([f()],B.prototype,"_linking",2),h([f()],B.prototype,"_query",2),h([f()],B.prototype,"_found",2),h([f()],B.prototype,"_prefs",2),h([f()],B.prototype,"_profiles",2),h([f()],B.prototype,"_users",2),h([f()],B.prototype,"_name",2),h([f()],B.prototype,"_copySource",2),h([f()],B.prototype,"_deleting",2);customElements.get("cloudless-mixtape-settings")||customElements.define("cloudless-mixtape-settings",B);var He=56,Qi=16;function Yi(l,a,e,t){let i=l.rows(),s=i.indexOf(a);if(s<0)return;let n=l.scroller(),r=i.map(R=>R.getBoundingClientRect()),d=n?.scrollTop??0,u=r[s],m=r.length>1?Math.max(0,r[1].top-r[0].bottom|0):4,g=u.height+m,v=O(a)>0,y=t,w=s,L=0,M=!1;It(!0),a.classList.add("dragging-row");for(let R of i)R!==a&&R.classList.add("shifting");a.animate?.([{transform:"scale(1)"},{transform:"scale(1.03)"}],{duration:160*(v?1:0),easing:"ease-out"});let T=()=>{let R=(n?.scrollTop??0)-d,V=y-t+R;a.style.transform=`translateY(${V}px) scale(1.03)`;let W=u.top+u.height/2+V,Z=s;for(let z=s-1;z>=0;z-=1)W<r[z].top+r[z].height/2&&(Z=z);for(let z=s+1;z<r.length;z+=1)W>r[z].top+r[z].height/2&&(Z=z);Z!==w&&(w=Z,navigator.vibrate?.(5),l.hover?.(a,s,w),i.forEach((z,ne)=>{if(z===a)return;let me=0;w>s&&ne>s&&ne<=w&&(me=-g),w<s&&ne<s&&ne>=w&&(me=g),z.style.transform=me?`translateY(${me}px)`:""}))},P=()=>{if(L=0,M||!n)return;let R=n.getBoundingClientRect(),V=0;if(y<R.top+He?V=-Qi*Math.min(1,(R.top+He-y)/He):y>R.bottom-He&&(V=Qi*Math.min(1,(y-(R.bottom-He))/He)),V){let W=n.scrollTop;n.scrollTop+=V,n.scrollTop!==W&&T(),L=requestAnimationFrame(P)}},H=R=>{R.pointerId===e&&(R.preventDefault(),y=R.clientY,T(),L||(L=requestAnimationFrame(P)))},q=R=>{if(R.pointerId!==e||M)return;M=!0,window.removeEventListener("pointermove",H,!0),window.removeEventListener("pointerup",q,!0),window.removeEventListener("pointercancel",q,!0),L&&cancelAnimationFrame(L);let V=Z=>{Z.stopPropagation(),Z.preventDefault()};window.addEventListener("click",V,{capture:!0,once:!0}),window.setTimeout(()=>window.removeEventListener("click",V,!0),400),It(!1),l.end?.();let W=()=>{for(let Z of i)Z.classList.remove("shifting","dragging-row"),Z.style.transform=""};if(R.type==="pointercancel"||w===s){a.classList.remove("dragging-row"),a.classList.add("shifting"),a.style.transform="",window.setTimeout(W,260),l.cancel?.();return}l.drop(a,s,w),W()};window.addEventListener("pointermove",H,{capture:!0,passive:!1}),window.addEventListener("pointerup",q,!0),window.addEventListener("pointercancel",q,!0),T()}var Gt=class{constructor(a){this.connection=a;this.snapshot=null;this.error=null;this.listeners=new Set;this.unsubscribe=null;this.starting=!1}subscribe(a){return this.listeners.add(a),window.clearTimeout(this.linger),this.start(),()=>{this.listeners.delete(a),this.listeners.size||(this.linger=window.setTimeout(()=>this.stop(),5e3))}}async start(){if(!(this.unsubscribe||this.starting)){this.starting=!0,window.clearTimeout(this.retry);try{let a=await this.connection.subscribeMessage(e=>{this.snapshot=e,this.error=null,this.notify()},{type:"cloudless_mixtape/subscribe"});this.listeners.size?this.unsubscribe=a:a()}catch(a){this.error=String(a?.code??a?.message??a),this.snapshot=null,this.notify(),this.listeners.size&&(this.retry=window.setTimeout(()=>this.start(),1e4))}finally{this.starting=!1}}}stop(){this.listeners.size||(window.clearTimeout(this.retry),this.unsubscribe?.(),this.unsubscribe=null)}notify(){for(let a of[...this.listeners])a()}},Xi=new WeakMap;function Ji(l){let a=Xi.get(l.connection);return a||(a=new Gt(l.connection),Xi.set(l.connection,a)),a}var es=C`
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
  .top-actions {
    flex: none;
    display: flex;
    gap: 8px;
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
`;var an=5e3,ts=5e3,rn=15e3,on=550,ln=60,dn=200,pn=["off","unavailable","unknown"],cn=[15,30,45,60,90],hn=524288,un=32768,mn=262144,is="cloudless_mixtape_lyrics",Ut=["queue","library","devices","mix","stats","settings"],_n={queue:"queue",library:"music",devices:"speakers",mix:"tune",stats:"chart",settings:"settings"},gn=520,fn=56,vn=64,ss=(()=>{try{return new URL(import.meta.url).searchParams.get("v")}catch{return null}})(),ns=!1,A=class extends E{constructor(){super(...arguments);this.config={};this.dialog=!1;this.tab="queue";this._snapshot=null;this._error=null;this._tier="compact";this._stacked=!1;this._queue=null;this._ghosts=new Map;this._ghostTimers=new Map;this._aliases=new Map;this._selected=null;this._toast=null;this._volumeOpen=!1;this._accent=null;this._playOverride=null;this._songOverride=null;this._volumeOverride=null;this._autoFolded=!1;this._handFolded=Y().stage_folded;this._goneOpen=!1;this._savingGroup=null;this._groupName="";this._groupMenu=null;this._renameText="";this._editMembers=null;this._scrollBody=null;this._ignoreScrollUntil=0;this._scrollFrame=0;this._pull=null;this._unsubscribe=null;this._observedTop=null;this._observedBottom=null;this._recentAt=0;this._recentLoading=!1;this._queueKey="";this._accentFor="";this._latched=null;this._press=null;this._swipe=null;this._volumeSentAt=0;this._dialogElement=null;this._queueLoading=!1;this._flipBefore=null;this._artNow="";this._artPrev="";this._tabDir=1;this._scrollByTab={};this._toastId=0;this._swipeCache=null;this._toastOut=!1;this._sheetOut=!1;this._wideList=!1;this._naming=!1;this._observedList=null;this._remote=null;this._sheet=null;this._sheetData=null;this._lyricsOn=se(is)==="1";this._recent=null;this._suggestHidden=!1;this.page=!1;this._pausedAt=null;this._pauseKey="";this._libraryUsed=!1;this._onBodyScroll=()=>{this._scrollFrame||(this._scrollFrame=requestAnimationFrame(()=>{this._scrollFrame=0;let e=this._scrollBody;!e||this._folded||performance.now()<this._ignoreScrollUntil||e.scrollTop>fn&&this._setFold(!0,!1)}))};this._onPullStart=e=>{let t=e.touches[0];this._pull=t&&e.touches.length===1?{x:t.clientX,y:t.clientY,top:this._scrollBody?.scrollTop??0}:null};this._onPullMove=e=>{let t=this._pull,i=e.touches[0];if(!t||!i||!this._folded||this._handFolded||t.top>0||(this._scrollBody?.scrollTop??0)>0||this.renderRoot.querySelector(".dragging-row"))return;let s=i.clientY-t.y,n=Math.abs(i.clientX-t.x);s>vn&&s>n*1.5&&(this._pull=null,this._setFold(!1,!1))};this._onPullEnd=()=>{this._pull=null};this._onWheel=e=>{!this._folded||this._handFolded||e.deltaY>-30||(this._scrollBody?.scrollTop??0)<=0&&this._setFold(!1,!1)};this._chipTimer=0;this._chipPressed=0}static{this.styles=[J,ie,es]}set hass(e){let t=this._hass;this._hass=e,this._dialogElement&&(this._dialogElement.hass=e),this.isConnected&&this._connectStore(),(!t||this._relevant(t,e))&&this.requestUpdate()}get hass(){return this._hass}_relevant(e,t){if(e.language!==t.language||e.connection!==t.connection)return!0;let i=this.config.view_assist_sensor||se("view_assist_sensor");if(i&&e.states[i]!==t.states[i])return!0;let s=this._entityId;return s&&e.states[s]!==t.states[s]?!0:this._tier==="large"&&this.tab==="devices"?(this._snapshot?.players??[]).some(n=>n.entity_id&&e.states[n.entity_id]!==t.states[n.entity_id]):!1}connectedCallback(){super.connectedCallback(),this._connectStore(),this._observer=new ResizeObserver(e=>this._measure(e[0].contentRect.width)),this._observer.observe(this)}disconnectedCallback(){super.disconnectedCallback(),this._unsubscribe?.(),this._unsubscribe=null,this._observer?.disconnect(),this._partsObserver?.disconnect(),this._listObserver?.disconnect(),this._observedList=null,this._unwatchScroll(),this._observedTop=this._observedBottom=null,window.clearTimeout(this._volumeTimer),window.clearTimeout(this._toastTimer),window.clearTimeout(this._pauseTimer),window.clearTimeout(this._sheetTimer),this._closeDialog()}_connectStore(){if(this._unsubscribe||!this._hass)return;let e=Ji(this._hass),t=()=>{this._snapshot=e.snapshot,this._error=e.error};this._unsubscribe=e.subscribe(t),t()}_measure(e){let t=this.dialog?"large":this.config.size??"auto",i;t!=="auto"?i=t:e<150?i="mini":e<400?i="compact":e<700?i="medium":i="large",this._tier=i,this._stacked=i==="large"&&e<700}willUpdate(e){if(this.tab==="library"&&(this._libraryUsed=!0),(e.has("config")||e.has("dialog"))&&this._measure(this.getBoundingClientRect().width),e.has("tab")){let t=e.get("tab");if(t){this._tabDir=Ut.indexOf(this.tab)>=Ut.indexOf(t)?1:-1,this._ignoreScrollUntil=performance.now()+500;let i=this.renderRoot?.querySelector(".panel-body");i&&(this._scrollByTab[t]=i.scrollTop)}}(e.has("_queue")||e.has("_ghosts"))&&!this._flipBefore&&(this._flipBefore=Le(this.renderRoot?.querySelector(".queue, .below")))}updated(e){if(e.has("tab")&&e.get("tab")){let i=this.renderRoot.querySelector(".panel-body");i&&(i.scrollTop=this._scrollByTab[this.tab]??0)}this._flipBefore&&(ct(this.renderRoot.querySelector(".queue, .below"),this._flipBefore,this),this._flipBefore=null);let t=this._entity;this._trackPause(t),this._loadQueue(),this._loadAccent(t),this._watchParts(),this._watchList(),this._watchScroll(),this._hintUpdate()}_watchList(){let e=this.renderRoot.querySelector(".panel-body");e!==this._observedList&&(this._listObserver??=new ResizeObserver(t=>{let i=t[0].contentRect.width>=gn;i!==this._wideList&&(this._wideList=i,this._selected=null)}),this._listObserver.disconnect(),this._observedList=e,e&&this._listObserver.observe(e))}get _foldable(){return this._stacked&&this.dialog}get _folded(){return this._foldable&&(this._handFolded||this._autoFolded)}_watchScroll(){let e=this._foldable?this.renderRoot.querySelector(".panel-body"):null;e!==this._scrollBody&&(this._unwatchScroll(),this._scrollBody=e,e&&(e.addEventListener("scroll",this._onBodyScroll,{passive:!0}),e.addEventListener("touchstart",this._onPullStart,{passive:!0}),e.addEventListener("touchmove",this._onPullMove,{passive:!0}),e.addEventListener("touchend",this._onPullEnd,{passive:!0}),e.addEventListener("touchcancel",this._onPullEnd,{passive:!0}),e.addEventListener("wheel",this._onWheel,{passive:!0})))}_unwatchScroll(){let e=this._scrollBody;e&&(e.removeEventListener("scroll",this._onBodyScroll),e.removeEventListener("touchstart",this._onPullStart),e.removeEventListener("touchmove",this._onPullMove),e.removeEventListener("touchend",this._onPullEnd),e.removeEventListener("touchcancel",this._onPullEnd),e.removeEventListener("wheel",this._onWheel),this._scrollBody=null,cancelAnimationFrame(this._scrollFrame))}_setFold(e,t){this._ignoreScrollUntil=performance.now()+450,(t||!e)&&(this._handFolded=t&&e,Y().stage_folded!==this._handFolded&&ue("stage_folded",this._handFolded)),this._autoFolded=e&&!t}_renderFoldBar(e,t,i,s,n,r){let d=this._folded,u=this._foldToggle(e),m=y=>y.stopPropagation(),g=s?this._currentSong(i):void 0,v=s?o`${r?o`<img class="fold-art" src=${r} alt="" draggable="false" />`:o`<span class="fold-art">${_("music")}</span>`}
          <span class="fold-text">
            <span class="fold-title">${t.attributes.media_title}</span>
            <span class="fold-sub">${t.attributes.media_artist??""}</span>
          </span>
          ${g?o`<cloudless-mixtape-rating
                class="fold-rating"
                .mode=${this._snapshot.settings.rating_mode}
                .rating=${g.rating}
                .favorite=${g.favorite}
                .halfStars=${this._snapshot.settings.half_stars}
                .label=${e(this._snapshot.settings.rating_mode==="stars"?"rate":"favorite")}
                @click=${m}
                @rate=${y=>this._rate(y.detail,g.song_id?{song_id:g.song_id}:{player_id:i.player_id},g,!0)}
              ></cloudless-mixtape-rating>`:p}
          <button
            class="btn ghost fold-btn"
            aria-label=${e(n?"pause":"play")}
            @click=${y=>{m(y),this._playPause(n)}}
          >
            ${ee(n,_(n?"pause":"play"))}
          </button>
          <button
            class="btn ghost fold-btn"
            aria-label=${e("next")}
            @click=${y=>{m(y),this._media("media_next_track")}}
          >
            ${_("next")}
          </button>`:o`<span class="fold-art">${_("music")}</span>
          <span class="fold-text">
            <span class="fold-title">${t?.attributes.friendly_name??""}</span>
          </span>
          ${i?o`<button
                class="pill primary fold-pill"
                @click=${y=>{m(y),this._toggleRotation()}}
              >
                ${_("shuffle")}<span>${e("rotation_start")}</span>
              </button>`:p}`;return o`<div
        class="fold-bar"
        role="button"
        tabindex=${d?"0":"-1"}
        aria-hidden=${d?"false":"true"}
        aria-label=${e("stage_unfold")}
        @click=${()=>this._setFold(!1,!0)}
        @keydown=${y=>(y.key==="Enter"||y.key===" ")&&y.target===y.currentTarget&&this._setFold(!1,!0)}
      >
        ${v}${d?u:p}
      </div>`}_foldToggle(e){let t=this._folded;return o`<button
      class="btn ghost fold-toggle"
      aria-label=${e(t?"stage_unfold":"stage_fold")}
      title=${e(t?"stage_unfold":"stage_fold")}
      aria-expanded=${t?"false":"true"}
      @click=${i=>{i.stopPropagation(),this._setFold(!t,!0)}}
    >
      ${_("chevron")}
    </button>`}_hintUpdate(){let e=this._snapshot?.frontend_version;if(ns||!e||!ss||e===ss||this._toast)return;ns=!0;let t=$(this._hass);this._showToast({text:t("card_updated"),actions:[{label:t("reload"),run:()=>window.location.reload(),primary:!0},{label:t("later"),run:()=>{}}]})}_watchParts(){let e=this.renderRoot.querySelector(".stage"),t=e?.querySelector(":scope > .top")??null,i=e?.querySelector(":scope > .bottom")??null;t===this._observedTop&&i===this._observedBottom||(this._partsObserver??=new ResizeObserver(()=>{let s=this.renderRoot.querySelector(".stage");s&&(this._observedTop&&s.style.setProperty("--top-h",`${this._observedTop.offsetHeight}px`),this._observedBottom&&s.style.setProperty("--bot-h",`${this._observedBottom.offsetHeight}px`))}),this._partsObserver.disconnect(),this._observedTop=t,this._observedBottom=i,t&&this._partsObserver.observe(t),i&&this._partsObserver.observe(i))}get _entityId(){return this._remote??this._ownEntityId}get _ownEntityId(){let e=this.config.entity;if(e&&e!=="auto")return e;let t=this.config.view_assist_sensor||se("view_assist_sensor"),i=t?this._hass?.states[t]?.attributes?.musicplayer_device:null;if(i)return i;if(this.config.fallback_entity)return this.config.fallback_entity;let s=Y().device_player;if(s&&(this._snapshot?.players??[]).some(m=>m.entity_id===s))return s;let n=(this._snapshot?.players??[]).filter(m=>m.entity_id&&m.available),r=n.find(m=>m.entity_id===this._latched),d=n.find(m=>m.state==="playing"),u=r&&(r.state==="playing"||!d)?r:d??n[0];return this._latched=u?.entity_id??null,this._latched}get _entity(){let e=this._entityId;return e?this._hass?.states[e]:void 0}get _player(){let e=this._entityId;return e?this._snapshot?.players.find(t=>t.entity_id===e):void 0}_url(e){return e?/^(https?:|data:|blob:)/.test(e)?e:this._hass?.hassUrl?this._hass.hassUrl(e):e:""}async _loadQueue(){let e=this._player;if(!e||!this._hass||this._tier==="icon"||this._tier==="mini"||this._tier==="compact"&&this.config.show_next===!1)return;let t=[e.player_id,e.queue_revision,e.current_item_id,e.rotation?.auto_items.length].join("|");if(t!==this._queueKey){this._queueKey=t,this._queueLoading=!0;try{let i=await this._hass.callWS({type:"cloudless_mixtape/queue",player_id:e.player_id});t===this._queueKey&&(this._settleGhosts(this._queue,i),this._queue=i)}catch{t===this._queueKey&&(this._queue=null)}finally{t===this._queueKey&&(this._queueLoading=!1,this.requestUpdate())}}}async _loadAccent(e){if(this.config.accent_from_cover===!1)return;let t=this._url(e?.attributes.entity_picture_local??e?.attributes.entity_picture);if(t===this._accentFor)return;this._accentFor=t;let i=t?await Ai(t):null;t===this._accentFor&&(this._accent=i)}render(){let e=$(this._hass),t=this._tier;if(t==="icon")return o`<button class="icon-only" aria-label=${e("open_player")} @click=${()=>this._open("queue")}>${_("music")}</button>`;let i=this._entity,s=this._player,n=!!i&&!pn.includes(i.state)&&!!i.attributes.media_title,r=this._playOverride??i?.state==="playing",d=n?this._url(i.attributes.entity_picture_local??i.attributes.entity_picture):"",u=["root",`t-${t}`,this._stacked?"stacked":"",r?"playing":"paused",n?"has-track":"idle",d?"has-art":"",this.config.effects==="lite"?"lite":"",this._lyricsOn&&n&&t!=="mini"?"lyrics-on":"",this._suggesting(i,n,r)?"overlay-on":"",this._foldable?"foldable":"",this._folded?"folded":""].join(" ");return o`<div
      class=${u}
      style=${this._accent?`--mx-accent:${this._accent}`:""}
      @mx-toast=${this._onToast}
      @mx-sheet=${m=>this._openSheet(m.detail)}
      @mx-queued=${()=>this._bumpQueue()}
    >
      <div class="backdrop" style=${d?`background-image:url('${d}')`:""}></div>
      <div class="stage-box">
        <div class="stage">${this._renderStage(e,i,s,n,r,d)}</div>
        ${this._foldable?this._renderFoldBar(e,i,s,n,r,d):p}
      </div>
      ${t==="medium"?this._renderBelow(e,s):p} ${t==="large"?this._renderPanel(e,s):p}
      ${this._sheet?this._renderSheet(e,s):p}
      ${this._toast?ee(this._toastId,o`<div class="toast ${this._toastOut?"out":""} ${this._toast.actions?"question":""}" role=${this._toast.actions?"alertdialog":"status"}>
            <span>${this._toast.text}</span>
            ${this._toast.undo?o`<button @click=${this._undo}>${e("undo")}</button>`:p}
            ${this._toast.actions?.map(m=>o`<button class=${m.primary?"primary":""} @click=${()=>this._answer(m.run)}>${m.label}</button>`)}
          </div>`):p}
    </div>`}_renderStage(e,t,i,s,n,r){let d=this._tier,u=!this.dialog&&!this.page&&d!=="large",g=o`<div class="top-actions">
      ${s&&d!=="mini"?o`<button
              class="btn ghost ${this._lyricsOn?"on":""}"
              aria-label=${e("lyrics")}
              aria-pressed=${this._lyricsOn?"true":"false"}
              title=${e("lyrics")}
              @click=${this._toggleLyrics}
            >
              ${_("quote")}
            </button>
            <button class="btn ghost" aria-label=${e("more_actions")} title=${e("more_actions")} @click=${()=>this._openSheet({kind:"menu"})}>
              ${_("more")}
            </button>`:p}
      ${u?o`<button class="btn ghost" aria-label=${e("open_player")} @click=${()=>this._open("queue")}>${_("expand")}</button>`:p}
      ${this._foldable&&!this._folded?this._foldToggle(e):p}
      ${this.dialog&&!this.page?o`<button class="btn ghost" aria-label=${e("close")} @click=${this._requestClose}>${_("close")}</button>`:p}
    </div>`;if(!t||!s){let z=this._entityId?t?this._snapshot&&!this._snapshot.connected?e("not_connected"):e("nothing_playing"):e("player_missing"):this._error?e("not_ready"):e("no_player");return o`
        <div class="top"><div class="meta"><div class="artist">${t?.attributes.friendly_name??""}</div></div>${g}</div>
        <div class="idle-box">
          ${_("music","idle-icon")}
          ${d!=="mini"?o`<div class="idle-text">${z}</div>`:p}
          ${i&&d!=="mini"?o`<button class="pill primary" @click=${this._toggleRotation}>${_("shuffle")}<span>${e("rotation_start")}</span></button>`:p}
          ${i&&d!=="mini"&&this._snapshot?.presets.length?o`<div class="chips center">
                ${this._snapshot.presets.slice(0,4).map(ne=>o`<button class="pill" @click=${()=>this._startPreset(ne.id)}><span>${ne.name}</span></button>`)}
              </div>`:p}
          ${i&&d!=="mini"?this._renderTiles(4):p}
        </div>
      `}let v=t.attributes;r!==this._artNow&&(this._artPrev=this._artNow,this._artNow=r);let y=r?o`${this._artPrev?o`<img class="art art-prev" src=${this._artPrev} alt="" draggable="false" />`:p}${ee(r,o`<img class="art art-new" src=${r} alt="" draggable="false" @load=${this._artLoaded} @error=${this._artLoaded} />`)}`:o`<div class="art-fallback mx-fade-in">${_("music")}</div>`,w=o`<button class="btn play" aria-label=${e(n?"pause":"play")} @click=${()=>this._playPause(n)}>
      ${ee(n,_(n?"pause":"play"))}
    </button>`;if(d==="mini")return o`${y}
        <div class="scrim"></div>
        <div class="mini-box">${w}</div>
        <div class="top">${o`<div class="meta"></div>`}${g}</div>`;let L=Number(v.media_duration)||0,M=Number(v.media_position)||0,T=Date.parse(v.media_position_updated_at??""),P=this._currentSong(i),H=i?.rotation,q=this._queue?.items[0],R=d==="compact"&&this.config.show_next!==!1&&q&&this._queue?.player_id===i?.player_id,V=this._volumeOverride??(Number(v.volume_level)||0),W=this.config.show_volume!==!1&&v.volume_level!==void 0,Z=W&&(this._volumeOpen||d==="large"&&!this._stacked);return o`
      ${y}
      <div class="scrim"></div>
      <div class="top">
        <div class="meta">
          ${ee(`${v.media_title}|${v.media_artist??""}`,o`<div class="title mx-meta-in">${v.media_title}</div>
              <div class="artist mx-meta-in">${v.media_artist??""}</div>`)}
          <div class="chips-row">
            ${H?o`<button class="chip" @click=${()=>this._open("mix")}>
                  ${_(H.settings.only_unrated?"star":"shuffle")}<span>${H.settings.only_unrated?e("rating_round"):H.preset??e("rotation")}</span>
                </button>`:p}
            ${i?.profile&&this._snapshot?.profile&&i.profile.id!==this._snapshot.profile.id&&v.media_title?o`<span class="chip" title=${e("plays_for",{name:i.profile.name})}>
                  ${_("account")}<span>${e("plays_for",{name:i.profile.name})}</span>
                </span>`:p}
            ${i?.sleep_until?o`<button class="chip" @click=${()=>this._openSheet({kind:"sleep"})}>
                  ${_("sleep")}<span><cloudless-mixtape-countdown .until=${i.sleep_until}></cloudless-mixtape-countdown></span>
                </button>`:p}
          </div>
        </div>
        ${g}
      </div>
      <div
        class="tap"
        @pointerdown=${this._swipeStart}
        @pointerup=${this._swipeEnd}
        @pointercancel=${()=>this._swipe=null}
      ></div>
      ${this._lyricsOn&&i?o`<cloudless-mixtape-lyrics
            class="lyrics mx-fade-in"
            .hass=${this._hass}
            .player=${i.player_id}
            .song=${P?.uri??v.media_title??""}
            .position=${M}
            .reportedAt=${T}
            .duration=${L}
            .playing=${t.state==="playing"}
            .online=${this.config.lyrics_online!==!1}
            .offset=${i.lyrics_offset??0}
          ></cloudless-mixtape-lyrics>`:p}
      ${this._suggesting(t,!0,n)?this._renderSuggestions(e):p}
      <div class="bottom">
        <div class="rate-row">
          ${P?o`<cloudless-mixtape-rating
                class="rating"
                .mode=${this._snapshot.settings.rating_mode}
                .rating=${P.rating}
                .favorite=${P.favorite}
                .halfStars=${this._snapshot.settings.half_stars}
                .label=${e(this._snapshot.settings.rating_mode==="stars"?"rate":"favorite")}
                @rate=${z=>this._rate(z.detail,P.song_id?{song_id:P.song_id}:{player_id:i.player_id},P,!0)}
              ></cloudless-mixtape-rating>`:o`<span></span>`}
          ${R?o`<button class="next-up" @click=${()=>this._open("queue")}>
                ${_("queue")}<span class="next-text">${q.title}</span>${this._queue.total>1?o`<span class="count">${this._queue.total}</span>`:p}
              </button>`:p}
        </div>
        <cloudless-mixtape-fold
          .open=${!!Z}
          .content=${()=>o`<div class="volume">
            <button class="btn small" aria-label=${e("mute")} @click=${()=>this._mute(!v.is_volume_muted)}>
              ${_(v.is_volume_muted?"volumeOff":"volume")}
            </button>
            <cloudless-mixtape-steady class="steady">
              <input
                type="range"
                min="0"
                max="100"
                aria-label=${e("volume")}
                .value=${String(Math.round(V*100))}
                @input=${this._volumeInput}
                @change=${this._volumeChange}
              />
            </cloudless-mixtape-steady>
          </div>`}
        ></cloudless-mixtape-fold>
        <cloudless-mixtape-progress
          .position=${M}
          .reportedAt=${T}
          .duration=${L}
          .playing=${t.state==="playing"}
          .label=${v.media_title??""}
          @mx-seek=${z=>this._media("media_seek",{seek_position:z.detail.position})}
        ></cloudless-mixtape-progress>
        <div class="controls">
          ${i?o`<button
                class="btn side ${H?"on":""}"
                aria-label=${e(H?"rotation_stop":"rotation_start")}
                aria-pressed=${H?"true":"false"}
                @pointerdown=${this._pressStart}
                @pointerup=${this._pressEnd}
                @pointerleave=${this._pressCancel}
                @pointercancel=${this._pressCancel}
                @contextmenu=${z=>z.preventDefault()}
                @keydown=${z=>(z.key==="Enter"||z.key===" ")&&this._toggleRotation()}
              >
                ${_("shuffle")}
              </button>`:o`<span class="btn side"></span>`}
          <button class="btn skip" aria-label=${e("previous")} @click=${()=>this._media("media_previous_track")}>${_("prev")}</button>
          ${w}
          <button class="btn skip" aria-label=${e("next")} @click=${()=>this._media("media_next_track")}>${_("next")}</button>
          ${W&&!(d==="large"&&!this._stacked)?o`<button
                class="btn side ${this._volumeOpen?"on":""}"
                aria-label=${e("volume")}
                aria-pressed=${this._volumeOpen?"true":"false"}
                @click=${()=>this._volumeOpen=!this._volumeOpen}
              >
                ${_(v.is_volume_muted?"volumeOff":"volume")}
              </button>`:o`<span class="btn side"></span>`}
        </div>
      </div>
    `}_renderBelow(e,t){let i=this._queue?.player_id===t?.player_id?this._queue?.items??[]:[];return!t||!i.length?p:o`<div class="below">
      <div class="below-head">
        <h3>${e("up_next")}</h3>
        <button class="pill quiet" @click=${()=>this._open("mix")}>${_("tune")}<span>${t.rotation?.preset??e("mix")}</span></button>
      </div>
      ${Q(i.slice(0,3),s=>s.item_id,(s,n)=>this._renderRow(e,s,!1,n))}
      ${this._queue.total>3?o`<button class="more" @click=${()=>this._open("queue")}>${e("queue_more",{n:this._queue.total-3})}</button>`:p}
    </div>`}_renderPanel(e,t){return o`<div class="panel">
      <div class="tabs" role="tablist">
        ${Ut.map(s=>o`<button
              role="tab"
              data-tab=${s}
              aria-selected=${this.tab===s?"true":"false"}
              class=${this.tab===s?"on":""}
              @click=${()=>this.tab=s}
            >
              ${_(_n[s],"tab-ic")}<span class="tab-label">${e(s)}</span><span class="tab-short">${e(s==="queue"||s==="settings"?`tab_short_${s}`:s)}</span>
            </button>`)}
      </div>
      <div class="panel-body" style="--mx-dir:${this._tabDir}">
        ${ee(this.tab,o`<div class="pane ${this.tab==="library"?"":"mx-pane-in"}">
            ${this.tab==="mix"?o`<cloudless-mixtape-mix .hass=${this._hass} .snapshot=${this._snapshot} .player=${t}></cloudless-mixtape-mix>`:this.tab==="settings"?o`<cloudless-mixtape-settings .hass=${this._hass} .snapshot=${this._snapshot}></cloudless-mixtape-settings>`:this.tab==="stats"?o`<cloudless-mixtape-insights .hass=${this._hass} .snapshot=${this._snapshot}></cloudless-mixtape-insights>`:this.tab==="library"?p:this.tab==="devices"?this._renderDevices(e,t):this._renderQueue(e,t)}
          </div>`)}
        ${this._libraryUsed?o`<cloudless-mixtape-library
              ?hidden=${this.tab!=="library"}
              .hass=${this._hass}
              .snapshot=${this._snapshot}
              .player=${t}
              .playing=${this._entity?.state==="playing"}
            ></cloudless-mixtape-library>`:p}
      </div>
    </div>`}_renderQueue(e,t){let i=this._queue?.player_id===t?.player_id?this._queue:null;if(!t)return o`<p class="sub">${e(this._error?"not_ready":"no_player")}</p>`;if(!i&&this._queueLoading)return this._renderSkeleton();let s=i?this._withGhosts(i.items):[];if(!i||!s.length)return o`<p class="sub mx-fade-in">${e("queue_empty")}</p>`;let n=i.total>i.items.length?o`<p class="sub">${e("queue_more",{n:i.total-i.items.length})}</p>`:p,r=m=>Q(m,g=>this._rowKey(g),(g,v)=>this._renderRow(e,g.item,!0,v,g.ghost));if(!t.rotation)return o`<div class="queue">${r(s)}${n}</div>`;let d=s.filter(m=>!m.item.auto),u=s.filter(m=>m.item.auto);return o`<div class="queue">
      ${d.length?o`<h3 class="yours">${e("queue_yours")}</h3>${r(d)}`:p}
      ${u.length?o`<h3>${e("queue_auto")}</h3>${r(u)}`:p} ${n}
    </div>`}_withGhosts(e){if(!this._ghosts.size)return e.map(n=>({item:n}));let t=e.map(n=>({item:n,ghost:this._ghosts.get(n.item_id)})),i=new Set(t.filter(n=>n.ghost).map(n=>n.item.item_id)),s=[...this._ghosts.entries()].filter(([n])=>!i.has(n)).sort((n,r)=>n[1].index-r[1].index);for(let[,n]of s){let r=n.prev===null?-1:t.findIndex(u=>u.item.item_id===n.prev),d=r>=0||n.prev===null?r+1:Math.min(n.index,t.length);t.splice(d,0,{item:n.item,ghost:n})}return t}_rowKey(e){return this._aliases.get(e.item.item_id)??e.item.item_id}_renderDevices(e,t){let i=this._hass,s=Y().device_player,n=this.config.effects==="lite",r={playing:0,paused:1},d=(this._snapshot?.players??[]).filter(c=>c.entity_id&&i.states[c.entity_id]);if(!d.length)return o`<p class="sub">${e("no_devices")}</p>`;let u=new Map(d.map(c=>[c.entity_id,c])),m=c=>i.states[c.entity_id],g=c=>m(c).attributes.friendly_name??c.name,v=c=>{let b=m(c)?.state;return b?b!=="unavailable"&&b!=="unknown":c.available},y=c=>v(c)&&(c.state==="playing"||c.state==="paused"),w=t?.entity_id?i.states[t.entity_id]:void 0,L=!!w&&((w.attributes.supported_features??0)&hn)>0,M=[],T=new Set,P=this._snapshot?.active_groups??[],H=new Map;for(let c of P){let S=[c.leader,...c.members.filter(k=>k!==c.leader)].map(k=>u.get(k)).filter(k=>!!k&&!T.has(k.entity_id));!S.length||S[0].entity_id!==c.leader||(S.forEach(k=>T.add(k.entity_id)),M.push(S),c.waiting.forEach(k=>H.set(k,c.leader)))}for(let c of d){let b=m(c).attributes.group_members;if(!Array.isArray(b)||b.length<2||T.has(b[0]))continue;let S=[...new Set(b)].map(k=>u.get(k)).filter(k=>!!k);S.length<2||S.some(k=>T.has(k.entity_id))||(S.forEach(k=>T.add(k.entity_id)),M.push(S))}let q=t?M.find(c=>c.includes(t)):void 0,R=M.filter(c=>c!==q),V=(c,b,S)=>o`<button class="btn small" aria-label=${b} title=${b} @click=${S}>${_(c)}</button>`,W=(c,b)=>i.callService("media_player",c,b).catch(S=>this._fail(S)),Z=o`<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>`,z=c=>c.song?`${c.song.title} \xB7 ${c.song.artists.join(", ")}`:"",ne=c=>{let b=m(c).attributes.entity_picture;return!n&&b?o`<img class="dev-cover" src=${b} alt="" loading="lazy" />`:p},me=(c,b,S)=>o`<cloudless-mixtape-steady
      class="slider"
      style="--p:${c}"
    >
      <input
        type="range"
        min="0"
        max="100"
        aria-label=${b}
        .value=${String(c)}
        @input=${k=>this._showBubble(k.target)}
        @blur=${k=>this._hideBubble(k.target)}
        @change=${k=>{let N=k.target;this._hideBubble(N),S(Number(N.value)/100)}}
      />
      <output class="bubble" aria-hidden="true">${c} %</output>
    </cloudless-mixtape-steady>`,bt=c=>{let b=m(c),S=Number(b.attributes.volume_level);if(!v(c)||!Number.isFinite(S))return p;let k=!!b.attributes.is_volume_muted;return o`<div class="volume">
        <button
          class="mute"
          aria-label=${e(k?"unmute":"mute")}
          title=${e(k?"unmute":"mute")}
          aria-pressed=${k?"true":"false"}
          @click=${()=>W("volume_mute",{entity_id:c.entity_id,is_volume_muted:!k})}
        >
          ${_(k?"volumeOff":"volume")}
        </button>
        ${me(Math.round(S*100),`${e("volume")} ${c.name}`,N=>W("volume_set",{entity_id:c.entity_id,volume_level:N}))}
      </div>`},Bt=c=>{let b=c.filter(v).map(N=>({id:N.entity_id,level:Number(m(N).attributes.volume_level)})).filter(N=>Number.isFinite(N.level));if(b.length<2)return p;let S=b.reduce((N,I)=>N+I.level,0)/b.length,k=this._keptGroup(c);return o`<div class="volume group-volume">
        ${k?o`<span class="group-label" title=${e("group_volume")}>${_("devGroup")}${k.name}</span>`:_("speakers")}
        ${me(Math.round(S*100),e("group_volume"),N=>{for(let I of b){let G=S>.005?Math.min(1,Math.max(0,I.level*N/S)):N;W("volume_set",{entity_id:I.id,volume_level:Math.round(G*100)/100})}})}
      </div>`},Pe=(c,b,S,k)=>{let N=c===t,I=c.entity_id===s,G=v(c),_e=y(c),ae=G&&Number.isFinite(Number(m(c).attributes.volume_level)),Yt=o`<span class="device-name">${_(this._deviceIcon(c),"dev-ic")}${g(c)}</span>`,ge=p,$t=S!=="free"?H.get(c.entity_id):void 0,kt=S!=="free"?P.find(Re=>Re.members.includes(c.entity_id))?.leader:void 0;if($t)ge=o`${V("link",e("group_rejoin"),()=>void this._ws({type:"cloudless_mixtape/groups/rejoin",leader:$t,member:c.entity_id}))}
        ${V("remoteTv",e("control"),()=>this._control(c))}`;else if(!G&&kt&&kt!==c.entity_id)ge=V("linkOff",e("ungroup"),()=>void this._ws({type:"cloudless_mixtape/groups/drop",leader:kt,member:c.entity_id}));else if(G&&N){let Re=q?.[0]===c;ge=q?V("linkOff",e(Re?"dissolve_group":"leave_group"),()=>this._unjoin(c.entity_id)):p}else if(G&&S!=="free"){let Re=S==="group"&&k===c.entity_id;ge=o`${V("linkOff",e(Re?"dissolve_group":"ungroup"),()=>this._unjoin(c.entity_id))}
        ${V("remoteTv",e("control"),()=>this._control(c))}`}else G&&(ge=o`${_e?V(c.state==="playing"?"pause":"play",e(c.state==="playing"?"pause":"play"),()=>W("media_play_pause",{entity_id:c.entity_id})):p}
        ${L&&t&&c.state==="playing"?V("headphones",e("listen_along"),()=>this._join(c.entity_id,t.entity_id)):p}
        ${L&&t&&c.state!=="playing"?V("link",e("group"),()=>this._join(t.entity_id,c.entity_id)):p}
        ${t&&_e?V("bringHere",e("bring_here"),()=>this._bringHere(c,t)):p}
        ${V("remoteTv",e("control"),()=>this._control(c))}`);let Xt=ge!==p?o`<span class="device-actions">${ge}</span>`:o`<span></span>`;if(N)return o`<div class="device hero mx-row-in ${I?"self":""}" style="--i:${b}" data-flip=${c.entity_id} aria-current="true">
          <div class="device-text">${Yt}</div>
          ${Xt} ${ae?o`<div class="hero-volume">${bt(c)}</div>`:p}
        </div>`;let Jt=G?$t?e("plays_elsewhere"):S==="free"&&_e?z(c):"":e("state_off"),ei=S==="free"&&_e,ti=ei?ne(c):p;return o`<div
        class="device mx-row-in ${ei?"two-lines":""} ${I?"self":""} ${G?"":"gone"}"
        style="--i:${b}"
        data-flip=${c.entity_id}
        title=${I?e("this_device"):""}
      >
        <div class="device-text ${ae?"":"wide"} ${ti===p?"":"with-cover"}">
          ${ti}
          <div class="dt">
            ${Yt}
            ${Jt?o`<span class="sub ${!G&&S!=="free"?"warn":""}"
                  >${!G&&S!=="free"?_("alert"):p}${G&&c.state==="playing"?Z:p}${Jt}</span
                >`:p}
          </div>
        </div>
        ${ae?bt(c):p} ${Xt}
      </div>`},yt=(c,b,S)=>{let k=c.state==="playing",N=y(c),I=b?b.map(ae=>ae.entity_id).join(","):"",G=b?this._keptGroup(b):void 0,_e=ae=>S?this._media(ae):W(ae,{entity_id:c.entity_id});return o`<div
          class="block-head ${!S&&c.song?"with-cover":""}"
          @contextmenu=${ae=>{b&&(ae.preventDefault(),this._savingGroup!==I&&this._startSaving(I,G))}}
        >
          ${!S&&c.song?ne(c):p}
          <div class="block-title">

            <span class="block-song">${k?Z:p}${c.song?c.song.title:e("nothing_playing")}</span>
            ${c.song?o`<span class="sub">${c.song.artists.join(", ")}</span>`:p}
          </div>
          <span class="device-actions">
            ${N||c.song?o`${V(k?"pause":"play",e(k?"pause":"play"),()=>_e("media_play_pause"))}
                ${V("next",e("next"),()=>_e("media_next_track"))}`:p}
            ${b?o`<button
                  class="btn small"
                  aria-label=${e("group_options")}
                  title=${e("group_options")}
                  aria-expanded=${this._savingGroup===I?"true":"false"}
                  @click=${()=>this._startSaving(I,G)}
                >
                  ${_("more")}
                </button>`:p}
            ${S?p:V("remoteTv",e("control"),()=>this._control(c))}
          </span>
        </div>
        ${b?o`<cloudless-mixtape-fold
              .open=${this._savingGroup===I}
              .content=${()=>o`${this._renderGroupActions(e,b)}${G?this._renderGroupMenu(e,G):this._renderGroupName(e,b)}`}
            ></cloudless-mixtape-fold>`:p}`},Wt=c=>{let b=c.filter(S=>!v(S));return b.length?o`<div class="group-warning" role="status">
        ${_("alert")}<span>${b.length===1?e("group_lost_one",{name:g(b[0])}):e("group_lost",{n:b.length})}</span>
      </div>`:p},Ft=c=>{let b=P.find(I=>I.leader===c[0]?.entity_id);if(!b||!b.added.length&&!b.removed.length)return p;let S=(this._snapshot?.saved_groups??[]).find(I=>I.id===b.group_id);if(!S)return p;let k=I=>{let G=u.get(I);return G?g(G):i.states[I]?.attributes.friendly_name??I},N=[...b.added.map(I=>`+ ${k(I)}`),...b.removed.map(I=>`\u2212 ${k(I)}`)];return o`<div class="group-change">
        <span class="group-change-text">${e("group_changed")}: ${N.join(" \xB7 ")}</span>
        <span class="group-change-actions">
          <button class="pill quiet" @click=${()=>this._groupChange(b.leader,"adopt",S.name)}>
            <span>${e("group_adopt",{name:S.name})}</span>
          </button>
          <button class="pill quiet" @click=${()=>this._groupChange(b.leader,"reset",S.name)}><span>${e("group_reset_button")}</span></button>
        </span>
      </div>`},qe=0,os=()=>{if(!t?.entity_id)return p;if(q){let S=[t,...q.filter(k=>k!==t)];return o`<div class="device-group here-block" role="group" aria-label=${e("group_tag")}>
          ${yt(q[0],q,!0)} ${Ft(q)} ${Wt(q)} ${Bt(q)}
          ${Q(S,k=>k.entity_id,k=>Pe(k,qe++,"top"))}
        </div>`}let c=m(t),b=v(t);return o`<div class="device-group here-block single ${t.entity_id===s?"self":""}">
        ${yt(t,null,!0)}
        <div class="block-name">
          ${_(this._deviceIcon(t),"dev-ic")}${c?.attributes.friendly_name??t.name}${b?p:o` · ${e("state_off")}`}
        </div>
        ${b&&Number.isFinite(Number(c?.attributes.volume_level))?o`<div class="hero-volume">${bt(t)}</div>`:p}
      </div>`},ls=c=>o`<div class="device-group other" role="group" aria-label=${e("group_tag")} data-flip=${"g:"+c[0].entity_id}>
        ${yt(c[0],c,!1)} ${Ft(c)} ${Wt(c)} ${Bt(c)}
        ${Q(c,b=>b.entity_id,b=>Pe(b,qe++,"group",c[0].entity_id))}
      </div>`,jt=d.filter(c=>!T.has(c.entity_id)&&c!==t),ds=jt.filter(c=>c.entity_id===s&&v(c)),Kt=jt.filter(c=>c.entity_id!==s||!v(c)),ps=Kt.filter(v),xt=Kt.filter(c=>!v(c)),wt=new Map;for(let c of ps){let b=this._areaOf(c.entity_id);wt.set(b??"",[...wt.get(b??"")??[],c])}let Zt=[...wt.entries()].map(([c,b])=>({area:c,name:c?i.areas?.[c]?.name??c:e("no_room"),players:b.sort((S,k)=>(r[S.state]??2)-(r[k.state]??2)||g(S).localeCompare(g(k)))})).sort((c,b)=>+!c.area-+!b.area||c.name.localeCompare(b.name)),cs=[q,...R].filter(c=>!!c?.length),hs=new Set(P.map(c=>c.group_id)),us=c=>hs.has(c.id)||cs.some(b=>b.length===c.members.length&&b.every(S=>c.members.includes(S.entity_id))),Qt=(this._snapshot?.saved_groups??[]).filter(c=>!us(c)).sort((c,b)=>(b.last_used??0)-(c.last_used??0)||c.name.localeCompare(b.name));return o`${Qt.length?this._renderSavedGroups(e,Qt):p}
      <div class="devices">
        ${os()} ${Q(ds,c=>c.entity_id,c=>Pe(c,qe++,"free"))}
        ${Q(R,c=>c[0].entity_id,c=>ls(c))}
        ${Q(Zt,c=>c.area||"-",c=>o`${Y().room_headings&&(Zt.length>1||c.area)?o`<h4 class="room-head">${c.name}</h4>`:p}
            ${Q(c.players,b=>b.entity_id,b=>Pe(b,qe++,"free"))}`)}
        ${xt.length?o`<button class="gone-toggle" aria-expanded=${this._goneOpen?"true":"false"} @click=${()=>this._goneOpen=!this._goneOpen}>
                <span>${e("devices_gone",{n:xt.length})}</span>${_("chevron",this._goneOpen?"turn":"")}
              </button>
              <cloudless-mixtape-fold
                .open=${this._goneOpen}
                .content=${()=>o`<div class="devices">${Q(xt,c=>c.entity_id,c=>Pe(c,qe++,"free"))}</div>`}
              ></cloudless-mixtape-fold>`:p}
      </div>`}_deviceIcon(e){let t=this._hass,i=t.states[e.entity_id],s=t.entities?.[e.entity_id],n=s?.device_id?t.devices?.[s.device_id]:void 0,r=String(i?.attributes.device_class??""),d=[e.name,i?.attributes.friendly_name,n?.model,n?.manufacturer,n?.name].filter(Boolean).join(" ").toLowerCase();return r==="tv"||/\b(tv|fernseher|television|bravia|webos|oled|fire ?tv|chromecast)\b/.test(d)?"devTv":r==="receiver"||/\b(avr|receiver|denon|marantz|onkyo|heos)\b/.test(d)?"devReceiver":/\b(web|browser|firefox|chrome|safari|edge)\b/.test(d)?"devWeb":/\b(macbook|laptop|notebook|thinkpad)\b/.test(d)?"devLaptop":/\b(tablet|ipad|fire hd|tab)\b/.test(d)?"devTablet":/\b(pixel|iphone|phone|handy|galaxy)\b/.test(d)?"phone":/\b(echo|alexa|amzn|amazon|nest|google home|homepod)\b/.test(d)?"devSmart":/\b(sendspindroid|android)\b/.test(d)?"phone":/\b(hue|light|licht|lampe)\b/.test(d)?"devLights":/\b(group|gruppe|zone)\b/.test(d)?"devGroup":"devSpeaker"}_areaOf(e){let t=this._hass,i=t.entities?.[e];if(i?.area_id)return i.area_id;let s=i?.device_id?t.devices?.[i.device_id]?.area_id:null;if(s)return s;let n=String(t.states[e]?.attributes.friendly_name??"").toLocaleLowerCase(),r=null,d=0;for(let[u,m]of Object.entries(t.areas??{})){let g=m.name.toLocaleLowerCase();if(g.length<=d)continue;let v=g.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");new RegExp(`(?<![\\p{L}\\p{N}])${v}(?![\\p{L}\\p{N}])`,"u").test(n)&&(r=u,d=g.length)}return r}_showBubble(e){let t=e.parentElement;if(!t)return;window.clearTimeout(t._bubbleTimer),t.style.setProperty("--p",e.value);let i=t.querySelector("output");i&&(i.textContent=`${e.value} %`),t.classList.add("drag")}_hideBubble(e){let t=e.parentElement;t&&(window.clearTimeout(t._bubbleTimer),t._bubbleTimer=window.setTimeout(()=>t.classList.remove("drag"),600))}_startSaving(e,t){this._editMembers=null,this._savingGroup=this._savingGroup===e?null:e,this._groupName="",t&&(this._renameText=t.name)}_keptGroup(e){let t=(this._snapshot?.active_groups??[]).find(s=>s.leader===e[0]?.entity_id);if(t)return(this._snapshot?.saved_groups??[]).find(s=>s.id===t.group_id);let i=new Set(e.map(s=>s.entity_id));return(this._snapshot?.saved_groups??[]).find(s=>s.members.length===i.size&&s.members.every(n=>i.has(n)))}_renderGroupActions(e,t){let i=t[0],s=()=>{if(this._savingGroup=null,(this._snapshot?.active_groups??[]).some(d=>d.leader===i.entity_id)){this._ws({type:"cloudless_mixtape/groups/dissolve",leader:i.entity_id});return}for(let d of t.slice(1))this._unjoin(d.entity_id)},n=async()=>{let d=!!i.rotation;await this._ws(d?{type:"cloudless_mixtape/rotation/stop",player_id:i.player_id}:{type:"cloudless_mixtape/rotation/start",player_id:i.player_id,upcoming:"auto"})&&(this._savingGroup=null,this._showToast({text:e(d?"rotation_stopped":"rotation_started_on",{name:i.name})}))},r=async d=>{await this._ws({type:"cloudless_mixtape/sleep",player_id:i.player_id,minutes:d})&&this._showToast({text:d?e("sleep_set_group",{n:d}):e("sleep_cleared")})};return o`<div class="group-actions">
        <button class="pill" @click=${n}>${_("shuffle")}<span>${e(i.rotation?"rotation_stop":"rotation_start")}</span></button>
        <button class="pill" @click=${s}>${_("linkOff")}<span>${e("dissolve_group")}</span></button>
      </div>
      <div class="group-sleep">
        <span class="group-sleep-label" title=${e("sleep_timer")} aria-label=${e("sleep_timer")}
          >${_("sleep")}${i.sleep_until?o`<cloudless-mixtape-countdown .until=${i.sleep_until}></cloudless-mixtape-countdown>`:p}</span
        >
        ${[15,30,60].map(d=>o`<button class="pill quiet" @click=${()=>r(d)}><span>${e("sleep_minutes",{n:d})}</span></button>`)}
        ${i.sleep_until?o`<button class="pill quiet" @click=${()=>r(0)}><span>${e("off")}</span></button>`:p}
      </div>`}_renderGroupName(e,t){let i=async()=>{let s=this._groupName.trim();!s||!await this._ws({type:"cloudless_mixtape/groups/save",name:s,members:t.map(r=>r.entity_id)})||(this._savingGroup=null,this._showToast({text:e("group_saved",{name:s})}))};return o`<div class="group-name">
      <input
        type="text"
        maxlength="60"
        placeholder=${e("group_name")}
        aria-label=${e("group_name")}
        .value=${this._groupName}
        @input=${s=>this._groupName=s.target.value}
        @keydown=${s=>s.key==="Enter"&&void i()}
      />
      <button class="btn small accept" aria-label=${e("save")} title=${e("save")} ?disabled=${!this._groupName.trim()} @click=${i}>
        ${_("check")}
      </button>
      <button class="btn small" aria-label=${e("cancel")} title=${e("cancel")} @click=${()=>this._savingGroup=null}>${_("close")}</button>
    </div>`}_renderSavedGroups(e,t){let i=t.find(s=>s.id===this._groupMenu);return o`<div class="saved-groups">
        ${Q(t,s=>s.id,s=>o`<span class="saved-group ${s.id===this._groupMenu?"on":""}">
            <button
              class="saved-name"
              title=${e("group_restore_hint")}
              aria-haspopup="menu"
              aria-expanded=${s.id===this._groupMenu?"true":"false"}
              @pointerdown=${n=>this._chipDown(n,s)}
              @pointerup=${()=>window.clearTimeout(this._chipTimer)}
              @pointerleave=${()=>window.clearTimeout(this._chipTimer)}
              @pointercancel=${()=>window.clearTimeout(this._chipTimer)}
              @contextmenu=${n=>{n.preventDefault(),window.clearTimeout(this._chipTimer),!(Date.now()<this._chipPressed)&&(this._chipPressed=Date.now()+600,this._openChipMenu(s,!0))}}
              @click=${()=>{Date.now()<this._chipPressed||this._restoreGroup(s)}}
            >
              ${_("devGroup")}<span>${s.name}</span>
            </button>
          </span>`)}
      </div>
      <cloudless-mixtape-fold
        .open=${!!i}
        .content=${()=>i?this._renderGroupMenu(e,i):p}
      ></cloudless-mixtape-fold>`}_chipDown(e,t){e.button===0&&(window.clearTimeout(this._chipTimer),this._chipTimer=window.setTimeout(()=>{Date.now()<this._chipPressed||(this._chipPressed=Date.now()+600,navigator.vibrate?.(10),this._openChipMenu(t,!0))},450))}_openChipMenu(e,t=!1){this._editMembers=null,this._groupMenu=t||this._groupMenu!==e.id?e.id:null,this._renameText=e.name}_renderGroupMenu(e,t){let i=t.members.map(m=>this._hass?.states[m]?.attributes.friendly_name??m).join(", "),s=async()=>{let m=this._renameText.trim();if(!m||m===t.name)return;await this._ws({type:"cloudless_mixtape/groups/save",group_id:t.id,name:m,members:t.members})&&(this._groupMenu=null,this._savingGroup=null)},n=async()=>{await this._ws({type:"cloudless_mixtape/groups/delete",group_id:t.id})&&(this._groupMenu=null,this._savingGroup=null,this._showToast({text:e("group_deleted",{name:t.name}),undo:()=>void this._ws({type:"cloudless_mixtape/groups/save",group_id:t.id,name:t.name,members:t.members})}))},r=this._editMembers,d=async()=>{if(!r||r.size<2)return;await this._ws({type:"cloudless_mixtape/groups/save",group_id:t.id,name:t.name,members:[...r]})&&(this._editMembers=null,this._showToast({text:e("group_saved",{name:t.name})}))},u=(this._snapshot?.players??[]).filter(m=>m.entity_id&&this._hass?.states[m.entity_id]);return o`<div class="group-menu">
      <p class="sub">${i}</p>
      ${r?o`<div class="member-pick">
            ${u.map(m=>o`<label class="member-option">
                <input
                  type="checkbox"
                  .checked=${r.has(m.entity_id)}
                  @change=${g=>{let v=new Set(r);g.target.checked?v.add(m.entity_id):v.delete(m.entity_id),this._editMembers=v}}
                />
                ${_(this._deviceIcon(m),"dev-ic")}<span>${this._hass?.states[m.entity_id]?.attributes.friendly_name??m.name}</span>
              </label>`)}
            <div class="group-name">
              <button class="pill primary" ?disabled=${r.size<2} @click=${d}><span>${e("save")}</span></button>
              <button class="pill quiet" @click=${()=>this._editMembers=null}><span>${e("cancel")}</span></button>
            </div>
          </div>`:o`<button class="pill quiet edit-members" @click=${()=>this._editMembers=new Set(t.members)}>
            ${_("devGroup")}<span>${e("edit_members")}</span>
          </button>`}
      <div class="group-name">
        <input
          type="text"
          maxlength="60"
          aria-label=${e("group_name")}
          .value=${this._renameText}
          @input=${m=>this._renameText=m.target.value}
          @keydown=${m=>m.key==="Enter"&&void s()}
        />
        <button
          class="btn small accept"
          aria-label=${e("rename")}
          title=${e("rename")}
          ?disabled=${!this._renameText.trim()||this._renameText.trim()===t.name}
          @click=${s}
        >
          ${_("check")}
        </button>
        <button class="btn small danger" aria-label=${e("delete")} title=${e("delete")} @click=${n}>${_("trash")}</button>
      </div>
    </div>`}async _restoreGroup(e){let t=$(this._hass);await this._ws({type:"cloudless_mixtape/groups/activate",group_id:e.id})&&this._showToast({text:t("group_restored",{name:e.name})})}async _groupChange(e,t,i){let s=$(this._hass);await this._ws({type:`cloudless_mixtape/groups/${t}`,leader:e})&&this._showToast({text:s(t==="adopt"?"group_adopted":"group_reset",{name:i})})}_control(e){this._remote=e.entity_id===this._ownEntityId?null:e.entity_id,this._queue=null,this._queueKey="",this._selected=null}_join(e,t){this._hass?.callService("media_player","join",{entity_id:e,group_members:[t]}).catch(i=>this._fail(i))}_unjoin(e){this._hass?.callService("media_player","unjoin",{entity_id:e}).catch(t=>this._fail(t))}async _bringHere(e,t){await this._ws({type:"cloudless_mixtape/transfer",source_player_id:e.player_id,player_id:t.player_id})&&this._showToast({text:$(this._hass)("brought_here",{name:e.name})})}_renderRow(e,t,i,s=0,n){let r=this._snapshot?.settings,d=r?.rating_mode==="stars",u=i&&this._wideList,m=i&&!u&&this._selected===t.item_id,g=d?t.rating!==null?o`<span class="mark">${_("star")}${(t.rating/20).toLocaleString(this._hass?.language)}</span>`:p:t.favorite?o`<span class="mark">${_("heart")}</span>`:p,v=o`<button
      class="q-main"
      ?disabled=${!!n}
      aria-expanded=${i&&!u&&!n?m?"true":"false":p}
      @click=${()=>{n||(i?u?this._openSheet({kind:"item",item:as(t),queueItemId:t.item_id}):this._selected=m?null:t.item_id:this._open("queue"))}}
    >
        ${t.image?o`<img class="q-art" src=${t.image} alt="" loading="lazy" draggable="false" />`:o`<span class="q-art">${_("music")}</span>`}
        <span class="q-text">
          <span class="q-title">${t.title}</span>
          <span class="q-artist">${t.artists.join(", ")}</span>
        </span>
        ${g}
        <span class="q-time">${t.duration?te(t.duration):""}</span>
    </button>`;if(!i)return o`<div class="q-row mx-row-in" style="--i:${s}" data-flip=${t.item_id}>${v}</div>`;let y=this._queueSwipe(e),w=!!r&&!!(t.song_id||t.uri),L=!!n&&!n.restoring,M=o`<button
      class="btn small"
      aria-label=${e("more_actions")}
      title=${e("more_actions")}
      @click=${()=>this._openSheet({kind:"item",item:as(t),queueItemId:t.item_id})}
    >
      ${_("more")}
    </button>`;return o`<cloudless-mixtape-swipe
      class="q-row mx-row-in ${m?"open":""}"
      style="--i:${s}"
      data-flip=${this._aliases.get(t.item_id)??t.item_id}
      data-item=${t.item_id}
      ?disabled=${!!n}
      .removed=${L}
      .removedText=${e("removed_mark")}
      .undoText=${e("undo")}
      .undoable=${!!n?.undo}
      .longPress=${!n}
      .start=${y.start}
      .end=${y.end}
      @mx-swipe=${T=>void this._queueAction(T.detail.id,t,T.detail.row)}
      @mx-undo=${()=>void this._undoGhost(t.item_id)}
      @mx-longpress=${T=>this._dragFrom(T.detail.row,T.detail.pointerId,T.detail.y)}
    >
      <div class="q-line">
        ${v}
        ${u&&!n?o`<span class="q-inline">
              <button class="btn small" aria-label=${e("play_next")} title=${e("play_next")} @click=${()=>this._queueAction("next",t)}>
                ${_("playNext")}
              </button>
              <button class="btn small" aria-label=${e("remove")} title=${e("remove")} @click=${()=>this._queueAction("remove",t)}>${_("trash")}</button>
              ${w?this._rateButton(e,t,!0):p} ${M}
            </span>`:p}
        ${n?p:o`<span
              class="q-grip"
              data-noswipe
              aria-hidden="true"
              title=${e("drag_row")}
              @pointerdown=${T=>this._grip(T)}
              @click=${T=>T.stopPropagation()}
            >
              ${_("drag")}
            </span>`}
      </div>
      ${u||n?p:o`<cloudless-mixtape-fold
            data-noswipe
            .open=${m}
            .content=${()=>o`<div class="q-actions">
              ${w?this._rateButton(e,t,!1):o`<span></span>`}
              <span class="q-buttons">
                <button class="btn small" aria-label=${e("play_now")} title=${e("play_now")} @click=${()=>this._queueAction("play",t)}>${_("play")}</button>
                <button class="btn small" aria-label=${e("play_next")} title=${e("play_next")} @click=${()=>this._queueAction("next",t)}>
                  ${_("playNext")}
                </button>
                <button class="btn small" aria-label=${e("remove")} title=${e("remove")} @click=${()=>this._queueAction("remove",t)}>${_("trash")}</button>
                ${M}
              </span>
            </div>`}
          ></cloudless-mixtape-fold>`}
    </cloudless-mixtape-swipe>`}_rateButton(e,t,i){let s=this._snapshot?.settings.rating_mode==="stars",n=s?t.rating!==null:t.favorite,r=_(s?n?"star":"starOutline":n?"heart":"heartOutline"),d={song_id:t.song_id,uri:t.uri,title:t.title,artists:t.artists,image:t.image,rating:t.rating,favorite:t.favorite},u=e("rate_song",{title:t.title}),m=()=>this._openSheet({kind:"rate",target:d});return i?o`<button class="btn small ${n?"rated":""}" aria-label=${u} title=${e("rate")} @click=${m}>${r}</button>`:o`<button class="rate-btn ${n?"rated":""}" aria-label=${u} @click=${m}>
      ${r}<span>${s&&n?(t.rating/20).toLocaleString(this._hass?.language):e("rate")}</span>
    </button>`}_queueSwipe(e){let t=this._hass?.language??"";return this._swipeCache?.language!==t&&(this._swipeCache={language:t,start:[{id:"next",label:e("play_next"),icon:"playNext",tone:"accent"},{id:"play",label:e("play_now"),icon:"play",tone:"muted"}],end:[{id:"remove",label:e("remove"),icon:"trash",tone:"danger",leaves:!0}]}),this._swipeCache}_renderSkeleton(e=6){return o`<div class="queue" aria-busy="true">
      ${Array.from({length:e},()=>o`<div class="skeleton"><i></i><span><b></b><b></b></span></div>`)}
    </div>`}_rowOf(e){return[...this.renderRoot.querySelectorAll("cloudless-mixtape-swipe")].find(t=>t.dataset.item===e)??null}_currentSong(e){let t=e?.song;if(!t||!this._snapshot)return null;let i=this._songOverride;return i&&i.uri===t.uri?{...t,rating:i.rating,favorite:i.favorite}:t}_media(e,t={}){let i=this._entityId;!i||!this._hass||this._hass.callService("media_player",e,{entity_id:i,...t}).catch(s=>this._fail(s))}_playPause(e){this._playOverride=!e,window.clearTimeout(this._playTimer),this._playTimer=window.setTimeout(()=>this._playOverride=null,2500),this._media(e?"media_pause":"media_play")}_mute(e){this._media("volume_mute",{is_volume_muted:e})}_volumeInput(e){window.clearTimeout(this._volumeTimer);let t=Number(e.target.value)/100;this._volumeOverride=t,Date.now()-this._volumeSentAt>=dn&&(this._volumeSentAt=Date.now(),this._media("volume_set",{volume_level:t}))}_volumeChange(e){let t=Number(e.target.value)/100;this._media("volume_set",{volume_level:t}),window.clearTimeout(this._volumeTimer),this._volumeTimer=window.setTimeout(()=>this._volumeOverride=null,1500)}_swipeStart(e){this._swipe={x:e.clientX,y:e.clientY}}_swipeEnd(e){let t=this._swipe;if(this._swipe=null,!t)return;let i=e.clientX-t.x,s=e.clientY-t.y;Math.abs(i)>=ln&&Math.abs(i)>Math.abs(s)*1.5?this.config.swipe!==!1&&this._media(i<0?"media_next_track":"media_previous_track"):Math.abs(i)<8&&Math.abs(s)<8&&!this.dialog&&this._tier!=="large"&&this._open("queue")}_pressStart(){this._pressCancel();let e={long:!1,timer:window.setTimeout(()=>{e.long=!0,this._open("mix")},on)};this._press=e}_pressEnd(){let e=this._press;this._pressCancel(),e&&!e.long&&this._toggleRotation()}_pressCancel(){this._press&&window.clearTimeout(this._press.timer),this._press=null}async _toggleRotation(){let e=this._player;e&&(e.rotation?await this._ws({type:"cloudless_mixtape/rotation/stop",player_id:e.player_id}):await this._startRotation(e,{type:"cloudless_mixtape/rotation/start",player_id:e.player_id}))}async _startPreset(e){let t=this._player;if(!t)return;let i={type:"cloudless_mixtape/rotation/start",player_id:t.player_id,preset:e};t.rotation?await this._ws(i):await this._startRotation(t,i)}async _startRotation(e,t){let i=this._hass?await vt(this._hass,e):0;if(!i){await this._ws(t);return}let s=$(this._hass),n=r=>void this._ws({...t,upcoming:r});this._showToast({text:s("waiting_question",{n:i}),actions:[{label:s("replace"),run:()=>n("replace"),primary:!0},{label:s("start_after"),run:()=>n("keep")},{label:s("cancel"),run:()=>{}}]})}async _rate(e,t,i,s,n=!1){let r=$(this._hass),d=e.rating!==void 0,u=d?{type:"cloudless_mixtape/rate",...t,rating:e.rating}:{type:"cloudless_mixtape/favorite",...t,favorite:e.favorite},m={uri:i.uri,rating:d?e.rating:i.rating,favorite:d?i.favorite:e.favorite};s?this._songOverride=m:this._patchQueue(i.uri,m),this._patchRateSheet(i.uri,m);let g=await this._ws(u);if(s&&(this._songOverride=null),!g||g===!0){s||this._patchQueue(i.uri,i),this._patchRateSheet(i.uri,i);return}let v={rating:g.rating,favorite:!!g.favorite};if(this._patchQueue(i.uri,{...v,song_id:g.song_id}),this._patchRateSheet(i.uri,{...v,song_id:g.song_id}),this._library()?.patchSong(i.uri,{...v,song_id:g.song_id}),n)return;let y=()=>void this._rate(d?{rating:i.rating}:{favorite:i.favorite},{song_id:g.song_id},{uri:i.uri,...v},s,!0),w;d?e.rating===null?w=r("rated_none"):e.rating===20?w=r("rated_star"):w=r("rated_stars",{n:(e.rating/20).toLocaleString(this._hass?.language)}):w=r(e.favorite?"favorite_on":"favorite_off"),this._showToast({text:w,undo:y})}_patchRateSheet(e,t){let i=this._sheet;i?.kind==="rate"&&i.target.uri===e&&(this._sheet={kind:"rate",target:{...i.target,...t}})}_library(){return this.renderRoot.querySelector("cloudless-mixtape-library")}_bumpQueue(){Ci(this.renderRoot.querySelector('.tabs [data-tab="queue"]')??this.renderRoot.querySelector(".next-up"))}_patchQueue(e,t){!this._queue||!e||(this._queue={...this._queue,items:this._queue.items.map(i=>i.uri===e?{...i,...t}:i)})}async _queueAction(e,t,i){if(e==="remove")return this._removeQueued(t,i);let s=this._player;if(!s)return;let n=$(this._hass);await this._ws({type:`cloudless_mixtape/queue/${e}`,player_id:s.player_id,item_id:t.item_id})&&(this._selected=null,window.setTimeout(()=>ut(this._rowOf(t.item_id)),320*O(this)),e==="next"&&this._showToast({text:n("moved_next",{title:t.title})}))}async _removeQueued(e,t){let i=this._player;if(!i||this._ghosts.has(e.item_id))return;let s=this._queue?.items??[],n=s.findIndex(g=>g.item_id===e.item_id),r=n>0?s[n-1].item_id:null;if(t||await this._rowOf(e.item_id)?.flyOut(-1),this._selected=null,this._setGhost(e.item_id,{item:e,prev:r,index:Math.max(n,0),restoring:!1}),!await this._ws({type:"cloudless_mixtape/queue/remove",player_id:i.player_id,item_id:e.item_id})){this._dropGhost(e.item_id);return}let u=e.uri&&n>=0?async()=>!!await this._ws({type:"cloudless_mixtape/queue/add",player_id:i.player_id,uris:[e.uri],position:n}):void 0,m=this._ghosts.get(e.item_id);m&&this._setGhost(e.item_id,{...m,undo:u}),this._ghostTimers.set(e.item_id,window.setTimeout(()=>void this._vanishGhost(e.item_id),ts))}_setGhost(e,t){let i=new Map(this._ghosts);i.set(e,t),this._ghosts=i}_dropGhost(e){if(window.clearTimeout(this._ghostTimers.get(e)),this._ghostTimers.delete(e),!this._ghosts.has(e))return;let t=new Map(this._ghosts);t.delete(e),this._ghosts=t}async _vanishGhost(e){let t=this._ghosts.get(e);if(!t||t.restoring)return;let i=this._rowOf(e);i?.isConnected&&await i.vanish(),this._dropGhost(e)}async _undoGhost(e){let t=this._ghosts.get(e);if(!t?.undo||t.restoring)return;if(window.clearTimeout(this._ghostTimers.get(e)),this._setGhost(e,{...t,restoring:!0}),!await t.undo()){let s=this._ghosts.get(e);s&&this._setGhost(e,{...s,restoring:!1}),this._ghostTimers.set(e,window.setTimeout(()=>void this._vanishGhost(e),ts));return}this._ghostTimers.set(e,window.setTimeout(()=>this._dropGhost(e),4e3))}_settleGhosts(e,t){let i=[...this._ghosts.entries()].filter(([,r])=>r.restoring);if(!i.length)return;let s=new Set(e?.items.map(r=>r.item_id)??[]),n=t.items.filter(r=>!s.has(r.item_id));for(let[r,d]of i){let u=n.find(m=>m.uri===d.item.uri&&!this._aliases.has(m.item_id));u&&(this._aliases.set(u.item_id,this._aliases.get(r)??r),this._dropGhost(r))}}_grip(e){if(e.pointerType==="mouse"&&e.button!==0)return;let t=e.currentTarget.closest("cloudless-mixtape-swipe");t&&(e.preventDefault(),e.stopPropagation(),this._dragFrom(t,e.pointerId,e.clientY))}_queueRows(){return[...this.renderRoot.querySelectorAll(".queue cloudless-mixtape-swipe.q-row:not([removed])")]}_dragFrom(e,t,i){!this._queue||!this._player||(this._selected=null,Yi({scroller:()=>this.renderRoot.querySelector(".panel-body"),rows:()=>this._queueRows(),drop:(s,n,r)=>{let d=this._queueRows().map(u=>u.dataset.item);this._moveQueued(s.dataset.item,d,n,r)},hover:(s,n,r)=>{let d=this._queue?.items.find(m=>m.item_id===s.dataset.item),u=!!this._player?.rotation&&!!d?.auto&&r<n;u?s.dataset.becomes=$(this._hass)("queue_yours"):delete s.dataset.becomes,this.renderRoot.querySelector(".queue h3.yours")?.classList.toggle("drop-target",u)},end:()=>{delete e.dataset.becomes,this.renderRoot.querySelector(".queue h3.yours")?.classList.remove("drop-target")}},e,t,i))}_moveBy(e,t){let i=this._queueRows().map(r=>r.dataset.item),s=i.indexOf(e),n=s+t;s<0||n<0||n>=i.length||this._moveQueued(e,i,s,n)}async _moveQueued(e,t,i,s){let n=this._queue,r=this._player;if(!n||!r)return;let d=[...t];d.splice(s,0,...d.splice(i,1));let u=new Map(n.items.map(P=>[P.item_id,P])),m=u.get(e);if(!m)return;let g=!!r.rotation&&m.auto&&s<i;if(g){d.splice(d.indexOf(e),1);let P=d.filter(H=>u.get(H)&&!u.get(H).auto).length;d.splice(P,0,e)}let v=g?{...m,auto:!1}:m,y=d.map(P=>P===e?v:u.get(P)).filter(P=>!!P),w=n.items.filter(P=>!d.includes(P.item_id)),L=[...y,...w],M=L.findIndex(P=>P.item_id===e);this._flipBefore=Le(this.renderRoot.querySelector(".queue, .below")),this._queue={...n,items:L},!await this._ws({type:"cloudless_mixtape/queue/move",player_id:r.player_id,item_id:e,position:M})&&this._queue?.items===L&&(this._flipBefore=Le(this.renderRoot.querySelector(".queue, .below")),this._queue=n)}async _ws(e){if(this._hass)try{return await this._hass.callWS(e)??!0}catch(t){this._fail(t);return}}_fail(e){this._showToast({text:$(this._hass)("failed",{detail:e?.message??String(e)})})}_onToast(e){e.stopPropagation(),this._showToast(e.detail)}_showToast(e){this._toast=e,this._toastOut=!1,this._toastId+=1,window.clearTimeout(this._toastTimer),this._toastTimer=window.setTimeout(()=>this._hideToast(),e.actions?rn:an)}_answer(e){this._hideToast(),e()}_hideToast(){let e=this._toast;e&&(this._toastOut=!0,window.clearTimeout(this._toastTimer),this._toastTimer=window.setTimeout(()=>{this._toast===e&&(this._toast=null,this._toastOut=!1)},200*O(this)))}_artLoaded(e){e.target.classList.add("loaded");let t=this._artPrev;t&&window.setTimeout(()=>{this._artPrev===t&&(this._artPrev="",this.requestUpdate())},600*O(this)+20)}_undo(){let e=this._toast?.undo;this._hideToast(),e?.()}_toggleLyrics(){this._lyricsOn=!this._lyricsOn,he(is,this._lyricsOn?"1":"0")}_trackPause(e){let t=!!e&&e.state!=="playing"&&!!e.attributes.media_title,i=`${e?.entity_id}|${e?.attributes.media_title}`;if(!t){this._pausedAt=null,this._suggestHidden=!1,window.clearTimeout(this._pauseTimer);return}(this._pausedAt===null||i!==this._pauseKey)&&(this._pausedAt=Date.now(),this._pauseKey=i,window.clearTimeout(this._pauseTimer),this._pauseTimer=window.setTimeout(()=>this.requestUpdate(),this._pauseDelay+50))}get _pauseDelay(){return Math.max(0,Number(this.config.pause_delay??3))*1e3}_suggesting(e,t,i){return!t||i||!e||this._suggestHidden||this.config.pause_view==="none"||this._tier==="mini"||this._tier==="icon"||this._lyricsOn||this._pausedAt===null||Date.now()-this._pausedAt<this._pauseDelay?!1:(this._loadRecent(),!!this._recent?.length)}_loadRecent(){if(this._recentLoading||!this._hass)return;let e=this._recent?.length?5*6e4:3e4;this._recentAt&&Date.now()-this._recentAt<e||(this._recentLoading=!0,gt(this._hass).then(t=>{this._recent=t,this._recentAt=Date.now(),this._recentLoading=!1}))}_renderTiles(e){this._loadRecent();let t=(this._recent??[]).slice(0,e);return t.length?o`<div class="tiles">
      ${t.map(i=>o`<button class="tile" title=${i.title} @click=${()=>this._playItem(i)}>
            ${i.image?o`<img src=${i.image} alt="" loading="lazy" />`:o`<span class="tile-art">${_("music")}</span>`}
            <span class="tile-name">${i.title}</span>
          </button>`)}
    </div>`:p}_renderSuggestions(e){return o`<div class="suggest" role="dialog" aria-label=${e("suggestions")}>
      <div class="suggest-head">
        <span>${e("suggestions")}</span>
        <button class="btn ghost" aria-label=${e("close")} @click=${()=>this._suggestHidden=!0}>${_("close")}</button>
      </div>
      ${this._renderTiles(12)}
    </div>`}async _playItem(e){let t=this._player;if(!t)return;this._suggestHidden=!0,await this._ws({type:"cloudless_mixtape/queue/add",player_id:t.player_id,uris:[e.uri],mode:"play"})&&this._showToast({text:$(this._hass)("playing_now",{title:e.title})})}_openSheet(e){window.clearTimeout(this._sheetTimer),this._sheetOut=!1,this._sheet=e,this._sheetData=null,this._naming=!1,e.kind==="playlists"&&this._ws({type:"cloudless_mixtape/library/playlists"}).then(t=>{this._sheet===e&&(this._sheetData=Array.isArray(t)?t:[])})}_closeSheet(){let e=this._sheet;!e||this._sheetOut||(this._sheetOut=!0,window.clearTimeout(this._sheetTimer),this._sheetTimer=window.setTimeout(()=>{this._sheet===e&&this._sheetOut&&(this._sheet=null,this._sheetData=null),this._sheetOut=!1},230*O(this)))}_renderSheet(e,t){let i=this._sheet,s="",n=p;if(i.kind==="menu")s=this._entity?.attributes.media_title??e("more_actions"),n=this._renderMenu(e,t);else if(i.kind==="sleep"){s=e("sleep_timer");let r=t?.sleep_until?Math.max(0,t.sleep_until-Date.now()/1e3):0;n=o`${r?o`<p class="sub">${e("sleep_left",{time:te(r)})}</p>`:p}
        <div class="chips">
          ${cn.map(d=>o`<button class="pill" @click=${()=>this._sleep(d)}><span>${e("sleep_minutes",{n:d})}</span></button>`)}
          ${r?o`<button class="pill quiet" @click=${()=>this._sleep(0)}><span>${e("sleep_off")}</span></button>`:p}
        </div>`}else if(i.kind==="playlists"){s=e("add_playlist");let r=this._sheetData;n=o`<div class="sheet-list">
          <button class="sheet-item ${this._naming?"on":""}" @click=${()=>this._naming=!this._naming}>
            ${_("playlistAdd")}<span>${e("new_playlist")}</span>
          </button>
          <cloudless-mixtape-fold
            .open=${this._naming}
            .content=${()=>o`<form class="name-row" @submit=${d=>this._createPlaylist(d,i.uris,i.title)}>
              <input type="text" name="name" maxlength="80" required placeholder=${e("playlist_name")} aria-label=${e("playlist_name")} />
              <button class="pill primary">${e("create")}</button>
            </form>`}
          ></cloudless-mixtape-fold>
          ${r?r.length?r.map((d,u)=>o`<button class="sheet-item mx-row-in" style="--i:${u}" @click=${()=>this._addToPlaylist(d,i.uris)}>
                      ${_("queue")}<span>${d.title}</span>
                    </button>`):o`<p class="sub">${e("no_playlists")}</p>`:o`<div class="skeleton"><i></i><span><b></b><b></b></span></div>`}
        </div>`}else if(i.kind==="device"){s=e("play_on");let r=(this._snapshot?.players??[]).filter(d=>d.entity_id&&d.available&&d.player_id!==t?.player_id);n=o`<p class="sub">${i.title}</p>
        <div class="sheet-list">
          ${r.map(d=>o`<div class="sheet-device">
                <span>${this._hass?.states[d.entity_id]?.attributes.friendly_name??d.name}</span>
                <span class="chips">
                  <button class="pill primary" @click=${()=>this._playOn(d,i.uri,i.title,"play")}><span>${e("play_now")}</span></button>
                  <button class="pill" @click=${()=>this._playOn(d,i.uri,i.title,"next")}><span>${e("play_next")}</span></button>
                  <button class="pill" @click=${()=>this._playOn(d,i.uri,i.title,"end")}><span>${e("add_end")}</span></button>
                </span>
              </div>`)}
          ${r.length?p:o`<p class="sub">${e("no_devices")}</p>`}
        </div>`}else if(i.kind==="explain")s=e("why"),n=this._renderExplain(e,i.title,i.data);else if(i.kind==="radio"){s=e("radio");let r=Y().radio_source;n=o`<p class="sub">${e("radio_like",{title:i.title})}</p>
        <div class="radio-source">
          <span>${e("radio_source")}</span>
          <div class="segmented">
            ${["library","catalog"].map(d=>o`<button class=${r===d?"on":""} @click=${()=>(ue("radio_source",d),this.requestUpdate())}>
                  ${e(d==="library"?"radio_library":"radio_catalog")}
                </button>`)}
          </div>
        </div>
        <div class="radio-when">
          <button class="pill primary" @click=${()=>this._startRadio(i.uri,i.title,"play")}>${_("play")}<span>${e("radio_now")}</span></button>
          <button class="pill" @click=${()=>this._startRadio(i.uri,i.title,"next")}>${_("playNext")}<span>${e("play_next")}</span></button>
          <button class="pill" @click=${()=>this._startRadio(i.uri,i.title,"end")}>${_("addEnd")}<span>${e("later")}</span></button>
        </div>`}else if(i.kind==="rate"){let r=i.target,d=this._snapshot?.settings;s=e("rate"),n=o`<div class="rate-sheet">
        ${r.image?o`<img class="rate-art" src=${r.image} alt="" draggable="false" />`:o`<span class="rate-art">${_("music")}</span>`}
        <div class="rate-text">
          <b>${r.title}</b>
          <span class="sub">${r.artists.join(", ")}</span>
        </div>
        ${d?o`<cloudless-mixtape-rating
              class="rate-big"
              .mode=${d.rating_mode}
              .rating=${r.rating}
              .favorite=${r.favorite}
              .halfStars=${d.half_stars}
              .label=${e(d.rating_mode==="stars"?"rate":"favorite")}
              @rate=${u=>this._rate(u.detail,r.song_id?{song_id:r.song_id}:{uri:r.uri},r,!1)}
            ></cloudless-mixtape-rating>`:p}
      </div>`}else if(i.kind==="item"){let r=i.item,d=this._queue?.items.find(u=>u.item_id===i.queueItemId);s=r.title,n=o`<div class="sheet-list">
        ${t&&d?o`<button class="sheet-item" @click=${()=>(this._closeSheet(),this._queueAction("play",d))}>${_("play")}<span>${e("play_now")}</span></button>
              <button class="sheet-item" @click=${()=>(this._closeSheet(),this._queueAction("next",d))}>${_("playNext")}<span>${e("play_next")}</span></button>
              <button class="sheet-item" @click=${()=>(this._closeSheet(),this._queueAction("remove",d))}>${_("trash")}<span>${e("remove")}</span></button>
              ${this._renderMoveItems(e,d)}
              ${t.rotation&&d.auto&&d.song_id?o`<button class="sheet-item" @click=${()=>this._why(d.song_id,d.title)}>${_("help")}<span>${e("why")}</span></button>`:p}`:t?o`<button class="sheet-item" @click=${()=>this._queueUri(r,"play")}>${_("play")}<span>${e("play_now")}</span></button>
                <button class="sheet-item" @click=${()=>this._queueUri(r,"next")}>${_("playNext")}<span>${e("play_next")}</span></button>
                <button class="sheet-item" @click=${()=>this._queueUri(r,"end")}>${_("addEnd")}<span>${e("add_end")}</span></button>`:p}
        ${r.in_library?p:o`<button class="sheet-item" @click=${()=>this._addToLibrary(r.uri,r.title)}>${_("libAdd")}<span>${e("add_library")}</span></button>`}
        ${r.media_type==="track"?o`<button class="sheet-item" @click=${()=>this._openSheet({kind:"playlists",uris:[r.uri],title:r.title})}>
              ${_("queue")}<span>${e("add_playlist")}</span>
            </button>`:p}
        <button class="sheet-item" @click=${()=>this._openSheet({kind:"device",uri:r.uri,title:r.title})}>
          ${_("speakers")}<span>${e("play_on")}</span>
        </button>
        ${r.media_type==="track"&&t?o`<button class="sheet-item" @click=${()=>this._radio(r.uri,r.title)}>${_("radio")}<span>${e("radio")}</span></button>`:p}
      </div>`}return o`<div class="sheet-wrap ${this._sheetOut?"out":""}" @click=${this._closeSheet}>
      <div class="sheet" role="dialog" aria-label=${s} @click=${r=>r.stopPropagation()}>
        <div class="sheet-head">
          <b>${s}</b>
          <button class="btn small" aria-label=${e("close")} @click=${this._closeSheet}>${_("close")}</button>
        </div>
        ${ee(i.kind,o`<div class="sheet-body mx-fade-in">${n}</div>`)}
      </div>
    </div>`}_renderMoveItems(e,t){let i=this._queueRows().map(n=>n.dataset.item),s=i.indexOf(t.item_id);return s<0?p:o`${s>0?o`<button class="sheet-item" @click=${()=>(this._closeSheet(),this._moveBy(t.item_id,-1))}>
          ${_("arrowUp")}<span>${e("move_up")}</span>
        </button>`:p}
    ${s<i.length-1?o`<button class="sheet-item" @click=${()=>(this._closeSheet(),this._moveBy(t.item_id,1))}>
          ${_("arrowDown")}<span>${e("move_down")}</span>
        </button>`:p}`}_renderMenu(e,t){let i=this._entity,s=this._currentSong(t),n=Number(i?.attributes.supported_features??0),r=String(i?.attributes.repeat??"off"),d=t?.sleep_until?Math.max(0,t.sleep_until-Date.now()/1e3):0,u=i?.attributes.media_title??"";return o`<div class="sheet-list">
      <button class="sheet-item ${this._lyricsOn?"on":""}" @click=${()=>(this._toggleLyrics(),this._closeSheet())}>
        ${_("quote")}<span>${e("lyrics")}</span>
      </button>
      ${t?o`<button class="sheet-item" @click=${()=>this._openSheet({kind:"sleep"})}>
            ${_("sleep")}<span>${e("sleep_timer")}</span>${d?o`<em>${te(d)}</em>`:p}
          </button>`:p}
      ${t&&s?.uri?o`<button class="sheet-item" @click=${()=>this._radio(s.uri,u)}>${_("radio")}<span>${e("radio")}</span></button>`:p}
      ${t?.rotation&&s?.song_id?o`<button class="sheet-item" @click=${()=>this._why(s.song_id,u)}>${_("help")}<span>${e("why")}</span></button>`:p}
      ${s&&!s.in_library&&s.uri?o`<button class="sheet-item" @click=${()=>this._addToLibrary(s.uri,u)}>${_("libAdd")}<span>${e("add_library")}</span></button>`:p}
      ${s?.uri?o`<button class="sheet-item" @click=${()=>this._openSheet({kind:"playlists",uris:[s.uri],title:u})}>
            ${_("queue")}<span>${e("add_playlist")}</span>
          </button>`:p}
      ${n&un&&!t?.rotation?o`<button
            class="sheet-item ${i?.attributes.shuffle?"on":""}"
            @click=${()=>this._media("shuffle_set",{shuffle:!i?.attributes.shuffle})}
          >
            ${_("shuffle")}<span>${e("ma_shuffle")}</span>
          </button>`:p}
      ${n&mn?o`<button
            class="sheet-item ${r!=="off"?"on":""}"
            @click=${()=>this._media("repeat_set",{repeat:r==="off"?"all":r==="all"?"one":"off"})}
          >
            ${_(r==="one"?"repeatOnce":"repeat")}<span>${e(`repeat_${r==="one"?"one":r==="all"?"all":"off"}`)}</span>
          </button>`:p}
      ${!this.dialog&&!this.page&&this._tier!=="large"?o`<button class="sheet-item" @click=${()=>(this._closeSheet(),this._open("queue"))}>${_("expand")}<span>${e("open_player")}</span></button>`:p}
    </div>`}_renderExplain(e,t,i){if(!i)return o`<p class="sub">${e("loading")}</p>`;if(i.excluded||!i.share)return o`<p class="sub">${t}</p><p>${e("why_excluded")}</p>`;let s=this._hass?.language??"en",n=(m,g=2)=>m.toLocaleString(s,{maximumFractionDigits:g}),r=dt(e,i.interval_days),u=this._snapshot?.settings.rating_mode==="stars"?i.rating===null||i.rating===void 0?"\u2013":`${n((i.rating??0)/20,1)} \u2605`:i.favorite?"\u2665":"\u2013";return o`<p class="sub">${t}</p>
      <div class="why">
        ${r?o`<b class="why-big">${e("why_interval",{when:r})}</b>`:p}
        <span>${e("why_relative",{n:n(i.relative??1,1)})}</span>
        <span class="sub">${e("why_rank",{rank:(i.rank??0).toLocaleString(s),songs:i.songs.toLocaleString(s)})}</span>
        <div class="why-factors">
          <span>${e("why_rating")}</span><span>${u}</span><b>${e("why_factor",{n:n(i.rating_factor??1)})}</b>
          <span>${e("why_age")}</span><span>${e("why_age_days",{n:we(i.age_days??0,s)})}</span><b>${e("why_factor",{n:n(i.age_factor??1)})}</b>
          ${i.skip_factor!==null&&i.skip_factor!==void 0?o`<span>${e("why_skips")}</span><span>${i.skipped_plays??0}</span><b>${e("why_factor",{n:n(i.skip_factor)})}</b>`:p}
        </div>
        <span class="sub">${e("why_plays",{done:i.completed_plays??0,skipped:i.skipped_plays??0})}</span>
      </div>`}async _why(e,t){let i=this._player;if(!i)return;let s={kind:"explain",title:t,data:null};this._openSheet(s);let n=await this._ws({type:"cloudless_mixtape/rotation/explain",song_id:e,player_id:i.player_id});this._sheet===s&&n&&n!==!0?this._sheet={...s,data:n}:this._sheet===s&&this._closeSheet()}async _sleep(e){let t=this._player;if(!t)return;let i=$(this._hass);await this._ws({type:"cloudless_mixtape/sleep",player_id:t.player_id,minutes:e})&&(this._closeSheet(),this._showToast({text:e?i("sleep_set",{n:e}):i("sleep_cleared")}))}_radio(e,t){this._player&&this._openSheet({kind:"radio",uri:e,title:t})}async _startRadio(e,t,i){let s=this._player;if(!s)return;let n=$(this._hass);this._closeSheet();let r=Y().radio_source,d=await this._ws({type:"cloudless_mixtape/radio",player_id:s.player_id,uri:e,mode:i,source:r});if(!d)return;let u=d===!0?void 0:d.added,m=d===!0?[]:d.item_ids??[];if(u===0){this._showToast({text:n("radio_none")});return}this._bumpQueue();let g=m.length?async()=>{for(let y of m)if(!await this._ws({type:"cloudless_mixtape/queue/remove",player_id:s.player_id,item_id:y}))return;this._showToast({text:n("radio_removed")})}:void 0,v=u??m.length;this._showToast({text:v?n(i==="play"?"radio_playing":"radio_queued",{n:v}):n("radio_started",{title:t}),undo:g})}async _queueUri(e,t,i=!1){let s=this._player;if(!s)return;let n=$(this._hass);if(this._closeSheet(),t==="play"&&!i&&this._entity?.state==="playing"){this._showToast({text:n("replace_question"),actions:[{label:n("replace"),run:()=>void this._queueUri(e,"play",!0),primary:!0},{label:n("rather_next"),run:()=>void this._queueUri(e,"next")},{label:n("cancel"),run:()=>{}}]});return}await this._enqueue(s,e.uri,e.title,t)}async _enqueue(e,t,i,s,n=""){let r=$(this._hass),d=await this._ws({type:"cloudless_mixtape/queue/add",player_id:e.player_id,uris:[t],mode:s});if(!d)return;e.player_id===this._player?.player_id&&this._bumpQueue();let u=d===!0?[]:d.item_ids??[],m=s!=="play"&&u.length?async()=>{for(let v of u)if(!await this._ws({type:"cloudless_mixtape/queue/remove",player_id:e.player_id,item_id:v}))return;this._showToast({text:r("removed",{title:i})})}:void 0,g=r(s==="play"?"playing_now":s==="next"?"moved_next":"added_end",{title:i});this._showToast({text:n?`${n}: ${g}`:g,undo:m})}async _addToLibrary(e,t){let i=$(this._hass),s=await this._ws({type:"cloudless_mixtape/library/add",uri:e});if(this._closeSheet(),!s)return;let n=s===!0?void 0:s.uri;this._library()?.markInLibrary(e,n);let r=n?async()=>{await this._ws({type:"cloudless_mixtape/library/remove",uri:n})&&(this._library()?.patchSong(n,{in_library:!1,uri:e}),this._showToast({text:i("removed_library",{title:t})}))}:void 0;this._showToast({text:i("added_library",{title:t}),undo:r})}async _addToPlaylist(e,t){let i=$(this._hass),s=await this._ws({type:"cloudless_mixtape/library/add_to_playlist",playlist_id:e.item_id,name:e.title,uris:t});this._closeSheet(),s&&this._showToast({text:i("added_playlist",{name:e.title}),undo:()=>void this._takeFromPlaylist(e,t)})}async _takeFromPlaylist(e,t){await this._ws({type:"cloudless_mixtape/library/remove_from_playlist",playlist_id:e.item_id,uris:t})&&this._showToast({text:$(this._hass)("removed",{title:e.title})})}async _createPlaylist(e,t,i){e.preventDefault();let s=e.target,n=String(new FormData(s).get("name")??"").trim();if(!n)return;let r=$(this._hass),d=await this._ws({type:"cloudless_mixtape/library/create_playlist",name:n});if(!d||d===!0)return;let u=await this._ws({type:"cloudless_mixtape/library/add_to_playlist",playlist_id:d.item_id,name:d.title,uris:t});this._closeSheet(),u&&this._showToast({text:r("added_new_playlist",{title:i,name:d.title||n}),undo:()=>void this._takeFromPlaylist(d,t)})}async _playOn(e,t,i,s){this._closeSheet(),await this._enqueue(e,t,i,s,e.name)}_open(e){if(this.dialog||this._tier==="large"){this.tab=e;return}this._closeDialog();let t=document.createElement("cloudless-mixtape-dialog");t.hass=this._hass,t.config={...this.config,size:"large",entity:this._entityId??this.config.entity},t.tab=e,t.addEventListener("mx-closed",()=>{this._dialogElement===t&&(this._dialogElement=null)}),document.body.appendChild(t),this._dialogElement=t}_closeDialog(){this._dialogElement?.remove(),this._dialogElement=null}_requestClose(){this.dispatchEvent(new CustomEvent("mx-close",{bubbles:!0,composed:!0}))}};h([x({attribute:!1})],A.prototype,"config",2),h([x({type:Boolean,reflect:!0})],A.prototype,"dialog",2),h([x()],A.prototype,"tab",2),h([f()],A.prototype,"_snapshot",2),h([f()],A.prototype,"_error",2),h([f()],A.prototype,"_tier",2),h([f()],A.prototype,"_stacked",2),h([f()],A.prototype,"_queue",2),h([f()],A.prototype,"_ghosts",2),h([f()],A.prototype,"_selected",2),h([f()],A.prototype,"_toast",2),h([f()],A.prototype,"_volumeOpen",2),h([f()],A.prototype,"_accent",2),h([f()],A.prototype,"_playOverride",2),h([f()],A.prototype,"_songOverride",2),h([f()],A.prototype,"_volumeOverride",2),h([f()],A.prototype,"_autoFolded",2),h([f()],A.prototype,"_handFolded",2),h([f()],A.prototype,"_goneOpen",2),h([f()],A.prototype,"_savingGroup",2),h([f()],A.prototype,"_groupName",2),h([f()],A.prototype,"_groupMenu",2),h([f()],A.prototype,"_renameText",2),h([f()],A.prototype,"_editMembers",2),h([f()],A.prototype,"_toastOut",2),h([f()],A.prototype,"_sheetOut",2),h([f()],A.prototype,"_wideList",2),h([f()],A.prototype,"_naming",2),h([f()],A.prototype,"_remote",2),h([f()],A.prototype,"_sheet",2),h([f()],A.prototype,"_sheetData",2),h([f()],A.prototype,"_lyricsOn",2),h([f()],A.prototype,"_recent",2),h([f()],A.prototype,"_suggestHidden",2),h([x({type:Boolean})],A.prototype,"page",2);function as(l){return{media_type:"track",uri:l.uri,item_id:l.item_id,provider:"",title:l.title,version:"",artists:l.artists,album:l.album,duration:l.duration,year:null,owner:"",image:l.image,favorite:l.favorite,in_library:l.in_library,song_id:l.song_id,rating:l.rating}}customElements.get("cloudless-mixtape-player")||customElements.define("cloudless-mixtape-player",A);var Ce=class extends E{constructor(){super(...arguments);this.config={};this.tab="queue";this._previousFocus=null;this._onKey=e=>{e.key==="Escape"&&this.close()}}static{this.styles=C`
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
  `}connectedCallback(){super.connectedCallback(),this._previousFocus=document.activeElement,window.addEventListener("keydown",this._onKey),this.setAttribute("role","dialog"),this.toggleAttribute("lite",this.config.effects==="lite"),this.setAttribute("aria-modal","true")}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey),this.dispatchEvent(new CustomEvent("mx-closed")),this._previousFocus instanceof HTMLElement&&this._previousFocus.focus?.()}close(){if(this.hasAttribute("closing"))return;if(this.config.effects==="lite"||window.matchMedia?.("(prefers-reduced-motion: reduce)").matches){this.remove();return}this.setAttribute("closing",""),window.setTimeout(()=>this.remove(),200)}render(){return o`<div class="frame" @click=${e=>e.stopPropagation()} @mx-close=${this.close}>
      <cloudless-mixtape-player dialog .hass=${this.hass} .config=${this.config} .tab=${this.tab}></cloudless-mixtape-player>
    </div>`}firstUpdated(){this.addEventListener("click",()=>this.close())}};h([x({attribute:!1})],Ce.prototype,"hass",2),h([x({attribute:!1})],Ce.prototype,"config",2),h([x()],Ce.prototype,"tab",2);customElements.get("cloudless-mixtape-dialog")||customElements.define("cloudless-mixtape-dialog",Ce);var bn=["auto","icon","mini","compact","medium","large"],Fe=class extends E{constructor(){super(...arguments);this._config={}}static{this.styles=C`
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
  `}setConfig(e){if(!e||typeof e!="object")throw new Error("Invalid configuration");if(e.size&&!bn.includes(e.size))throw new Error(`Unknown size: ${e.size}`);this._config={...e}}getCardSize(){let e=this._config.size??"auto";return e==="icon"?1:e==="mini"?2:e==="large"?9:7}getGridOptions(){let e=this._config.size??"auto";return e==="icon"||e==="mini"?{columns:3,min_columns:2,rows:"auto"}:e==="large"?{columns:"full",min_columns:9,rows:"auto"}:{columns:6,min_columns:3,rows:"auto"}}static getConfigElement(){return document.createElement("cloudless-mixtape-card-editor")}static getStubConfig(){return{size:"auto"}}render(){return o`<ha-card class=${this._config.size==="icon"?"icon":""}>
      <cloudless-mixtape-player .hass=${this.hass} .config=${this._config}></cloudless-mixtape-player>
    </ha-card>`}};h([x({attribute:!1})],Fe.prototype,"hass",2),h([f()],Fe.prototype,"_config",2);customElements.get("cloudless-mixtape-card")||customElements.define("cloudless-mixtape-card",Fe);var yn=["auto","icon","mini","compact","medium","large"],rs={size:"auto",show_next:!0,show_volume:!0,swipe:!0,accent_from_cover:!0,lyrics_online:!0,pause_view:"overlay",effects:"full"},je=class extends E{constructor(){super(...arguments);this._config={}}setConfig(e){this._config={...e}}render(){if(!this.hass)return p;let e=$(this.hass),t={entity:{filter:{domain:"media_player",integration:"music_assistant"}}},i=[{name:"entity",selector:t},{name:"size",selector:{select:{mode:"dropdown",options:yn.map(s=>({value:s,label:e(`ed_size_${s}`)}))}}},{type:"grid",name:"",schema:[{name:"show_next",selector:{boolean:{}}},{name:"show_volume",selector:{boolean:{}}},{name:"swipe",selector:{boolean:{}}},{name:"accent_from_cover",selector:{boolean:{}}},{name:"lyrics_online",selector:{boolean:{}}}]},{name:"pause_view",selector:{select:{mode:"dropdown",options:["overlay","none"].map(s=>({value:s,label:e(`ed_pause_${s}`)}))}}},{name:"effects",selector:{select:{mode:"dropdown",options:["full","lite"].map(s=>({value:s,label:e(`ed_effects_${s}`)}))}}},{name:"view_assist_sensor",selector:{entity:{filter:{domain:"sensor"}}}},{name:"fallback_entity",selector:t}];return o`<ha-form
      .hass=${this.hass}
      .data=${{...rs,...this._config}}
      .schema=${i}
      .computeLabel=${s=>e(`ed_${s.name}`)}
      .computeHelper=${s=>s.name==="entity"?e("ed_entity_help"):void 0}
      @value-changed=${this._changed}
    ></ha-form>`}_changed(e){e.stopPropagation();let t={...this._config,...e.detail.value};for(let[i,s]of Object.entries(t))(s===""||s===null||s===void 0||rs[i]===s)&&delete t[i];this._config.type&&(t.type=this._config.type),this._config=t,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:t},bubbles:!0,composed:!0}))}};h([x({attribute:!1})],je.prototype,"hass",2),h([f()],je.prototype,"_config",2);customElements.get("cloudless-mixtape-card-editor")||customElements.define("cloudless-mixtape-card-editor",je);var xn={size:"large"},Ke=class extends E{constructor(){super(...arguments);this.narrow=!1}static{this.styles=C`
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
      gap: 4px;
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
  `}render(){return o`<div class="page">
      ${this.narrow?o`<div class="bar"><ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button><span>Mixtape</span></div>`:o`<span></span>`}
      <cloudless-mixtape-player dialog page .hass=${this.hass} .config=${xn}></cloudless-mixtape-player>
    </div>`}};h([x({attribute:!1})],Ke.prototype,"hass",2),h([x({type:Boolean})],Ke.prototype,"narrow",2);customElements.get("cloudless-mixtape-panel")||customElements.define("cloudless-mixtape-panel",Ke);window.customCards=window.customCards??[];window.customCards.some(l=>l.type==="cloudless-mixtape-card")||window.customCards.push({type:"cloudless-mixtape-card",name:"Cloudless Mixtape",description:"Player for Music Assistant with ratings and Rotation",preview:!0,documentationURL:"https://github.com/MadisonMedia/cloudless-mixtape"});
