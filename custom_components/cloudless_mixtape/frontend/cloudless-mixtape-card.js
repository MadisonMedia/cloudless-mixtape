var Gi=Object.defineProperty;var ji=Object.getOwnPropertyDescriptor;var c=(d,o,e,t)=>{for(var s=t>1?void 0:t?ji(o,e):o,i=d.length-1,n;i>=0;i--)(n=d[i])&&(s=(t?n(o,e,s):n(s))||s);return t&&s&&Gi(o,e,s),s};var ct=globalThis,ht=ct.ShadowRoot&&(ct.ShadyCSS===void 0||ct.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Ft=Symbol(),Ss=new WeakMap,Ke=class{constructor(o,e,t){if(this._$cssResult$=!0,t!==Ft)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=o,this.t=e}get styleSheet(){let o=this.o,e=this.t;if(ht&&o===void 0){let t=e!==void 0&&e.length===1;t&&(o=Ss.get(e)),o===void 0&&((this.o=o=new CSSStyleSheet).replaceSync(this.cssText),t&&Ss.set(e,o))}return o}toString(){return this.cssText}},Ts=d=>new Ke(typeof d=="string"?d:d+"",void 0,Ft),L=(d,...o)=>{let e=d.length===1?d[0]:o.reduce((t,s,i)=>t+(n=>{if(n._$cssResult$===!0)return n.cssText;if(typeof n=="number")return n;throw Error("Value passed to 'css' function must be a 'css' function result: "+n+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+d[i+1],d[0]);return new Ke(e,d,Ft)},Es=(d,o)=>{if(ht)d.adoptedStyleSheets=o.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of o){let t=document.createElement("style"),s=ct.litNonce;s!==void 0&&t.setAttribute("nonce",s),t.textContent=e.cssText,d.appendChild(t)}},Bt=ht?d=>d:d=>d instanceof CSSStyleSheet?(o=>{let e="";for(let t of o.cssRules)e+=t.cssText;return Ts(e)})(d):d;var{is:Ui,defineProperty:Ki,getOwnPropertyDescriptor:Zi,getOwnPropertyNames:Qi,getOwnPropertySymbols:Yi,getPrototypeOf:Xi}=Object,ut=globalThis,As=ut.trustedTypes,Ji=As?As.emptyScript:"",en=ut.reactiveElementPolyfillSupport,Ze=(d,o)=>d,Qe={toAttribute(d,o){switch(o){case Boolean:d=d?Ji:null;break;case Object:case Array:d=d==null?d:JSON.stringify(d)}return d},fromAttribute(d,o){let e=d;switch(o){case Boolean:e=d!==null;break;case Number:e=d===null?null:Number(d);break;case Object:case Array:try{e=JSON.parse(d)}catch{e=null}}return e}},_t=(d,o)=>!Ui(d,o),Ls={attribute:!0,type:String,converter:Qe,reflect:!1,useDefault:!1,hasChanged:_t};Symbol.metadata??=Symbol("metadata"),ut.litPropertyMetadata??=new WeakMap;var ue=class extends HTMLElement{static addInitializer(o){this._$Ei(),(this.l??=[]).push(o)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(o,e=Ls){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(o)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(o,e),!e.noAccessor){let t=Symbol(),s=this.getPropertyDescriptor(o,t,e);s!==void 0&&Ki(this.prototype,o,s)}}static getPropertyDescriptor(o,e,t){let{get:s,set:i}=Zi(this.prototype,o)??{get(){return this[e]},set(n){this[e]=n}};return{get:s,set(n){let a=s?.call(this);i?.call(this,n),this.requestUpdate(o,a,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(o){return this.elementProperties.get(o)??Ls}static _$Ei(){if(this.hasOwnProperty(Ze("elementProperties")))return;let o=Xi(this);o.finalize(),o.l!==void 0&&(this.l=[...o.l]),this.elementProperties=new Map(o.elementProperties)}static finalize(){if(this.hasOwnProperty(Ze("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Ze("properties"))){let e=this.properties,t=[...Qi(e),...Yi(e)];for(let s of t)this.createProperty(s,e[s])}let o=this[Symbol.metadata];if(o!==null){let e=litPropertyMetadata.get(o);if(e!==void 0)for(let[t,s]of e)this.elementProperties.set(t,s)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let s=this._$Eu(e,t);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(o){let e=[];if(Array.isArray(o)){let t=new Set(o.flat(1/0).reverse());for(let s of t)e.unshift(Bt(s))}else o!==void 0&&e.push(Bt(o));return e}static _$Eu(o,e){let t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof o=="string"?o.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(o=>this.enableUpdating=o),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(o=>o(this))}addController(o){(this._$EO??=new Set).add(o),this.renderRoot!==void 0&&this.isConnected&&o.hostConnected?.()}removeController(o){this._$EO?.delete(o)}_$E_(){let o=new Map,e=this.constructor.elementProperties;for(let t of e.keys())this.hasOwnProperty(t)&&(o.set(t,this[t]),delete this[t]);o.size>0&&(this._$Ep=o)}createRenderRoot(){let o=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Es(o,this.constructor.elementStyles),o}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(o=>o.hostConnected?.())}enableUpdating(o){}disconnectedCallback(){this._$EO?.forEach(o=>o.hostDisconnected?.())}attributeChangedCallback(o,e,t){this._$AK(o,t)}_$ET(o,e){let t=this.constructor.elementProperties.get(o),s=this.constructor._$Eu(o,t);if(s!==void 0&&t.reflect===!0){let i=(t.converter?.toAttribute!==void 0?t.converter:Qe).toAttribute(e,t.type);this._$Em=o,i==null?this.removeAttribute(s):this.setAttribute(s,i),this._$Em=null}}_$AK(o,e){let t=this.constructor,s=t._$Eh.get(o);if(s!==void 0&&this._$Em!==s){let i=t.getPropertyOptions(s),n=typeof i.converter=="function"?{fromAttribute:i.converter}:i.converter?.fromAttribute!==void 0?i.converter:Qe;this._$Em=s;let a=n.fromAttribute(e,i.type);this[s]=a??this._$Ej?.get(s)??a,this._$Em=null}}requestUpdate(o,e,t,s=!1,i){if(o!==void 0){let n=this.constructor;if(s===!1&&(i=this[o]),t??=n.getPropertyOptions(o),!((t.hasChanged??_t)(i,e)||t.useDefault&&t.reflect&&i===this._$Ej?.get(o)&&!this.hasAttribute(n._$Eu(o,t))))return;this.C(o,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(o,e,{useDefault:t,reflect:s,wrapped:i},n){t&&!(this._$Ej??=new Map).has(o)&&(this._$Ej.set(o,n??e??this[o]),i!==!0||n!==void 0)||(this._$AL.has(o)||(this.hasUpdated||t||(e=void 0),this._$AL.set(o,e)),s===!0&&this._$Em!==o&&(this._$Eq??=new Set).add(o))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let o=this.scheduleUpdate();return o!=null&&await o,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,i]of this._$Ep)this[s]=i;this._$Ep=void 0}let t=this.constructor.elementProperties;if(t.size>0)for(let[s,i]of t){let{wrapped:n}=i,a=this[s];n!==!0||this._$AL.has(s)||a===void 0||this.C(s,void 0,i,a)}}let o=!1,e=this._$AL;try{o=this.shouldUpdate(e),o?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw o=!1,this._$EM(),t}o&&this._$AE(e)}willUpdate(o){}_$AE(o){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(o)),this.updated(o)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(o){return!0}update(o){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(o){}firstUpdated(o){}};ue.elementStyles=[],ue.shadowRootOptions={mode:"open"},ue[Ze("elementProperties")]=new Map,ue[Ze("finalized")]=new Map,en?.({ReactiveElement:ue}),(ut.reactiveElementVersions??=[]).push("2.1.2");var jt=globalThis,Hs=d=>d,mt=jt.trustedTypes,Ps=mt?mt.createPolicy("lit-html",{createHTML:d=>d}):void 0,Ut="$lit$",_e=`lit$${Math.random().toFixed(9).slice(2)}$`,Kt="?"+_e,tn=`<${Kt}>`,Ae=document,Xe=()=>Ae.createComment(""),Je=d=>d===null||typeof d!="object"&&typeof d!="function",Zt=Array.isArray,zs=d=>Zt(d)||typeof d?.[Symbol.iterator]=="function",Gt=`[ 	
\f\r]`,Ye=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Cs=/-->/g,Ms=/>/g,Te=RegExp(`>|${Gt}(?:([^\\s"'>=/]+)(${Gt}*=${Gt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),qs=/'/g,Rs=/"/g,Is=/^(?:script|style|textarea|title)$/i,Qt=d=>(o,...e)=>({_$litType$:d,strings:o,values:e}),r=Qt(1),Ds=Qt(2),ha=Qt(3),me=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),Vs=new WeakMap,Ee=Ae.createTreeWalker(Ae,129);function Os(d,o){if(!Zt(d)||!d.hasOwnProperty("raw"))throw Error("invalid template strings array");return Ps!==void 0?Ps.createHTML(o):o}var Ns=(d,o)=>{let e=d.length-1,t=[],s,i=o===2?"<svg>":o===3?"<math>":"",n=Ye;for(let a=0;a<e;a++){let l=d[a],h,_,f=-1,v=0;for(;v<l.length&&(n.lastIndex=v,_=n.exec(l),_!==null);)v=n.lastIndex,n===Ye?_[1]==="!--"?n=Cs:_[1]!==void 0?n=Ms:_[2]!==void 0?(Is.test(_[2])&&(s=RegExp("</"+_[2],"g")),n=Te):_[3]!==void 0&&(n=Te):n===Te?_[0]===">"?(n=s??Ye,f=-1):_[1]===void 0?f=-2:(f=n.lastIndex-_[2].length,h=_[1],n=_[3]===void 0?Te:_[3]==='"'?Rs:qs):n===Rs||n===qs?n=Te:n===Cs||n===Ms?n=Ye:(n=Te,s=void 0);let y=n===Te&&d[a+1].startsWith("/>")?" ":"";i+=n===Ye?l+tn:f>=0?(t.push(h),l.slice(0,f)+Ut+l.slice(f)+_e+y):l+_e+(f===-2?a:y)}return[Os(d,i+(d[e]||"<?>")+(o===2?"</svg>":o===3?"</math>":"")),t]},et=class d{constructor({strings:o,_$litType$:e},t){let s;this.parts=[];let i=0,n=0,a=o.length-1,l=this.parts,[h,_]=Ns(o,e);if(this.el=d.createElement(h,t),Ee.currentNode=this.el.content,e===2||e===3){let f=this.el.content.firstChild;f.replaceWith(...f.childNodes)}for(;(s=Ee.nextNode())!==null&&l.length<a;){if(s.nodeType===1){if(s.hasAttributes())for(let f of s.getAttributeNames())if(f.endsWith(Ut)){let v=_[n++],y=s.getAttribute(f).split(_e),$=/([.?@])?(.*)/.exec(v);l.push({type:1,index:i,name:$[2],strings:y,ctor:$[1]==="."?ft:$[1]==="?"?vt:$[1]==="@"?bt:He}),s.removeAttribute(f)}else f.startsWith(_e)&&(l.push({type:6,index:i}),s.removeAttribute(f));if(Is.test(s.tagName)){let f=s.textContent.split(_e),v=f.length-1;if(v>0){s.textContent=mt?mt.emptyScript:"";for(let y=0;y<v;y++)s.append(f[y],Xe()),Ee.nextNode(),l.push({type:2,index:++i});s.append(f[v],Xe())}}}else if(s.nodeType===8)if(s.data===Kt)l.push({type:2,index:i});else{let f=-1;for(;(f=s.data.indexOf(_e,f+1))!==-1;)l.push({type:7,index:i}),f+=_e.length-1}i++}}static createElement(o,e){let t=Ae.createElement("template");return t.innerHTML=o,t}};function Le(d,o,e=d,t){if(o===me)return o;let s=t!==void 0?e._$Co?.[t]:e._$Cl,i=Je(o)?void 0:o._$litDirective$;return s?.constructor!==i&&(s?._$AO?.(!1),i===void 0?s=void 0:(s=new i(d),s._$AT(d,e,t)),t!==void 0?(e._$Co??=[])[t]=s:e._$Cl=s),s!==void 0&&(o=Le(d,s._$AS(d,o.values),s,t)),o}var gt=class{constructor(o,e){this._$AV=[],this._$AN=void 0,this._$AD=o,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(o){let{el:{content:e},parts:t}=this._$AD,s=(o?.creationScope??Ae).importNode(e,!0);Ee.currentNode=s;let i=Ee.nextNode(),n=0,a=0,l=t[0];for(;l!==void 0;){if(n===l.index){let h;l.type===2?h=new Re(i,i.nextSibling,this,o):l.type===1?h=new l.ctor(i,l.name,l.strings,this,o):l.type===6&&(h=new yt(i,this,o)),this._$AV.push(h),l=t[++a]}n!==l?.index&&(i=Ee.nextNode(),n++)}return Ee.currentNode=Ae,s}p(o){let e=0;for(let t of this._$AV)t!==void 0&&(t.strings!==void 0?(t._$AI(o,t,e),e+=t.strings.length-2):t._$AI(o[e])),e++}},Re=class d{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(o,e,t,s){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=o,this._$AB=e,this._$AM=t,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let o=this._$AA.parentNode,e=this._$AM;return e!==void 0&&o?.nodeType===11&&(o=e.parentNode),o}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(o,e=this){o=Le(this,o,e),Je(o)?o===p||o==null||o===""?(this._$AH!==p&&this._$AR(),this._$AH=p):o!==this._$AH&&o!==me&&this._(o):o._$litType$!==void 0?this.$(o):o.nodeType!==void 0?this.T(o):zs(o)?this.k(o):this._(o)}O(o){return this._$AA.parentNode.insertBefore(o,this._$AB)}T(o){this._$AH!==o&&(this._$AR(),this._$AH=this.O(o))}_(o){this._$AH!==p&&Je(this._$AH)?this._$AA.nextSibling.data=o:this.T(Ae.createTextNode(o)),this._$AH=o}$(o){let{values:e,_$litType$:t}=o,s=typeof t=="number"?this._$AC(o):(t.el===void 0&&(t.el=et.createElement(Os(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===s)this._$AH.p(e);else{let i=new gt(s,this),n=i.u(this.options);i.p(e),this.T(n),this._$AH=i}}_$AC(o){let e=Vs.get(o.strings);return e===void 0&&Vs.set(o.strings,e=new et(o)),e}k(o){Zt(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,t,s=0;for(let i of o)s===e.length?e.push(t=new d(this.O(Xe()),this.O(Xe()),this,this.options)):t=e[s],t._$AI(i),s++;s<e.length&&(this._$AR(t&&t._$AB.nextSibling,s),e.length=s)}_$AR(o=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);o!==this._$AB;){let t=Hs(o).nextSibling;Hs(o).remove(),o=t}}setConnected(o){this._$AM===void 0&&(this._$Cv=o,this._$AP?.(o))}},He=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(o,e,t,s,i){this.type=1,this._$AH=p,this._$AN=void 0,this.element=o,this.name=e,this._$AM=s,this.options=i,t.length>2||t[0]!==""||t[1]!==""?(this._$AH=Array(t.length-1).fill(new String),this.strings=t):this._$AH=p}_$AI(o,e=this,t,s){let i=this.strings,n=!1;if(i===void 0)o=Le(this,o,e,0),n=!Je(o)||o!==this._$AH&&o!==me,n&&(this._$AH=o);else{let a=o,l,h;for(o=i[0],l=0;l<i.length-1;l++)h=Le(this,a[t+l],e,l),h===me&&(h=this._$AH[l]),n||=!Je(h)||h!==this._$AH[l],h===p?o=p:o!==p&&(o+=(h??"")+i[l+1]),this._$AH[l]=h}n&&!s&&this.j(o)}j(o){o===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,o??"")}},ft=class extends He{constructor(){super(...arguments),this.type=3}j(o){this.element[this.name]=o===p?void 0:o}},vt=class extends He{constructor(){super(...arguments),this.type=4}j(o){this.element.toggleAttribute(this.name,!!o&&o!==p)}},bt=class extends He{constructor(o,e,t,s,i){super(o,e,t,s,i),this.type=5}_$AI(o,e=this){if((o=Le(this,o,e,0)??p)===me)return;let t=this._$AH,s=o===p&&t!==p||o.capture!==t.capture||o.once!==t.once||o.passive!==t.passive,i=o!==p&&(t===p||s);s&&this.element.removeEventListener(this.name,this,t),i&&this.element.addEventListener(this.name,this,o),this._$AH=o}handleEvent(o){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,o):this._$AH.handleEvent(o)}},yt=class{constructor(o,e,t){this.element=o,this.type=6,this._$AN=void 0,this._$AM=e,this.options=t}get _$AU(){return this._$AM._$AU}_$AI(o){Le(this,o)}},Ws={M:Ut,P:_e,A:Kt,C:1,L:Ns,R:gt,D:zs,V:Le,I:Re,H:He,N:vt,U:bt,B:ft,F:yt},sn=jt.litHtmlPolyfillSupport;sn?.(et,Re),(jt.litHtmlVersions??=[]).push("3.3.3");var Fs=(d,o,e)=>{let t=e?.renderBefore??o,s=t._$litPart$;if(s===void 0){let i=e?.renderBefore??null;t._$litPart$=s=new Re(o.insertBefore(Xe(),i),i,void 0,e??{})}return s._$AI(d),s};var Yt=globalThis,E=class extends ue{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let o=super.createRenderRoot();return this.renderOptions.renderBefore??=o.firstChild,o}update(o){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(o),this._$Do=Fs(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return me}};E._$litElement$=!0,E.finalized=!0,Yt.litElementHydrateSupport?.({LitElement:E});var nn=Yt.litElementPolyfillSupport;nn?.({LitElement:E});(Yt.litElementVersions??=[]).push("4.2.2");var an={attribute:!0,type:String,converter:Qe,reflect:!1,hasChanged:_t},rn=(d=an,o,e)=>{let{kind:t,metadata:s}=e,i=globalThis.litPropertyMetadata.get(s);if(i===void 0&&globalThis.litPropertyMetadata.set(s,i=new Map),t==="setter"&&((d=Object.create(d)).wrapped=!0),i.set(e.name,d),t==="accessor"){let{name:n}=e;return{set(a){let l=o.get.call(this);o.set.call(this,a),this.requestUpdate(n,l,d,!0,a)},init(a){return a!==void 0&&this.C(n,void 0,d,a),a}}}if(t==="setter"){let{name:n}=e;return function(a){let l=this[n];o.call(this,a),this.requestUpdate(n,l,d,!0,a)}}throw Error("Unsupported decorator location: "+t)};function b(d){return(o,e)=>typeof e=="object"?rn(d,o,e):((t,s,i)=>{let n=s.hasOwnProperty(i);return s.constructor.createProperty(i,t),n?Object.getOwnPropertyDescriptor(s,i):void 0})(d,o,e)}function g(d){return b({...d,state:!0,attribute:!1})}var Bs={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},wt=d=>(...o)=>({_$litDirective$:d,values:o}),Ve=class{constructor(o){}get _$AU(){return this._$AM._$AU}_$AT(o,e,t){this._$Ct=o,this._$AM=e,this._$Ci=t}_$AS(o,e){return this.update(o,e)}update(o,e){return this.render(...e)}};var{I:on}=Ws,Gs=d=>d;var js=()=>document.createComment(""),ze=(d,o,e)=>{let t=d._$AA.parentNode,s=o===void 0?d._$AB:o._$AA;if(e===void 0){let i=t.insertBefore(js(),s),n=t.insertBefore(js(),s);e=new on(i,n,d,d.options)}else{let i=e._$AB.nextSibling,n=e._$AM,a=n!==d;if(a){let l;e._$AQ?.(d),e._$AM=d,e._$AP!==void 0&&(l=d._$AU)!==n._$AU&&e._$AP(l)}if(i!==s||a){let l=e._$AA;for(;l!==i;){let h=Gs(l).nextSibling;Gs(t).insertBefore(l,s),l=h}}}return e},ve=(d,o,e=d)=>(d._$AI(o,e),d),ln={},$t=(d,o=ln)=>d._$AH=o,Us=d=>d._$AH,kt=d=>{d._$AR(),d._$AA.remove()};var ae=wt(class extends Ve{constructor(){super(...arguments),this.key=p}render(d,o){return this.key=d,o}update(d,[o,e]){return o!==this.key&&($t(d),this.key=o),e}});var Ks=(d,o,e)=>{let t=new Map;for(let s=o;s<=e;s++)t.set(d[s],s);return t},B=wt(class extends Ve{constructor(d){if(super(d),d.type!==Bs.CHILD)throw Error("repeat() can only be used in text expressions")}dt(d,o,e){let t;e===void 0?e=o:o!==void 0&&(t=o);let s=[],i=[],n=0;for(let a of d)s[n]=t?t(a,n):n,i[n]=e(a,n),n++;return{values:i,keys:s}}render(d,o,e){return this.dt(d,o,e).values}update(d,[o,e,t]){let s=Us(d),{values:i,keys:n}=this.dt(o,e,t);if(!Array.isArray(s))return this.ut=n,i;let a=this.ut??=[],l=[],h,_,f=0,v=s.length-1,y=0,$=i.length-1;for(;f<=v&&y<=$;)if(s[f]===null)f++;else if(s[v]===null)v--;else if(a[f]===n[y])l[y]=ve(s[f],i[y]),f++,y++;else if(a[v]===n[$])l[$]=ve(s[v],i[$]),v--,$--;else if(a[f]===n[$])l[$]=ve(s[f],i[$]),ze(d,l[$+1],s[f]),f++,$--;else if(a[v]===n[y])l[y]=ve(s[v],i[y]),ze(d,s[f],s[v]),v--,y++;else if(h===void 0&&(h=Ks(n,y,$),_=Ks(a,f,v)),h.has(a[f]))if(h.has(a[v])){let C=_.get(n[y]),D=C!==void 0?s[C]:null;if(D===null){let M=ze(d,s[f]);ve(M,i[y]),l[y]=M}else l[y]=ve(D,i[y]),ze(d,s[f],D),s[C]=null;y++}else kt(s[v]),v--;else kt(s[f]),f++;for(;y<=$;){let C=ze(d,l[$+1]);ve(C,i[y]),l[y++]=C}for(;f<=v;){let C=s[f++];C!==null&&kt(C)}return this.ut=n,$t(d,l),me}});var dn={nothing_playing:"Nichts l\xE4uft",no_player:"Kein Player gew\xE4hlt",player_missing:"Player nicht gefunden",not_ready:"Mixtape ist nicht eingerichtet oder startet noch",not_connected:"Keine Verbindung zu Music Assistant",play:"Wiedergabe",pause:"Pause",next:"N\xE4chster Titel",previous:"Vorheriger Titel",rotation:"Rotation",rotation_start:"Rotation starten",stage_fold:"Player einklappen",stage_unfold:"Player ausklappen",rotation_stop:"Rotation beenden",rotation_on:"Rotation l\xE4uft",rotation_off:"Rotation ist aus",rotation_custom:"Eigene Einstellung",volume:"Lautst\xE4rke",mute:"Stumm",open_player:"Gro\xDFen Player \xF6ffnen",close:"Schlie\xDFen",up_next:"Danach",queue:"Warteschlange",tab_short_queue:"Warteliste",mix:"Mix",settings:"Einstellungen",tab_short_settings:"Optionen",more_actions:"Weitere Aktionen",lyrics:"Songtext",lyrics_none:"Kein Songtext gefunden.",lyrics_from_lrclib:"Songtext von LRCLIB",sleep_timer:"Schlummer-Timer",sleep_off:"Aus",sleep_minutes:"{n} Min.",sleep_left:"Stoppt in {time}",sleep_set:"Stoppt in {n} Minuten",sleep_cleared:"Schlummer-Timer aus",radio:"Mehr davon",radio_started:"Mehr wie \u201E{title}\u201C l\xE4uft",add_library:"Zur Mediathek hinzuf\xFCgen",added_library:"\u201E{title}\u201C ist in der Mediathek",add_playlist:"Zur Playlist hinzuf\xFCgen",added_playlist:"Zu \u201E{name}\u201C hinzugef\xFCgt",no_playlists:"Keine Playlist, die sich \xE4ndern l\xE4sst.",play_on:"Auf anderem Ger\xE4t abspielen",why:"Warum dieser Song?",why_rank:"Platz {rank} von {songs}",why_interval:"Kommt {when}",why_relative:"{n}\xD7 so oft wie ein durchschnittlicher Song der Auswahl",why_rating:"Bewertung",why_age:"Alter",why_skips:"\xDCbersprungen",why_factor:"\xD7{n}",why_age_days:"{n} alt",why_excluded:"Mit diesen Einstellungen kommt dieser Song nicht vor.",why_plays:"{done} ganz geh\xF6rt, {skipped} \xFCbersprungen",ma_shuffle:"Zufallswiedergabe von Music Assistant",repeat_off:"Wiederholen: aus",repeat_all:"Wiederholen: alle",repeat_one:"Wiederholen: ein Titel",suggestions:"Weiterh\xF6ren",resume:"Fortsetzen",recent:"Zuletzt geh\xF6rt",cat_recent:"Entdecken",group:"Zur Gruppe",ungroup:"Aus Gruppe",leave_group:"Gruppe verlassen",listen_along:"Mith\xF6ren",in_group:"In deiner Gruppe",grouped_with:"H\xF6rt mit \u201E{name}\u201C",stats:"Statistik",stats_songs:"Songs",stats_rated:"bewertet",stats_favorites:"Favoriten",stats_plays:"Wiedergaben",stats_hours:"Stunden geh\xF6rt",stats_days:"Wiedergaben der letzten 14 Tage",stats_today:"heute",stats_days_ago:"vor {n} Tagen",stats_yesterday:"gestern",stats_day_plays:"{n} Wiedergaben",stats_ratings:"Verteilung der Bewertungen",stats_top_month:"Meistgeh\xF6rt in den letzten 30 Tagen",stats_top_ever:"Meistgeh\xF6rt insgesamt",stats_forgotten:"Lange nicht geh\xF6rt",stats_forgotten_hint:"Favoriten und Songs ab 4 Sternen, deren letzte Wiedergabe am l\xE4ngsten her ist",stats_empty:"Noch keine Wiedergaben protokolliert.",stats_times:"{n}\xD7",refresh:"Aktualisieren",source:"Quelle",source_library:"Ganze Mediathek",rating_round:"Bewertungsrunde",rating_round_hint:"Spielt nur Songs, die noch keine Bewertung haben",only_unrated:"Nur unbewertete Songs",skip_learning:"Aus \xDCberspringen lernen",skip_learning_hint:"Oft \xFCbersprungene Songs kommen seltener. Standardm\xE4\xDFig aus.",curve:"Wie oft nach Alter",curve_hover:"{age} alt: {n}\xD7 so oft wie am h\xE4ufigsten",age_now:"neu",export:"Exportieren",export_hint:"Alle Songs mit Bewertung, Herz, Daten und Wiedergaben",exported:"{n} Songs gespeichert in {path}",link_to:"Verkn\xFCpfen",link_search:"Titel in der Mediathek suchen",linked:"\u201E{title}\u201C verkn\xFCpft",ed_lyrics_online:"Songtexte auch von LRCLIB laden",ed_pause_view:"Nach Pause",ed_pause_overlay:"Vorschl\xE4ge \xFCber dem Cover",ed_pause_none:"Nichts zeigen",ed_effects:"Darstellung",ed_effects_full:"Volle Effekte",ed_effects_lite:"Sparmodus f\xFCr schwache Displays",library:"Mediathek",search_placeholder:"Suchen in Mediathek und Katalog",clear:"Leeren",cat_playlist:"Playlists",cat_album:"Alben",cat_artist:"K\xFCnstler",cat_track:"Titel",only_favorites:"Nur Favoriten",empty_list:"Nichts gefunden.",loading:"L\xE4dt \u2026",load_more:"Mehr laden",back:"Zur\xFCck",play_all:"Abspielen",add_end:"Ans Ende",added_end:"\u201E{title}\u201C steht am Ende",playing_now:"\u201E{title}\u201C wird abgespielt",replace_question:"Es l\xE4uft gerade etwas. Warteschlange ersetzen?",replace:"Ersetzen",rather_next:"Lieber als N\xE4chstes",waiting_question:"In der Warteschlange warten {n} Titel. Ersetzen oder Rotation danach starten?",start_after:"Danach starten",in_library:"In der Mediathek",need_player:"W\xE4hle zuerst einen Player.",count_tracks:"{n} Titel",devices:"Ger\xE4te",control:"Steuern",controlling:"Wird hier gesteuert",bring_here:"Hierher holen",brought_here:"Musik von \u201E{name}\u201C geholt",state_playing:"Spielt",state_paused:"Pausiert",state_idle:"Bereit",state_off:"Nicht erreichbar",no_devices:"Keine Player von Music Assistant gefunden.",queue_empty:"Die Warteschlange ist leer.",queue_yours:"Von dir eingereiht",queue_auto:"Automatisch",queue_more:"und {n} weitere",play_now:"Jetzt abspielen",play_next:"Als N\xE4chstes",remove:"Entfernen",removed:"\u201E{title}\u201C entfernt",moved_next:"\u201E{title}\u201C kommt als N\xE4chstes",undo:"R\xFCckg\xE4ngig",removed_mark:"Entfernt",drag_row:"Ziehen zum Verschieben",move_up:"Nach oben",move_down:"Nach unten",failed:"Das hat nicht geklappt: {detail}",rate:"Bewerten",favorite:"Favorit",rated_stars:"{n} Sterne",rated_star:"1 Stern",rated_none:"Bewertung entfernt",favorite_on:"Als Favorit markiert",favorite_off:"Favorit entfernt",presets:"Presets",weighting:"Gewichtung",rating_strength:"Bewertung z\xE4hlt",rating_strength_low:"kaum",rating_strength_high:"stark",steepness:"Alter z\xE4hlt",steepness_low:"mehr \xE4ltere",steepness_high:"mehr neue",date:"Alter gemessen ab",date_added:"Hinzugef\xFCgt",date_released:"Erschienen",weight_favorite:"Favoriten",weight_other:"Ohne Herz",weight_new:"Noch nie ganz geh\xF6rt",details:"Feinheiten",peak:"Am h\xE4ufigsten",peak_now:"das Neueste",curvature:"Verlauf",curvature_low:"flacht ab",curvature_high:"f\xE4llt steiler",unrated_stars:"Unbewertet z\xE4hlt wie",filters:"Filter",added_last:"Hinzugef\xFCgt in den letzten",all:"alle",months:"{n} Monate",month:"1 Monat",years:"{n} Jahre",year:"1 Jahr",min_rating:"Mindestens",any:"egal",include_unrated:"Unbewertete Songs spielen",released_from:"Erschienen ab",released_to:"Erschienen bis",year_hint:"Jahr",genres:"Genres",options:"Wiederholungen",repeat_hours:"Song nicht wiederholen f\xFCr",off:"aus",hours:"{n} Stunden",days:"{n} Tage",week:"1 Woche",artist_gap:"Titel Abstand je K\xFCnstler",preview:"So oft kommt ein Song",preview_songs:"{n} Songs in der Auswahl, bei etwa {p} Songs am Tag",preview_empty:"Mit diesen Filtern bleibt kein Song \xFCbrig.",group_month:"Bis 1 Monat alt",group_months:"1 bis 12 Monate alt",group_years:"1 bis 5 Jahre alt",group_decade:"\xC4lter als 5 Jahre",group_count:"{n} Songs",every_day_n:"ca. {n}\xD7 t\xE4glich",every_day:"etwa t\xE4glich",every_days:"alle ~{n} Tage",every_weeks:"alle ~{n} Wochen",every_months:"alle ~{n} Monate",every_year:"~1\xD7 pro Jahr",every_years:"alle ~{n} Jahre",save_preset:"Als Preset speichern",update_preset:"\u201E{name}\u201C aktualisieren",delete_preset:"Preset l\xF6schen",delete_confirm:"\u201E{name}\u201C wirklich l\xF6schen?",preset_name:"Name des Presets",save:"Speichern",cancel:"Abbrechen",delete:"L\xF6schen",saved:"Preset gespeichert",rating_mode:"Bewertungsart",mode_heart:"Herz",mode_stars:"Sterne",threshold:"Favorit ab",threshold_80:"4 Sternen",threshold_100:"5 Sternen",half_stars:"Halbe Sterne",changes:"Alle Bewertungen bleiben erhalten. Bei {n} Songs werden Herz und Sterne angeglichen, auch beim Musikanbieter.",changes_none:"Alle Bewertungen bleiben erhalten. Es \xE4ndert sich nichts.",apply:"\xDCbernehmen",applied:"Einstellungen gespeichert",view_numbers:"Zahlen",view_history:"Verlauf",range_today:"Heute",range_week:"7 Tage",range_month:"30 Tage",range_all:"Alles",filter_kind:"Art",filter_origin:"Herkunft",all_kinds:"Alle Arten",all_origins:"Jede Herkunft",all_profiles:"Alle Profile",kind_rating:"Bewertung",kind_library:"Mediathek",kind_preset:"Preset",kind_setting:"Bewertungsart",kind_playlist:"Playlist",kind_link:"Verkn\xFCpfung",kind_profile:"Profil",kind_undo:"Zur\xFCckgenommen",origin_card:"Card",origin_voice:"Sprachbefehl",origin_action:"Aktion",origin_automation:"Automation",origin_sync:"Music Assistant",origin_system:"Mixtape",origin_undo:"Zur\xFCcknehmen",origin_legacy:"Vor dem Protokoll",history_empty:"Keine \xC4nderungen in diesem Zeitraum",today:"Heute",yesterday:"Gestern",unrated:"unbewertet",on:"an",undone_mark:"zur\xFCckgenommen",show_parts:"{n} Einzelne zeigen",undo_change:"Zur\xFCcknehmen",undo_shown:"Alles Gezeigte zur\xFCcknehmen",undo_entry:"{n} \xC4nderungen zur\xFCckgenommen",undo_will:"{n} \xC4nderungen werden zur\xFCckgenommen.",undo_nothing:"Hier gibt es nichts zur\xFCckzunehmen.",undo_conflicts:"{n} davon wurden seitdem noch einmal ge\xE4ndert und bleiben, wie sie jetzt sind, au\xDFer mit \u201ETrotzdem alle\u201C.",undo_impossible:"{n} lassen sich nicht zur\xFCcknehmen, etwa Verkn\xFCpfungen.",undo_outside:"Was bei Music Assistant ankam, wird dort ebenfalls zur\xFCckgesetzt.",undo_without_changed:"Ohne die ge\xE4nderten",undo_anyway:"Trotzdem alle",undone_done:"{n} \xC4nderungen zur\xFCckgenommen",undone_failed:"{n} zur\xFCckgenommen, {failed} bei Music Assistant fehlgeschlagen",songs_in:"{n} Songs in die Mediathek",songs_out:"{n} Songs aus der Mediathek",library_in:"In die Mediathek",library_out:"Aus der Mediathek",library_copied:"Mediathek von {name} \xFCbernommen",preset_created:"Angelegt",preset_deleted:"Gel\xF6scht",preset_changed:"Ge\xE4ndert",playlist_added:"{n} Songs hinzugef\xFCgt",linked_with:"Verkn\xFCpft mit {title}",same_recordings:"{n} gleiche Aufnahmen zusammengef\xFChrt",same_recordings_detail:"Single und Album, gleiche L\xE4nge",user_assigned:"Benutzer einem Profil zugeordnet",profile_created:"Profil angelegt",profile_deleted:"Profil gel\xF6scht",rating_profile_hint:"Gilt f\xFCr dein Profil {name}.",plays_for:"Spielt f\xFCr {name}",profile:"Profil",profile_hint_main:"Deine Mediathek und deine Herzen sind die von Music Assistant.",profile_hint_own:"Deine Mediathek liegt in Mixtape. Was du hinzuf\xFCgst oder mit einem Herz markierst, kommt nicht beim Konto des Anbieters an.",profile_name:"Name",profile_saved:"Gespeichert",copy_library:"Mediathek \xFCbernehmen",copy_library_hint:"Holt die Songs eines anderen Profils in deine Mediathek, ohne Bewertungen und Herzen.",copy_from:"Von",copy_all:"Alle Songs",copy_favorites:"Nur Favoriten",copied:"{n} Songs \xFCbernommen",profiles_admin:"Profile verwalten",people:"Personen",people_hint:"Wer sich bei Home Assistant anmeldet, handelt als das gew\xE4hlte Profil. So z\xE4hlt ein Benutzer f\xFCr ein Terminal als du.",own_new_profile:"Eigenes Profil (neu)",not_used_yet:"Noch nicht genutzt",profiles_list:"Profile",main_badge:"Hauptprofil",delete_profile_question:"\u201E{name}\u201C mit Mediathek, Bewertungen, Presets und Wiedergaben l\xF6schen?",deleted_profile:"Profil \u201E{name}\u201C gel\xF6scht",player_defaults:"Player",player_defaults_hint:"F\xFCr wen ein Player spielt, solange niemand dort Musik gestartet hat.",ed_entity:"Player von Music Assistant",ed_entity_help:"Leer lassen, um den Player \xFCber View Assist oder den zuerst spielenden Player zu w\xE4hlen.",ed_size:"Gr\xF6\xDFe",ed_size_auto:"Automatisch nach Platz",ed_size_icon:"Nur Symbol",ed_size_mini:"Mini",ed_size_compact:"Kompakt",ed_size_medium:"Mittel",ed_size_large:"Gro\xDF",ed_view_assist_sensor:"View-Assist-Sensor",ed_fallback_entity:"Ersatz-Player",ed_show_next:"\u201EDanach\u201C anzeigen",ed_show_volume:"Lautst\xE4rke anzeigen",ed_swipe:"Wischen f\xFCr Weiter und Zur\xFCck",ed_accent_from_cover:"Akzentfarbe aus dem Cover",card_description:"Player f\xFCr Music Assistant mit Bewertung und Rotation",remove_library:"Aus der Mediathek entfernen",remove_library_question:"\u201E{title}\u201C aus der Mediathek entfernen? Es verschwindet auch bei deinem Musikanbieter. Mixtape beh\xE4lt Bewertung, Hinzuf\xFCgedatum und Wiedergaben.",removed_library:"\u201E{title}\u201C ist nicht mehr in der Mediathek",back_in_library:"\u201E{title}\u201C ist wieder in der Mediathek",prefs:"Bedienung",prefs_hint:"Gilt nur auf diesem Ger\xE4t.",pref_confirm_remove:"Vor dem Entfernen aus der Mediathek fragen",pref_swipe_right:"Ganz nach rechts wischen in der Mediathek",this_device_is:"Dieses Ger\xE4t ist",group_tag:"Gruppe",group_volume:"Ganze Gruppe",edit_members:"Mitglieder bearbeiten",group_changed:"ge\xE4ndert",group_adopt:"F\xFCr {name} \xFCbernehmen",group_reset_button:"Zur\xFCcksetzen",group_adopted:"\u201E{name}\u201C \xFCbernimmt die neue Zusammensetzung",group_reset:"\u201E{name}\u201C ist wieder wie gespeichert",group_rejoin:"Zur\xFCckholen",plays_elsewhere:"spielt gerade etwas anderes",group_lost_one:"{name} ist nicht erreichbar und spielt nicht mit",group_lost:"{n} Ger\xE4te sind nicht erreichbar und spielen nicht mit",sleep_set_group:"Die Gruppe h\xE4lt in {n} Minuten an",rotation_started_on:"Rotation l\xE4uft auf {name}",rotation_stopped:"Rotation beendet",group_options:"Gruppe speichern, umbenennen oder l\xF6schen",group_restore_hint:"Tippen: Gruppe herstellen \xB7 Gedr\xFCckt halten: umbenennen oder l\xF6schen",pref_room_headings:"Raumnamen in der Ger\xE4teliste",group_save:"Gruppe speichern",group_name:"Name der Gruppe",group_saved:"Gruppe \u201E{name}\u201C gespeichert",group_deleted:"Gruppe \u201E{name}\u201C gel\xF6scht",group_restore:"Gruppe herstellen",group_restored:"Gruppe \u201E{name}\u201C hergestellt",no_room:"Ohne Raum",rename:"Umbenennen",dissolve_group:"Gruppe aufl\xF6sen",devices_gone:"Nicht erreichbar ({n})",unmute:"Ton an",this_device_auto:"Automatisch (was gerade spielt)",this_device:"Dieses Ger\xE4t",new_playlist:"Neue Playlist \u2026",playlist_name:"Name der Playlist",create:"Anlegen",added_new_playlist:"\u201E{title}\u201C ist in der neuen Playlist \u201E{name}\u201C",lyrics_offset_later:"Text {n} s sp\xE4ter",lyrics_offset_earlier:"Text {n} s fr\xFCher",lyrics_offset_none:"Text ohne Versatz",lyrics_later:"Text sp\xE4ter",lyrics_earlier:"Text fr\xFCher",radio_like:"\xC4hnliche Titel wie \u201E{title}\u201C",radio_source:"Quelle",radio_library:"Nur meine Mediathek",radio_catalog:"Alles",radio_now:"Sofort spielen",radio_queued:"{n} \xE4hnliche Titel eingereiht",radio_playing:"{n} \xE4hnliche Titel laufen jetzt",radio_none:"Keine \xE4hnlichen Titel gefunden",radio_removed:"Die \xE4hnlichen Titel sind wieder entfernt",card_updated:"Mixtape wurde aktualisiert.",reload:"Neu laden",later:"Sp\xE4ter",in_your_library:"In deiner Mediathek",in_catalog:"Im Katalog von {provider}",in_catalog_any:"Im Katalog des Anbieters",rate_song:"\u201E{title}\u201C bewerten",why_short:"Warum?",tags:"Tags",tag_new:"Neuer Tag",tag_name:"Name des Tags",tag_color:"Farbe",color_red:"Rot",color_orange:"Orange",color_yellow:"Gelb",color_green:"Gr\xFCn",color_teal:"T\xFCrkis",color_blue:"Blau",color_purple:"Lila",color_pink:"Rosa",color_brown:"Braun",color_grey:"Grau",tags_none_yet:"Noch keine Tags. Leg den ersten an, zum Beispiel \u201EParty\u201C oder \u201ERuhig\u201C.",tags_no_songs:"Hier ist kein Song, dem ein Tag gegeben werden kann.",tags_hint:"Eigene Schlagworte mit Farbe. Vergeben im Bewertungsfenster, im Men\xFC oder f\xFCr mehrere Songs auf einmal, ausw\xE4hlen im Mix.",tag_exists:"Den Tag \u201E{name}\u201C gibt es schon",tag_given:"\u201E{name}\u201C f\xFCr {n} Songs vergeben",tag_taken:"\u201E{name}\u201C von {n} Songs entfernt",tag_saved:"\u201E{name}\u201C gespeichert",tag_created:"\u201E{name}\u201C angelegt",tag_deleted:"\u201E{name}\u201C gel\xF6scht",tag_delete_question:"\u201E{name}\u201C l\xF6schen? {n} Songs verlieren den Tag. Im Verlauf l\xE4sst sich das zur\xFCcknehmen.",tag_delete_question_empty:"\u201E{name}\u201C l\xF6schen?",n_songs:"{n} Songs",tags_menu:"Tags \u2026",tags_all_songs:"Tags f\xFCr alle Songs",tags_for:"Tags f\xFCr {title}",tags_n_songs:"Tags f\xFCr {n} Songs",cat_tag:"Tags",select:"Ausw\xE4hlen",selected_n:"{n} ausgew\xE4hlt",select_all:"Alle",select_none:"Keine",done:"Fertig",select_hint:"Tippe Songs an, um sie auszuw\xE4hlen.",mix_tags:"Tags",mix_tags_hint:"Antippen: mit dem Tag, noch einmal: ohne den Tag, ein drittes Mal: egal.",mix_tags_none:"Noch keine Tags. Leg sie in den Einstellungen oder im Bewertungsfenster an.",mix_tags_match:"Songs mit",mix_tags_any:"einem davon",mix_tags_all:"allen",mix_tag_with:"mit {name}",mix_tag_without:"ohne {name}",former:"Fr\xFChere Songs",former_hint:"Songs au\xDFerhalb deiner Mediathek, \xFCber die Mixtape etwas wei\xDF: entfernte und bewertete. Die Liste leert sich nie von selbst.",former_search:"Fr\xFChere Songs durchsuchen",former_filter:"Welche Songs",former_filter_all:"Alle",former_filter_removed:"Entfernt",former_filter_never:"Nie in der Mediathek",former_sort:"Sortieren nach",former_sort_removed:"Zuletzt entfernt",former_sort_added:"Hinzugef\xFCgt",former_sort_rating:"Bewertung",former_sort_plays:"Wiedergaben",former_sort_title:"Titel",former_rated:"Nur bewertete",former_none:"Keine fr\xFCheren Songs.",former_none_found:"Nichts gefunden.",former_count:"{n} Songs",former_added:"hinzugef\xFCgt {date}",former_removed:"entfernt {date}",former_never:"nie in der Mediathek",former_play:"{n} Wiedergabe",former_plays:"{n} Wiedergaben",former_listen:"Anh\xF6ren",former_restore:"Wieder hinzuf\xFCgen",former_restored:"\u201E{title}\u201C ist wieder in der Mediathek",former_restore_failed:"\u201E{title}\u201C lie\xDF sich nicht wieder hinzuf\xFCgen",former_delete:"Endg\xFCltig l\xF6schen",former_delete_question:"\u201E{title}\u201C endg\xFCltig l\xF6schen? Bewertung, Daten, Wiedergaben und Tags gehen verloren. Das l\xE4sst sich nicht zur\xFCcknehmen.",former_deleted:"\u201E{title}\u201C endg\xFCltig gel\xF6scht",former_link_hint:"Verkn\xFCpfe den Song mit dem passenden Titel der Mediathek. Bewertung, Daten und Wiedergaben gehen auf ihn \xFCber.",former_purge:"Leeren",former_purge_hint:"L\xF6scht fr\xFChere Songs endg\xFCltig, mit allem, was Mixtape \xFCber sie wei\xDF.",former_purge_30:"Seit \xFCber 30 Tagen entfernt",former_purge_182:"Seit \xFCber 6 Monaten entfernt",former_purge_365:"Seit \xFCber einem Jahr entfernt",former_purge_all:"Alle",former_purge_nothing:"Davon gibt es keine Songs.",former_purge_question:"{n} Songs endg\xFCltig l\xF6schen?",former_purge_question_one:"Einen Song endg\xFCltig l\xF6schen?",former_purge_loses:"Dabei gehen {rated} Bewertungen und {plays} Wiedergaben verloren. Das l\xE4sst sich nicht zur\xFCcknehmen.",former_purged:"{n} Songs endg\xFCltig gel\xF6scht",kind_tag:"Tag",kind_purge:"Endg\xFCltig gel\xF6scht",tag_entry_created:"Tag angelegt",tag_entry_deleted:"Tag gel\xF6scht",tag_entry_songs:"Tags bei {n} Songs",purge_entry:"{n} Songs endg\xFCltig gel\xF6scht",not_undoable:"L\xE4sst sich nicht zur\xFCcknehmen",tag_share:"F\xFCr alle freigeben",tag_share_hint:"Alle Profile k\xF6nnen Songs damit markieren, auch aus dem Katalog. Ein Mix mit diesem Tag spielt alle markierten Songs, auch au\xDFerhalb der eigenen Mediathek.",tag_shared:"Freigegeben",tag_shared_hint:"Freigegeben: Du kannst Songs damit markieren. Umbenennen und Farbe \xE4ndern hat sich vorbehalten, wer ihn angelegt hat.",tag_open:"Alle d\xFCrfen bearbeiten",tag_open_hint:"Alle Profile k\xF6nnen den Tag umbenennen und seine Farbe \xE4ndern. Freigabe und L\xF6schen bleiben bei dir.",tag_open_hint_other:"Freigegeben und f\xFCr alle offen: Name und Farbe gelten f\xFCr alle. Freigabe und L\xF6schen bleiben bei der Person, die ihn angelegt hat.",tag_of:"von {name}",tag_not_owner:"Das kann nur, wer den Tag angelegt hat",mix_tags_shared:"Freigegebene Tags spielen alle markierten Songs, auch au\xDFerhalb deiner Mediathek.",rotation_interrupted:"Rotation pausiert",rotation_paused_short:"Pausiert",rotation_interrupted_toast:"Warteschlange ersetzt \xB7 Rotation pausiert",rotation_resume:"Fortsetzen",rotation_resume_long:"Rotation fortsetzen",rotation_dismiss:"Pausierte Rotation verwerfen",rotation_resumed:"Rotation geht nach dem weiter, was jetzt l\xE4uft",rotation_restored:"Alte Warteschlange ist zur\xFCck",rotation_too_late:"Zu sp\xE4t: Die alte Warteschlange l\xE4sst sich nicht mehr zur\xFCckholen",rotation_nothing_to_resume:"Hier gibt es keine Rotation zum Fortsetzen",add_library_short:"Zur Mediathek",shuffle_play:"Zuf\xE4llig",shuffle_play_long:"Zuf\xE4llig abspielen",shuffle_playing:"Spielt zuf\xE4llig: {title}",discover_reload:"Neu laden",discover_empty:"Gerade gibt es nichts zu entdecken. Folge K\xFCnstlern oder bewerte ein paar Songs, dann kommen Vorschl\xE4ge.",discover_new_releases:"Neu von deinen K\xFCnstlern",discover_fresh:"Neue Titel f\xFCr dich",discover_recent:"Zuletzt geh\xF6rt",discover_similar:"\xC4hnlich wie {name}",discover_for_you:"F\xFCr dich",discover_source_followed:"K\xFCnstler, denen du folgst",discover_source_similar:"\xC4hnliche K\xFCnstler beim Anbieter",cat_artist_one:"K\xFCnstler",cat_playlist_one:"Playlist",follow:"Folgen",following:"Gefolgt",unfollow:"Nicht mehr folgen",followed:"Du folgst {name}",unfollowed:"Du folgst {name} nicht mehr",follow_unavailable:"Diesem K\xFCnstler kann Mixtape nicht folgen: Der Anbieter nennt keine Ver\xF6ffentlichungen",follow_title:"K\xFCnstlern folgen",follow_hint:"Neue Alben und Singles der K\xFCnstler, denen du folgst, stehen unter \u201EEntdecken\u201C und kommen als Benachrichtigung. Mixtape schaut einmal am Tag nach.",follow_auto:"Automatisch folgen",follow_auto_from:"ab {n} \u2665",follow_off:"Aus",follow_auto_hint:"K\xFCnstlern mit so vielen Herzen folgt Mixtape von selbst. Entfernst du einen, kommt er nicht wieder.",follow_none:"Du folgst noch niemandem. \xD6ffne einen K\xFCnstler in der Mediathek und tippe auf \u201EFolgen\u201C.",follow_automatic:"automatisch",follow_new:"{n} neu",follow_checked:"Zuletzt gepr\xFCft: {when}",follow_never_checked:"Noch nicht gepr\xFCft",follow_check:"Jetzt pr\xFCfen",follow_found:"{n} neue Ver\xF6ffentlichungen gefunden",follow_nothing_new:"Nichts Neues",unfollow_question:"{name} nicht mehr folgen?",unfollow_question_auto:"{name} nicht mehr folgen? Mixtape folgt dann auch nicht mehr automatisch.",token_title:"Music Assistant",token_valid_until:"Token g\xFCltig bis",token_soon:"Noch {n} Tage. Home Assistant zeigt unter Reparaturen eine Meldung, \xFCber die du den neuen Token eintr\xE4gst.",token_expired:"Der Token ist abgelaufen. Home Assistant fragt nach einem neuen.",this_phone:"Dieses Handy",app_title:"App",app_signed_in:"Angemeldet als",app_server:"Home Assistant",app_device:"Ger\xE4t",app_sign_out:"Abmelden",app_sign_out_question:"Abmelden? Home Assistant und Music Assistant sperren den Zugang dieses Handys. Danach meldest du dich neu an.",kind_original:"Original",kind_remaster:"Remaster",kind_edit:"Edit",kind_extended:"Extended",kind_remix:"Remix",kind_live:"Live",kind_acoustic:"Akustik",kind_instrumental:"Instrumental",kind_demo:"Demo",kind_language:"Sprachfassung",kind_other:"Fassung",n_versions:"{n} Fassungen",versions_show:"Fassungen zeigen",versions_hide:"Fassungen ausblenden",dont_play:"Nicht spielen",title_info:"Info",play_as:"Abspielen als \u2026",queue_as:"Einreihen als \u2026",swap_version:"Andere Fassung",choose_version:"Welche Fassung?",always_this:"Immer diese",always_this_hint:"Dann spielt sie ohne Nachfrage.",version_play:"Abspielen",version_swap:"Tauschen",version_swapped:"In der Warteschlange: {title}",versions_none_playable:"Keine Fassung l\xE4sst sich spielen.",title_rating:"Bewertung des Titels",title_rating_hint:"Gilt f\xFCr alle Fassungen ohne eigene Bewertung.",title_rated:"Titel: {n} Sterne",title_rated_star:"Titel: 1 Stern",title_rating_cleared:"Bewertung des Titels entfernt",title_favorite_on:"Titel als Favorit markiert",title_favorite_off:"Titel ist kein Favorit mehr",inherits_stars:"Erbt {n} Sterne vom Titel",inherits_star:"Erbt 1 Stern vom Titel",inherits_heart:"Erbt das Herz vom Titel",versions_heading:"Fassungen",versions_separate:"Bei deiner Einstellung eigene Titel",preferred:"Bevorzugt",prefer:"Bevorzugen",prefer_reset:"Nicht mehr bevorzugen",split:"Herausl\xF6sen",reset_rule:"Zur\xFCcksetzen",title_details:"Details",source_gone:"nicht mehr da",title_own:"Eigener Titel, herausgel\xF6st",prefer_done:"{title} wird bevorzugt",prefer_always_done:"{title} spielt immer",prefer_reset_done:"Keine Fassung mehr bevorzugt",blocked_done:"{title} wird nicht mehr gespielt",unblocked_done:"{title} wird wieder gespielt",split_done:"{title} ist jetzt ein eigener Titel",reset_done:"Eigene Regel f\xFCr {title} vergessen",grouping:"Fassungen zusammenfassen",grouping_none:"Keine",grouping_edits:"Nur Edits",grouping_all:"Alle Fassungen",grouping_hint_none:"Jede Fassung ist ein eigener Titel.",grouping_hint_edits:"Remaster und Edits geh\xF6ren zum Original, Remixe und Live-Aufnahmen bleiben eigene Titel.",grouping_hint_all:"Alle Fassungen eines Songs bilden einen Titel. Rotation spielt davon jeweils eine.",open_items:"Offene Zuordnungen",open_items_hint:"Songs, die vermutlich dieselbe Aufnahme sind. Mixtape legt sie erst zusammen, wenn du es sagst.",open_items_none:"Keine offenen Fragen.",open_same_recording:"Dieselbe Aufnahme?",open_gap:"{n} s Unterschied",open_gap_none:"gleich lang",open_merge:"Gleiche Aufnahme",open_apart:"Verschieden",open_later:"Sp\xE4ter",open_ignore:"Nicht mehr fragen",open_merged:"Zusammengelegt",open_kept_apart:"Bleiben getrennt",open_put_off:"Auf sp\xE4ter verschoben",open_ignored:"Wird nicht mehr gefragt",open_later_mark:"sp\xE4ter",open_song_gone:"Song nicht mehr bekannt"},Zs={nothing_playing:"Nothing is playing",no_player:"No player chosen",player_missing:"Player not found",not_ready:"Mixtape is not set up or still starting",not_connected:"No connection to Music Assistant",play:"Play",pause:"Pause",next:"Next track",previous:"Previous track",rotation:"Rotation",rotation_start:"Start Rotation",stage_fold:"Fold the player",stage_unfold:"Unfold the player",rotation_stop:"Stop Rotation",rotation_on:"Rotation is running",rotation_off:"Rotation is off",rotation_custom:"Own settings",volume:"Volume",mute:"Mute",open_player:"Open the large player",close:"Close",up_next:"Up next",queue:"Queue",tab_short_queue:"Queue",mix:"Mix",settings:"Settings",tab_short_settings:"Settings",more_actions:"More actions",lyrics:"Lyrics",lyrics_none:"No lyrics found.",lyrics_from_lrclib:"Lyrics from LRCLIB",sleep_timer:"Sleep timer",sleep_off:"Off",sleep_minutes:"{n} min",sleep_left:"Stops in {time}",sleep_set:"Stops in {n} minutes",sleep_cleared:"Sleep timer off",radio:"More like this",radio_started:"Playing more like \u201C{title}\u201D",add_library:"Add to library",added_library:"\u201C{title}\u201D is in the library",add_playlist:"Add to playlist",added_playlist:"Added to \u201C{name}\u201D",no_playlists:"No playlist that can be changed.",play_on:"Play on another device",why:"Why this song?",why_rank:"Rank {rank} of {songs}",why_interval:"Comes up {when}",why_relative:"{n}\xD7 as often as an average song of the selection",why_rating:"Rating",why_age:"Age",why_skips:"Skipped",why_factor:"\xD7{n}",why_age_days:"{n} old",why_excluded:"With these settings this song does not come up.",why_plays:"{done} heard to the end, {skipped} skipped",ma_shuffle:"Music Assistant shuffle",repeat_off:"Repeat: off",repeat_all:"Repeat: all",repeat_one:"Repeat: one track",suggestions:"Keep listening",resume:"Resume",recent:"Recently played",cat_recent:"Discover",group:"Add to group",ungroup:"Remove from group",leave_group:"Leave group",listen_along:"Listen along",in_group:"In your group",grouped_with:"Listens along with \u201C{name}\u201D",stats:"Statistics",stats_songs:"songs",stats_rated:"rated",stats_favorites:"favorites",stats_plays:"plays",stats_hours:"hours heard",stats_days:"Plays in the last 14 days",stats_today:"today",stats_days_ago:"{n} days ago",stats_yesterday:"yesterday",stats_day_plays:"{n} plays",stats_ratings:"Spread of the ratings",stats_top_month:"Most played in the last 30 days",stats_top_ever:"Most played overall",stats_forgotten:"Not heard for a long time",stats_forgotten_hint:"Favorites and songs with 4 stars or more whose last play is the longest ago",stats_empty:"No plays logged yet.",stats_times:"{n}\xD7",refresh:"Refresh",source:"Source",source_library:"Whole library",rating_round:"Rating round",rating_round_hint:"Plays only songs that have no rating yet",only_unrated:"Only unrated songs",skip_learning:"Learn from skips",skip_learning_hint:"Songs that are skipped often come up less. Off by default.",curve:"How often by age",curve_hover:"{age} old: {n}\xD7 as often as the most often",age_now:"new",export:"Export",export_hint:"All songs with rating, heart, dates and plays",exported:"{n} songs saved in {path}",link_to:"Link",link_search:"Search a track in the library",linked:"Linked \u201C{title}\u201D",ed_lyrics_online:"Also load lyrics from LRCLIB",ed_pause_view:"After pausing",ed_pause_overlay:"Suggestions over the cover",ed_pause_none:"Show nothing",ed_effects:"Look",ed_effects_full:"Full effects",ed_effects_lite:"Lite mode for weak displays",library:"Library",search_placeholder:"Search library and catalog",clear:"Clear",cat_playlist:"Playlists",cat_album:"Albums",cat_artist:"Artists",cat_track:"Tracks",only_favorites:"Favorites only",empty_list:"Nothing found.",loading:"Loading \u2026",load_more:"Load more",back:"Back",play_all:"Play",add_end:"Add to end",added_end:"\u201C{title}\u201D is at the end",playing_now:"Playing \u201C{title}\u201D",replace_question:"Something is playing. Replace the queue?",replace:"Replace",rather_next:"Rather play next",waiting_question:"{n} songs wait in the queue. Replace them or start Rotation after them?",start_after:"Start after them",in_library:"In the library",need_player:"Choose a player first.",count_tracks:"{n} tracks",devices:"Devices",control:"Control",controlling:"Controlled here",bring_here:"Bring here",brought_here:"Brought the music from \u201C{name}\u201D",state_playing:"Playing",state_paused:"Paused",state_idle:"Ready",state_off:"Not reachable",no_devices:"No Music Assistant players found.",queue_empty:"The queue is empty.",queue_yours:"Queued by you",queue_auto:"Automatic",queue_more:"and {n} more",play_now:"Play now",play_next:"Play next",remove:"Remove",removed:"Removed \u201C{title}\u201D",moved_next:"\u201C{title}\u201D plays next",undo:"Undo",removed_mark:"Removed",drag_row:"Drag to move",move_up:"Move up",move_down:"Move down",failed:"That did not work: {detail}",rate:"Rate",favorite:"Favorite",rated_stars:"{n} stars",rated_star:"1 star",rated_none:"Rating cleared",favorite_on:"Marked as favorite",favorite_off:"Favorite removed",presets:"Presets",weighting:"Weighting",rating_strength:"Rating counts",rating_strength_low:"hardly",rating_strength_high:"a lot",steepness:"Age counts",steepness_low:"more older",steepness_high:"more new",date:"Age counted from",date_added:"Added",date_released:"Released",weight_favorite:"Favorites",weight_other:"Without a heart",weight_new:"Never heard to the end",details:"Fine tuning",peak:"Most often",peak_now:"the newest",curvature:"Curve",curvature_low:"levels out",curvature_high:"drops faster",unrated_stars:"Unrated counts as",filters:"Filters",added_last:"Added in the last",all:"all",months:"{n} months",month:"1 month",years:"{n} years",year:"1 year",min_rating:"At least",any:"any",include_unrated:"Play unrated songs",released_from:"Released from",released_to:"Released until",year_hint:"Year",genres:"Genres",options:"Repeats",repeat_hours:"Do not repeat a song for",off:"off",hours:"{n} hours",days:"{n} days",week:"1 week",artist_gap:"tracks between songs of one artist",preview:"How often a song comes up",preview_songs:"{n} songs in the selection, at about {p} songs a day",preview_empty:"No song is left with these filters.",group_month:"Up to 1 month old",group_months:"1 to 12 months old",group_years:"1 to 5 years old",group_decade:"Older than 5 years",group_count:"{n} songs",every_day_n:"about {n}\xD7 a day",every_day:"about daily",every_days:"every ~{n} days",every_weeks:"every ~{n} weeks",every_months:"every ~{n} months",every_year:"~once a year",every_years:"every ~{n} years",save_preset:"Save as preset",update_preset:"Update \u201C{name}\u201D",delete_preset:"Delete preset",delete_confirm:"Really delete \u201C{name}\u201D?",preset_name:"Name of the preset",save:"Save",cancel:"Cancel",delete:"Delete",saved:"Preset saved",rating_mode:"Rating style",mode_heart:"Heart",mode_stars:"Stars",threshold:"Favorite from",threshold_80:"4 stars",threshold_100:"5 stars",half_stars:"Half stars",changes:"All ratings are kept. {n} songs get heart and stars brought into line, also at the music provider.",changes_none:"All ratings are kept. Nothing changes.",apply:"Apply",applied:"Settings saved",view_numbers:"Numbers",view_history:"History",range_today:"Today",range_week:"7 days",range_month:"30 days",range_all:"All",filter_kind:"Kind",filter_origin:"Origin",all_kinds:"All kinds",all_origins:"Any origin",all_profiles:"All profiles",kind_rating:"Rating",kind_library:"Library",kind_preset:"Preset",kind_setting:"Rating style",kind_playlist:"Playlist",kind_link:"Link",kind_profile:"Profile",kind_undo:"Taken back",origin_card:"Card",origin_voice:"Voice",origin_action:"Action",origin_automation:"Automation",origin_sync:"Music Assistant",origin_system:"Mixtape",origin_undo:"Taking back",origin_legacy:"Before the log",history_empty:"No changes in this time",today:"Today",yesterday:"Yesterday",unrated:"unrated",on:"on",undone_mark:"taken back",show_parts:"Show {n} single ones",undo_change:"Take back",undo_shown:"Take back everything shown",undo_entry:"{n} changes taken back",undo_will:"{n} changes will be taken back.",undo_nothing:"There is nothing to take back here.",undo_conflicts:"{n} of them were changed again since and stay as they are now, unless you choose \u201CAll the same\u201D.",undo_impossible:"{n} cannot be taken back, such as links.",undo_outside:"What reached Music Assistant is set back there too.",undo_without_changed:"Without the changed ones",undo_anyway:"All the same",undone_done:"{n} changes taken back",undone_failed:"{n} taken back, {failed} failed at Music Assistant",songs_in:"{n} songs into the library",songs_out:"{n} songs out of the library",library_in:"Into the library",library_out:"Out of the library",library_copied:"Library of {name} taken over",preset_created:"Created",preset_deleted:"Deleted",preset_changed:"Changed",playlist_added:"{n} songs added",linked_with:"Linked with {title}",same_recordings:"{n} identical recordings merged",same_recordings_detail:"Single and album, same length",user_assigned:"User given to a profile",profile_created:"Profile created",profile_deleted:"Profile deleted",rating_profile_hint:"Applies to your profile {name}.",plays_for:"Playing for {name}",profile:"Profile",profile_hint_main:"Your library and your hearts are those of Music Assistant.",profile_hint_own:"Your library lives in Mixtape. What you add or heart does not reach the provider's account.",profile_name:"Name",profile_saved:"Saved",copy_library:"Take over a library",copy_library_hint:"Brings the songs of another profile into your library, without ratings and hearts.",copy_from:"From",copy_all:"All songs",copy_favorites:"Only favorites",copied:"{n} songs taken over",profiles_admin:"Manage profiles",people:"People",people_hint:"Whoever signs in to Home Assistant acts as the chosen profile. That way a user for a shared screen counts as you.",own_new_profile:"Own profile (new)",not_used_yet:"Not used yet",profiles_list:"Profiles",main_badge:"Main profile",delete_profile_question:"Delete \u201C{name}\u201D with its library, ratings, presets and plays?",deleted_profile:"Profile \u201C{name}\u201D deleted",player_defaults:"Players",player_defaults_hint:"Whom a player plays for while nobody has started music on it.",ed_entity:"Music Assistant player",ed_entity_help:"Leave empty to pick the player through View Assist or the first one that plays.",ed_size:"Size",ed_size_auto:"Automatic, by the space",ed_size_icon:"Icon only",ed_size_mini:"Mini",ed_size_compact:"Compact",ed_size_medium:"Medium",ed_size_large:"Large",ed_view_assist_sensor:"View Assist sensor",ed_fallback_entity:"Fallback player",ed_show_next:"Show \u201CUp next\u201D",ed_show_volume:"Show volume",ed_swipe:"Swipe for next and previous",ed_accent_from_cover:"Accent colour from the cover",card_description:"Player for Music Assistant with ratings and Rotation",remove_library:"Remove from library",remove_library_question:"Remove \u201C{title}\u201D from the library? It also leaves your music service. Mixtape keeps its rating, date added and plays.",removed_library:"\u201C{title}\u201D is no longer in the library",back_in_library:"\u201C{title}\u201D is back in the library",prefs:"Controls",prefs_hint:"Applies to this device only.",pref_confirm_remove:"Ask before removing from the library",pref_swipe_right:"Full swipe right in the library",this_device_is:"This device is",group_tag:"Group",group_volume:"Whole group",edit_members:"Edit members",group_changed:"changed",group_adopt:"Keep for {name}",group_reset_button:"Reset",group_adopted:"\u201C{name}\u201D keeps the new members",group_reset:"\u201C{name}\u201D is back as kept",group_rejoin:"Bring back",plays_elsewhere:"plays something else now",group_lost_one:"{name} cannot be reached and is not playing along",group_lost:"{n} devices cannot be reached and are not playing along",sleep_set_group:"The group stops in {n} minutes",rotation_started_on:"Rotation runs on {name}",rotation_stopped:"Rotation stopped",group_options:"Save, rename or delete the group",group_restore_hint:"Tap: bring the group together \xB7 Hold: rename or delete",pref_room_headings:"Room names in the device list",group_save:"Save group",group_name:"Name of the group",group_saved:"Group \u201C{name}\u201D saved",group_deleted:"Group \u201C{name}\u201D deleted",group_restore:"Bring the group together",group_restored:"Group \u201C{name}\u201D brought together",no_room:"No room",rename:"Rename",dissolve_group:"Dissolve group",devices_gone:"Not reachable ({n})",unmute:"Unmute",this_device_auto:"Automatic (what is playing)",this_device:"This device",new_playlist:"New playlist \u2026",playlist_name:"Playlist name",create:"Create",added_new_playlist:"\u201C{title}\u201D is in the new playlist \u201C{name}\u201D",lyrics_offset_later:"Lyrics {n} s later",lyrics_offset_earlier:"Lyrics {n} s earlier",lyrics_offset_none:"Lyrics without offset",lyrics_later:"Lyrics later",lyrics_earlier:"Lyrics earlier",radio_like:"Songs like \u201C{title}\u201D",radio_source:"Source",radio_library:"Only my library",radio_catalog:"Everything",radio_now:"Play now",radio_queued:"{n} similar songs queued",radio_playing:"{n} similar songs playing now",radio_none:"No similar songs found",radio_removed:"The similar songs are removed again",card_updated:"Mixtape was updated.",reload:"Reload",later:"Later",in_your_library:"In your library",in_catalog:"In the {provider} catalog",in_catalog_any:"In the provider's catalog",rate_song:"Rate \u201C{title}\u201D",why_short:"Why?",tags:"Tags",tag_new:"New tag",tag_name:"Tag name",tag_color:"Colour",color_red:"Red",color_orange:"Orange",color_yellow:"Yellow",color_green:"Green",color_teal:"Teal",color_blue:"Blue",color_purple:"Purple",color_pink:"Pink",color_brown:"Brown",color_grey:"Grey",tags_none_yet:"No tags yet. Make the first one, for example \u201CParty\u201D or \u201CCalm\u201D.",tags_no_songs:"There is no song here that can be tagged.",tags_hint:"Words of your own, with a colour. Give them in the rating window, in the menu or to many songs at once, and choose by them in the mix.",tag_exists:"There already is a tag \u201C{name}\u201D",tag_given:"\u201C{name}\u201D given to {n} songs",tag_taken:"\u201C{name}\u201D taken from {n} songs",tag_saved:"\u201C{name}\u201D saved",tag_created:"\u201C{name}\u201D made",tag_deleted:"\u201C{name}\u201D deleted",tag_delete_question:"Delete \u201C{name}\u201D? {n} songs lose the tag. The history can take this back.",tag_delete_question_empty:"Delete \u201C{name}\u201D?",n_songs:"{n} songs",tags_menu:"Tags \u2026",tags_all_songs:"Tags for all songs",tags_for:"Tags for {title}",tags_n_songs:"Tags for {n} songs",cat_tag:"Tags",select:"Select",selected_n:"{n} selected",select_all:"All",select_none:"None",done:"Done",select_hint:"Tap songs to select them.",mix_tags:"Tags",mix_tags_hint:"Tap: with the tag, again: without it, a third time: either.",mix_tags_none:"No tags yet. Make them in the settings or in the rating window.",mix_tags_match:"Songs with",mix_tags_any:"any of them",mix_tags_all:"all of them",mix_tag_with:"with {name}",mix_tag_without:"without {name}",former:"Former songs",former_hint:"Songs outside your library that Mixtape knows something about: removed ones and rated ones. The list never empties by itself.",former_search:"Search former songs",former_filter:"Which songs",former_filter_all:"All",former_filter_removed:"Removed",former_filter_never:"Never in the library",former_sort:"Sort by",former_sort_removed:"Last removed",former_sort_added:"Added",former_sort_rating:"Rating",former_sort_plays:"Plays",former_sort_title:"Title",former_rated:"Only rated ones",former_none:"No former songs.",former_none_found:"Nothing found.",former_count:"{n} songs",former_added:"added {date}",former_removed:"removed {date}",former_never:"never in the library",former_play:"{n} play",former_plays:"{n} plays",former_listen:"Listen",former_restore:"Add back",former_restored:"\u201C{title}\u201D is back in the library",former_restore_failed:"\u201C{title}\u201D could not be added back",former_delete:"Delete for good",former_delete_question:"Delete \u201C{title}\u201D for good? Rating, dates, plays and tags are lost. This cannot be taken back.",former_deleted:"\u201C{title}\u201D deleted for good",former_link_hint:"Link the song to the matching track of the library. Rating, dates and plays move over to it.",former_purge:"Empty",former_purge_hint:"Deletes former songs for good, with everything Mixtape knows about them.",former_purge_30:"Removed over 30 days ago",former_purge_182:"Removed over 6 months ago",former_purge_365:"Removed over a year ago",former_purge_all:"All",former_purge_nothing:"There are no such songs.",former_purge_question:"Delete {n} songs for good?",former_purge_question_one:"Delete one song for good?",former_purge_loses:"{rated} ratings and {plays} plays are lost with them. This cannot be taken back.",former_purged:"{n} songs deleted for good",kind_tag:"Tag",kind_purge:"Deleted for good",tag_entry_created:"Tag made",tag_entry_deleted:"Tag deleted",tag_entry_songs:"Tags of {n} songs",purge_entry:"{n} songs deleted for good",not_undoable:"Cannot be taken back",tag_share:"Share with everybody",tag_share_hint:"Every profile can mark songs with it, catalog songs too. A mix with this tag plays every marked song, also outside one's own library.",tag_shared:"Shared",tag_shared_hint:"Shared: you can mark songs with it. Renaming and recolouring are kept to whoever made it.",tag_open:"Everybody may edit",tag_open_hint:"Every profile can rename the tag and change its colour. Sharing and deleting stay with you.",tag_open_hint_other:"Shared and open to everybody: name and colour apply to all. Sharing and deleting stay with whoever made it.",tag_of:"by {name}",tag_not_owner:"Only whoever made the tag can do that",mix_tags_shared:"Shared tags play every marked song, also outside your library.",rotation_interrupted:"Rotation paused",rotation_paused_short:"Paused",rotation_interrupted_toast:"Queue replaced \xB7 Rotation paused",rotation_resume:"Resume",rotation_resume_long:"Resume Rotation",rotation_dismiss:"Discard the paused Rotation",rotation_resumed:"Rotation goes on after what plays now",rotation_restored:"The old queue is back",rotation_too_late:"Too late: the old queue cannot come back any more",rotation_nothing_to_resume:"There is no Rotation to resume here",add_library_short:"Add to library",shuffle_play:"Shuffle",shuffle_play_long:"Play shuffled",shuffle_playing:"Playing shuffled: {title}",discover_reload:"Reload",discover_empty:"Nothing to discover right now. Follow artists or rate a few songs, and suggestions will come.",discover_new_releases:"New from your artists",discover_fresh:"Fresh tracks for you",discover_recent:"Recently played",discover_similar:"Similar to {name}",discover_for_you:"For you",discover_source_followed:"Artists you follow",discover_source_similar:"Similar artists at the provider",cat_artist_one:"Artist",cat_playlist_one:"Playlist",follow:"Follow",following:"Following",unfollow:"Unfollow",followed:"You follow {name}",unfollowed:"You no longer follow {name}",follow_unavailable:"Mixtape cannot follow this artist: the provider lists no releases",follow_title:"Following artists",follow_hint:"New albums and singles of the artists you follow show under \u201CDiscover\u201D and come as a notification. Mixtape looks once a day.",follow_auto:"Follow automatically",follow_auto_from:"from {n} \u2665",follow_off:"Off",follow_auto_hint:"Mixtape follows artists with this many hearts by itself. One you remove does not come back.",follow_none:"You follow nobody yet. Open an artist in the library and tap \u201CFollow\u201D.",follow_automatic:"automatic",follow_new:"{n} new",follow_checked:"Last checked: {when}",follow_never_checked:"Not checked yet",follow_check:"Check now",follow_found:"Found {n} new releases",follow_nothing_new:"Nothing new",unfollow_question:"Stop following {name}?",unfollow_question_auto:"Stop following {name}? Mixtape then stops following them automatically too.",token_title:"Music Assistant",token_valid_until:"Token valid until",token_soon:"{n} days left. Home Assistant shows a notice under Repairs where you enter the new token.",token_expired:"The token has run out. Home Assistant asks for a new one.",this_phone:"This phone",app_title:"App",app_signed_in:"Signed in as",app_server:"Home Assistant",app_device:"Device",app_sign_out:"Sign out",app_sign_out_question:"Sign out? Home Assistant and Music Assistant block this phone's access. Afterwards you sign in again.",kind_original:"Original",kind_remaster:"Remaster",kind_edit:"Edit",kind_extended:"Extended",kind_remix:"Remix",kind_live:"Live",kind_acoustic:"Acoustic",kind_instrumental:"Instrumental",kind_demo:"Demo",kind_language:"Language version",kind_other:"Version",n_versions:"{n} versions",versions_show:"Show versions",versions_hide:"Hide versions",dont_play:"Don't play",title_info:"Info",play_as:"Play as \u2026",queue_as:"Queue as \u2026",swap_version:"Other version",choose_version:"Which version?",always_this:"Always this one",always_this_hint:"It then plays without asking.",version_play:"Play",version_swap:"Swap",version_swapped:"In the queue: {title}",versions_none_playable:"No version can be played.",title_rating:"Title rating",title_rating_hint:"Applies to all versions without a rating of their own.",title_rated:"Title: {n} stars",title_rated_star:"Title: 1 star",title_rating_cleared:"Title rating cleared",title_favorite_on:"Title marked as favorite",title_favorite_off:"Title is no favorite any more",inherits_stars:"Inherits {n} stars from the title",inherits_star:"Inherits 1 star from the title",inherits_heart:"Inherits the heart from the title",versions_heading:"Versions",versions_separate:"Separate titles at your setting",preferred:"Preferred",prefer:"Prefer",prefer_reset:"Stop preferring",split:"Take out",reset_rule:"Reset",title_details:"Details",source_gone:"gone",title_own:"A title of its own, taken out",prefer_done:"{title} is preferred",prefer_always_done:"{title} always plays",prefer_reset_done:"No version preferred any more",blocked_done:"{title} won't be played",unblocked_done:"{title} plays again",split_done:"{title} is now a title of its own",reset_done:"Own rule for {title} forgotten",grouping:"Group versions",grouping_none:"None",grouping_edits:"Edits only",grouping_all:"All versions",grouping_hint_none:"Every version is a title of its own.",grouping_hint_edits:"Remasters and edits belong to the original; remixes and live recordings stay titles of their own.",grouping_hint_all:"All versions of a song form one title. Rotation plays one of them at a time.",open_items:"Open questions",open_items_hint:"Songs that are probably the same recording. Mixtape only merges them when you say so.",open_items_none:"No open questions.",open_same_recording:"The same recording?",open_gap:"{n} s apart",open_gap_none:"same length",open_merge:"Same recording",open_apart:"Different",open_later:"Later",open_ignore:"Don't ask again",open_merged:"Merged",open_kept_apart:"Kept apart",open_put_off:"Put off for later",open_ignored:"Won't be asked again",open_later_mark:"later",open_song_gone:"Song no longer known"};function St(d,o){return!o||!Number.isFinite(o)||o<=0?null:o<.75?d("every_day_n",{n:Math.round(1/o)}):o<1.5?d("every_day"):o<10?d("every_days",{n:Math.round(o)}):o<45?d("every_weeks",{n:Math.round(o/7)}):o<320?d("every_months",{n:Math.round(o/30.44)}):o<550?d("every_year"):d("every_years",{n:Math.round(o/365.25)})}function x(d){let o=(d?.language??navigator.language??"en").toLowerCase().startsWith("de")?dn:Zs;return(e,t)=>{let s=o[e]??Zs[e]??e;if(t)for(let[i,n]of Object.entries(t))s=s.replace(`{${i}}`,String(n));return s}}var pn={play:"M8,5.14V19.14L19,12.14L8,5.14Z",pause:"M14,19H18V5H14M6,19H10V5H6V19Z",next:"M16,18H18V6H16M6,18L14.5,12L6,6V18Z",prev:"M6,18V6H8V18H6M9.5,12L18,6V18L9.5,12Z",shuffle:"M17,3L22.25,7.5L17,12L22.25,16.5L17,21V18H14.26L11.44,15.18L13.56,13.06L15.5,15H17V12L17,9H15.5L6.5,18H2V15H5.26L14.26,6H17V3M2,6H6.5L9.32,8.82L7.2,10.94L5.26,9H2V6Z",heart:"M12,21.35L10.55,20.03C5.4,15.36 2,12.27 2,8.5C2,5.41 4.42,3 7.5,3C9.24,3 10.91,3.81 12,5.08C13.09,3.81 14.76,3 16.5,3C19.58,3 22,5.41 22,8.5C22,12.27 18.6,15.36 13.45,20.03L12,21.35Z",heartOutline:"M12.1,18.55L12,18.65L11.89,18.55C7.14,14.24 4,11.39 4,8.5C4,6.5 5.5,5 7.5,5C9.04,5 10.54,6 11.07,7.36H12.93C13.46,6 14.96,5 16.5,5C18.5,5 20,6.5 20,8.5C20,11.39 16.86,14.24 12.1,18.55M16.5,3C14.76,3 13.09,3.81 12,5.08C10.91,3.81 9.24,3 7.5,3C4.42,3 2,5.41 2,8.5C2,12.27 5.4,15.36 10.55,20.03L12,21.35L13.45,20.03C18.6,15.36 22,12.27 22,8.5C22,5.41 19.58,3 16.5,3Z",star:"M12,17.27L18.18,21L16.54,13.97L22,9.24L14.81,8.62L12,2L9.19,8.62L2,9.24L7.45,13.97L5.82,21L12,17.27Z",starOutline:"M12,15.39L8.24,17.66L9.23,13.38L5.91,10.5L10.29,10.13L12,6.09L13.71,10.13L18.09,10.5L14.77,13.38L15.76,17.66M22,9.24L14.81,8.63L12,2L9.19,8.63L2,9.24L7.45,13.97L5.82,21L12,17.27L18.18,21L16.54,13.97L22,9.24Z",starHalf:"M12,15.4V6.1L13.71,10.13L18.09,10.5L14.77,13.39L15.76,17.67M22,9.24L14.81,8.63L12,2L9.19,8.63L2,9.24L7.45,13.97L5.82,21L12,17.27L18.18,21L16.54,13.97L22,9.24Z",queue:"M15,6H3V8H15V6M15,10H3V12H15V10M3,16H11V14H3V16M17,6V14.18C16.69,14.07 16.35,14 16,14A3,3 0 0,0 13,17A3,3 0 0,0 16,20A3,3 0 0,0 19,17V8H22V6H17Z",close:"M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",expand:"M10,21V19H6.41L10.91,14.5L9.5,13.09L5,17.59V14H3V21H10M14.5,10.91L19,6.41V10H21V3H14V5H17.59L13.09,9.5L14.5,10.91Z",volume:"M14,3.23V5.29C16.89,6.15 19,8.83 19,12C19,15.17 16.89,17.84 14,18.7V20.77C18,19.86 21,16.28 21,12C21,7.72 18,4.14 14,3.23M16.5,12C16.5,10.23 15.5,8.71 14,7.97V16C15.5,15.29 16.5,13.76 16.5,12M3,9V15H7L12,20V4L7,9H3Z",volumeOff:"M12,4L9.91,6.09L12,8.18M4.27,3L3,4.27L7.73,9H3V15H7L12,20V13.27L16.25,17.53C15.58,18.04 14.83,18.46 14,18.7V20.77C15.38,20.45 16.63,19.82 17.68,18.96L19.73,21L21,19.73L12,10.73M19,12C19,12.94 18.8,13.82 18.46,14.64L19.97,16.15C20.62,14.91 21,13.5 21,12C21,7.72 18,4.14 14,3.23V5.29C16.89,6.15 19,8.83 19,12M16.5,12C16.5,10.23 15.5,8.71 14,7.97V10.18L16.45,12.63C16.5,12.43 16.5,12.21 16.5,12Z",playNext:"M3 10H14V12H3V10M3 6H14V8H3V6M3 14H10V16H3V14M16 13V21L22 17L16 13Z",music:"M12 3V13.55C11.41 13.21 10.73 13 10 13C7.79 13 6 14.79 6 17S7.79 21 10 21 14 19.21 14 17V7H18V3H12Z",tune:"M3,17V19H9V17H3M3,5V7H13V5H3M13,21V19H21V17H13V15H11V21H13M7,9V11H3V13H7V15H9V9H7M21,13V11H11V13H21M15,9H17V7H21V5H17V3H15V9Z",trash:"M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z",check:"M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z",alert:"M12,2L1,21H23M12,6L19.53,19H4.47M11,10V14H13V10M11,16V18H13V16",search:"M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z",back:"M15.41,16.58L10.83,12L15.41,7.41L14,6L8,12L14,18L15.41,16.58Z",addEnd:"M3 16H10V14H3M18 14V10H16V14H12V16H16V20H18V16H22V14M14 6H3V8H14M14 10H3V12H14V10Z",more:"M12,16A2,2 0 0,1 14,18A2,2 0 0,1 12,20A2,2 0 0,1 10,18A2,2 0 0,1 12,16M12,10A2,2 0 0,1 14,12A2,2 0 0,1 12,14A2,2 0 0,1 10,12A2,2 0 0,1 12,10M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8A2,2 0 0,1 10,6A2,2 0 0,1 12,4Z",quote:"M9 22C8.4 22 8 21.6 8 21V18H4C2.9 18 2 17.1 2 16V4C2 2.9 2.9 2 4 2H20C21.1 2 22 2.9 22 4V16C22 17.1 21.1 18 20 18H13.9L10.2 21.7C10 21.9 9.8 22 9.5 22H9M10 16V19.1L13.1 16H20V4H4V16H10M16.3 6L14.9 9H17V13H13V8.8L14.3 6H16.3M10.3 6L8.9 9H11V13H7V8.8L8.3 6H10.3Z",sleep:"M18.73,18C15.4,21.69 9.71,22 6,18.64C2.33,15.31 2.04,9.62 5.37,5.93C6.9,4.25 9,3.2 11.27,3C7.96,6.7 8.27,12.39 12,15.71C13.63,17.19 15.78,18 18,18C18.25,18 18.5,18 18.73,18Z",radio:"M19,1L17.74,3.75L15,5L17.74,6.26L19,9L20.25,6.26L23,5L20.25,3.75M9,4L6.5,9.5L1,12L6.5,14.5L9,20L11.5,14.5L17,12L11.5,9.5M19,15L17.74,17.74L15,19L17.74,20.25L19,23L20.25,20.25L23,19L20.25,17.74",libAdd:"M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M13,7H11V11H7V13H11V17H13V13H17V11H13V7Z",help:"M10,19H13V22H10V19M12,2C17.35,2.22 19.68,7.62 16.5,11.67C15.67,12.67 14.33,13.33 13.67,14.17C13,15 13,16 13,17H10C10,15.33 10,13.92 10.67,12.92C11.33,11.92 12.67,11.33 13.5,10.67C15.92,8.43 15.32,5.26 12,5A3,3 0 0,0 9,8H6A6,6 0 0,1 12,2Z",speakers:"M14,10A3,3 0 0,0 11,13A3,3 0 0,0 14,16A3,3 0 0,0 17,13A3,3 0 0,0 14,10M14,18A5,5 0 0,1 9,13A5,5 0 0,1 14,8A5,5 0 0,1 19,13A5,5 0 0,1 14,18M14,2A2,2 0 0,1 16,4A2,2 0 0,1 14,6A2,2 0 0,1 12,4A2,2 0 0,1 14,2M19,0H9A2,2 0 0,0 7,2V18A2,2 0 0,0 9,20H19A2,2 0 0,0 21,18V2A2,2 0 0,0 19,0M5,22H17V24H5A2,2 0 0,1 3,22V4H5",repeat:"M17,17H7V14L3,18L7,22V19H19V13H17M7,7H17V10L21,6L17,2V5H5V11H7V7Z",repeatOnce:"M13,15V9H12L10,10V11H11.5V15M17,17H7V14L3,18L7,22V19H19V13H17M7,7H17V10L21,6L17,2V5H5V11H7V7Z",chart:"M22,21H2V3H4V19H6V10H10V19H12V6H16V19H18V14H22V21Z",undo:"M12.5,8C9.85,8 7.45,9 5.6,10.6L2,7V16H11L7.38,12.38C8.77,11.22 10.54,10.5 12.5,10.5C16.04,10.5 19.05,12.81 20.1,16L22.47,15.22C21.08,11.03 17.15,8 12.5,8Z",account:"M12,4A4,4 0 0,1 16,8A4,4 0 0,1 12,12A4,4 0 0,1 8,8A4,4 0 0,1 12,4M12,14C16.42,14 20,15.79 20,18V20H4V18C4,15.79 7.58,14 12,14Z",link:"M3.9,12C3.9,10.29 5.29,8.9 7,8.9H11V7H7A5,5 0 0,0 2,12A5,5 0 0,0 7,17H11V15.1H7C5.29,15.1 3.9,13.71 3.9,12M8,13H16V11H8V13M17,7H13V8.9H17C18.71,8.9 20.1,10.29 20.1,12C20.1,13.71 18.71,15.1 17,15.1H13V17H17A5,5 0 0,0 22,12A5,5 0 0,0 17,7Z",download:"M5,20H19V18H5M19,9H15V3H9V9H5L12,16L19,9Z",chevron:"M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z",minus:"M19,13H5V11H19V13Z",plus:"M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",libRemove:"M2,6V8H14V6H2M2,10V12H11V10H2M14.17,10.76L12.76,12.17L15.59,15L12.76,17.83L14.17,19.24L17,16.41L19.83,19.24L21.24,17.83L18.41,15L21.24,12.17L19.83,10.76L17,13.59L14.17,10.76M2,14V16H11V14H2Z",playlistAdd:"M3,16H10V14H3M18,14V10H16V14H12V16H16V20H18V16H22V14M14,6H3V8H14M14,10H3V12H14V10Z",drag:"M21,11H3V9H21V11M21,13H3V15H21V13Z",devSpeaker:"M12,12A3,3 0 0,0 9,15A3,3 0 0,0 12,18A3,3 0 0,0 15,15A3,3 0 0,0 12,12M12,20A5,5 0 0,1 7,15A5,5 0 0,1 12,10A5,5 0 0,1 17,15A5,5 0 0,1 12,20M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8C10.89,8 10,7.1 10,6C10,4.89 10.89,4 12,4M17,2H7C5.89,2 5,2.89 5,4V20A2,2 0 0,0 7,22H17A2,2 0 0,0 19,20V4C19,2.89 18.1,2 17,2Z",devTv:"M21,17H3V5H21M21,3H3A2,2 0 0,0 1,5V17A2,2 0 0,0 3,19H8V21H16V19H21A2,2 0 0,0 23,17V5A2,2 0 0,0 21,3Z",devWeb:"M16.36,14C16.44,13.34 16.5,12.68 16.5,12C16.5,11.32 16.44,10.66 16.36,10H19.74C19.9,10.64 20,11.31 20,12C20,12.69 19.9,13.36 19.74,14M14.59,19.56C15.19,18.45 15.65,17.25 15.97,16H18.92C17.96,17.65 16.43,18.93 14.59,19.56M14.34,14H9.66C9.56,13.34 9.5,12.68 9.5,12C9.5,11.32 9.56,10.65 9.66,10H14.34C14.43,10.65 14.5,11.32 14.5,12C14.5,12.68 14.43,13.34 14.34,14M12,19.96C11.17,18.76 10.5,17.43 10.09,16H13.91C13.5,17.43 12.83,18.76 12,19.96M8,8H5.08C6.03,6.34 7.57,5.06 9.4,4.44C8.8,5.55 8.35,6.75 8,8M5.08,16H8C8.35,17.25 8.8,18.45 9.4,19.56C7.57,18.93 6.03,17.65 5.08,16M4.26,14C4.1,13.36 4,12.69 4,12C4,11.31 4.1,10.64 4.26,10H7.64C7.56,10.66 7.5,11.32 7.5,12C7.5,12.68 7.56,13.34 7.64,14M12,4.03C12.83,5.23 13.5,6.57 13.91,8H10.09C10.5,6.57 11.17,5.23 12,4.03M18.92,8H15.97C15.65,6.75 15.19,5.55 14.59,4.44C16.43,5.07 17.96,6.34 18.92,8M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z",devReceiver:"M20,7H4A2,2 0 0,0 2,9V15A2,2 0 0,0 4,17H5V18C5,18.6 5.4,19 6,19H8C8.6,19 9,18.6 9,18V17H15V18C15,18.6 15.4,19 16,19H18C18.6,19 19,18.6 19,18V17H20A2,2 0 0,0 22,15V9A2,2 0 0,0 20,7M14,12H4V10H14V12M18,13A2,2 0 0,1 16,11A2,2 0 0,1 18,9A2,2 0 0,1 20,11A2,2 0 0,1 18,13M6,15H4V14H6V15M10,15H8V14H10V15M14,15H12V14H14V15Z",devGroup:"M14,10A3,3 0 0,0 11,13A3,3 0 0,0 14,16A3,3 0 0,0 17,13A3,3 0 0,0 14,10M14,18A5,5 0 0,1 9,13A5,5 0 0,1 14,8A5,5 0 0,1 19,13A5,5 0 0,1 14,18M14,2A2,2 0 0,1 16,4A2,2 0 0,1 14,6A2,2 0 0,1 12,4A2,2 0 0,1 14,2M19,0H9A2,2 0 0,0 7,2V18A2,2 0 0,0 9,20H19A2,2 0 0,0 21,18V2A2,2 0 0,0 19,0M5,22H17V24H5A2,2 0 0,1 3,22V4H5",devLaptop:"M4,6H20V16H4M20,18A2,2 0 0,0 22,16V6C22,4.89 21.1,4 20,4H4C2.89,4 2,4.89 2,6V16A2,2 0 0,0 4,18H0V20H24V18H20Z",devLights:"M15 14V16A1 1 0 0 1 14 17H10A1 1 0 0 1 9 16V14A5 5 0 1 1 15 14M14 18H10V19A1 1 0 0 0 11 20H13A1 1 0 0 0 14 19M7 19V18H5V19A1 1 0 0 0 6 20H7.17A2.93 2.93 0 0 1 7 19M5 10A6.79 6.79 0 0 1 5.68 7A4 4 0 0 0 4 14.45V16A1 1 0 0 0 5 17H7V14.88A6.92 6.92 0 0 1 5 10M17 18V19A2.93 2.93 0 0 1 16.83 20H18A1 1 0 0 0 19 19V18M18.32 7A6.79 6.79 0 0 1 19 10A6.92 6.92 0 0 1 17 14.88V17H19A1 1 0 0 0 20 16V14.45A4 4 0 0 0 18.32 7Z",devSmart:"M16.5 3H21.5C22.3 3 23 3.7 23 4.5V7.5C23 8.3 22.3 9 21.5 9H18L15 12V4.5C15 3.7 15.7 3 16.5 3M3 3C1.9 3 1 3.9 1 5V19C1 20.1 1.9 21 3 21H11C12.1 21 13 20.1 13 19V5C13 3.9 12.1 3 11 3H3M7 5C8.1 5 9 5.9 9 7S8.1 9 7 9 5 8.1 5 7 5.9 5 7 5M7 11C9.2 11 11 12.8 11 15S9.2 19 7 19 3 17.2 3 15 4.8 11 7 11M7 13C5.9 13 5 13.9 5 15S5.9 17 7 17 9 16.1 9 15 8.1 13 7 13",devTablet:"M19,18H5V6H19M21,4H3C1.89,4 1,4.89 1,6V18A2,2 0 0,0 3,20H21A2,2 0 0,0 23,18V6C23,4.89 22.1,4 21,4Z",save:"M15,9H5V5H15M12,19A3,3 0 0,1 9,16A3,3 0 0,1 12,13A3,3 0 0,1 15,16A3,3 0 0,1 12,19M17,3H5C3.89,3 3,3.9 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V7L17,3Z",linkOff:"M17,7H13V8.9H17C18.71,8.9 20.1,10.29 20.1,12C20.1,13.43 19.12,14.63 17.79,15L19.25,16.44C20.88,15.61 22,13.95 22,12A5,5 0 0,0 17,7M16,11H13.81L15.81,13H16V11M2,4.27L5.11,7.38C3.29,8.12 2,9.91 2,12A5,5 0 0,0 7,17H11V15.1H7C5.29,15.1 3.9,13.71 3.9,12C3.9,10.41 5.11,9.1 6.66,8.93L8.73,11H8V13H10.73L13,15.27V17H14.73L18.74,21L20,19.74L3.27,3L2,4.27Z",headphones:"M12,1C7,1 3,5 3,10V17A3,3 0 0,0 6,20H9V12H5V10A7,7 0 0,1 12,3A7,7 0 0,1 19,10V12H15V20H18A3,3 0 0,0 21,17V10C21,5 16.97,1 12,1Z",bringHere:"M20,5.41L18.59,4L7,15.59V9H5V19H15V17H8.41L20,5.41Z",remoteTv:"M9,2C7.89,2 7,2.89 7,4V20C7,21.11 7.89,22 9,22H15C16.11,22 17,21.11 17,20V4C17,2.89 16.11,2 15,2H13V4H11V2H9M11,6H13V8H15V10H13V12H11V10H9V8H11V6M9,14H11V16H9V14M13,14H15V16H13V14M9,18H11V20H9V18M13,18H15V20H13V18Z",remote:"M12,0C8.96,0 6.21,1.23 4.22,3.22L5.63,4.63C7.26,3 9.5,2 12,2C14.5,2 16.74,3 18.36,4.64L19.77,3.23C17.79,1.23 15.04,0 12,0M7.05,6.05L8.46,7.46C9.37,6.56 10.62,6 12,6C13.38,6 14.63,6.56 15.54,7.46L16.95,6.05C15.68,4.78 13.93,4 12,4C10.07,4 8.32,4.78 7.05,6.05M12,15A2,2 0 0,1 10,13A2,2 0 0,1 12,11A2,2 0 0,1 14,13A2,2 0 0,1 12,15M15,9H9A1,1 0 0,0 8,10V22A1,1 0 0,0 9,23H15A1,1 0 0,0 16,22V10A1,1 0 0,0 15,9Z",phone:"M17,19H7V5H17M17,1H7C5.89,1 5,1.89 5,3V21A2,2 0 0,0 7,23H17A2,2 0 0,0 19,21V3C19,1.89 18.1,1 17,1Z",settings:"M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z",arrowUp:"M13,20H11V8L5.5,13.5L4.08,12.08L12,4.16L19.92,12.08L18.5,13.5L13,8V20Z",arrowDown:"M11,4H13V16L18.5,10.5L19.92,11.92L12,19.84L4.08,11.92L5.5,10.5L11,16V4Z",tag:"M5.5,7A1.5,1.5 0 0,1 4,5.5A1.5,1.5 0 0,1 5.5,4A1.5,1.5 0 0,1 7,5.5A1.5,1.5 0 0,1 5.5,7M21.41,11.58L12.41,2.58C12.05,2.22 11.55,2 11,2H4C2.89,2 2,2.89 2,4V11C2,11.55 2.22,12.05 2.59,12.41L11.58,21.41C11.95,21.77 12.45,22 13,22C13.55,22 14.05,21.77 14.41,21.41L21.41,14.41C21.78,14.05 22,13.55 22,13C22,12.44 21.77,11.94 21.41,11.58Z",select:"M3,5H9V11H3V5M5,7V9H7V7H5M11,7H21V9H11V7M11,15H21V17H11V15M5,20L1.5,16.5L2.91,15.09L5,17.17L9.59,12.59L11,14L5,20Z",people:"M16,17V19H2V17C2,17 2,13 9,13C16,13 16,17 16,17M12.5,7.5A3.5,3.5 0 1,0 9,11A3.5,3.5 0 0,0 12.5,7.5M15.94,13A5.32,5.32 0 0,1 18,17V19H22V17C22,17 22,13.37 15.94,13M15,4A3.39,3.39 0 0,0 13.07,4.59A5,5 0 0,1 13.07,10.41A3.39,3.39 0 0,0 15,11A3.5,3.5 0 0,0 15,4Z",pencil:"M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z",refresh:"M17.65,6.35C16.2,4.9 14.21,4 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20C15.73,20 18.84,17.45 19.73,14H17.65C16.83,16.33 14.61,18 12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6C13.66,6 15.14,6.69 16.22,7.78L13,11H20V4L17.65,6.35Z",bell:"M10 21H14C14 22.1 13.1 23 12 23S10 22.1 10 21M21 19V20H3V19L5 17V11C5 7.9 7 5.2 10 4.3V4C10 2.9 10.9 2 12 2S14 2.9 14 4V4.3C17 5.2 19 7.9 19 11V17L21 19M17 11C17 8.2 14.8 6 12 6S7 8.2 7 11V18H17V11Z",person:"M12,4A4,4 0 0,1 16,8A4,4 0 0,1 12,12A4,4 0 0,1 8,8A4,4 0 0,1 12,4M12,14C16.42,14 20,15.79 20,18V20H4V18C4,15.79 7.58,14 12,14Z",info:"M11,9H13V7H11M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M11,17H13V11H11V17Z",block:"M12 2C17.5 2 22 6.5 22 12S17.5 22 12 22 2 17.5 2 12 6.5 2 12 2M12 4C10.1 4 8.4 4.6 7.1 5.7L18.3 16.9C19.3 15.5 20 13.8 20 12C20 7.6 16.4 4 12 4M16.9 18.3L5.7 7.1C4.6 8.4 4 10.1 4 12C4 16.4 7.6 20 12 20C13.9 20 15.6 19.4 16.9 18.3Z",swap:"M21,9L17,5V8H10V10H17V13M7,11L3,15L7,19V16H14V14H7V11Z",split:"M14,4L16.29,6.29L13.41,9.17L14.83,10.59L17.71,7.71L20,10V4M10,4H4V10L6.29,7.71L11,12.41V20H13V11.59L7.71,6.29",merge:"M17,20.41L18.41,19L15,15.59L13.59,17M7.5,8H11V13.59L5.59,19L7,20.41L13,14.41V8H16.5L12,3.5",pin:"M16,12V4H17V2H7V4H8V12L6,14V16H11.2V22H12.8V16H18V14L16,12Z"},u=(d,o="")=>Ds`<svg class="ic ${o}" viewBox="0 0 24 24" aria-hidden="true"><path d=${pn[d]}></path></svg>`;var Q=d=>{if(!Number.isFinite(d)||d<0)return"0:00";d=Math.floor(d);let o=Math.floor(d/3600),e=Math.floor(d%3600/60),t=String(d%60).padStart(2,"0");return o?`${o}:${String(e).padStart(2,"0")}:${t}`:`${e}:${t}`};function Qs(d,o){let e=o.steepness;if(e===0)return 1;let t=Math.max(o.peak_days*86400,604800),s=Math.abs(Math.log2(Math.max(d,604800)/t)),i=o.curvature,n=s;if(Math.abs(i)>=1e-9){let a=1.25**i;n=(a**s-1)/Math.log(a)}return 2**Math.max(-1e3,Math.min(1e3,-e*n))}function Pe(d,o){let e=o.toLowerCase().startsWith("de"),t=(s,i,n)=>`${s.toLocaleString(o)} ${s===1?i:n}`;return d<14?t(Math.max(1,Math.round(d)),e?"Tag":"day",e?"Tage":"days"):d<60?t(Math.round(d/7),e?"Woche":"week",e?"Wochen":"weeks"):d<548?t(Math.round(d/30.44),e?"Monat":"month",e?"Monate":"months"):t(Math.round(d/365.25),e?"Jahr":"year",e?"Jahre":"years")}var Tt=(d,o,e)=>Math.max(o,Math.min(e,d));function re(d){try{return window.localStorage.getItem(d)}catch{return null}}function be(d,o){try{window.localStorage.setItem(d,o)}catch{}}async function Ys(d){try{let o=new Image;o.crossOrigin="anonymous",o.decoding="async",o.src=d,await o.decode();let e=24,t=document.createElement("canvas");t.width=t.height=e;let s=t.getContext("2d",{willReadFrequently:!0});if(!s)return null;s.drawImage(o,0,0,e,e);let{data:i}=s.getImageData(0,0,e,e),n=Array.from({length:12},()=>({weight:0,h:0,s:0}));for(let _=0;_<i.length;_+=4){let[f,v,y]=cn(i[_],i[_+1],i[_+2]),$=v*Math.max(0,1-Math.abs(y-.5)*1.8);if($<.08)continue;let C=n[Math.min(11,Math.floor(f*12))];C.weight+=$,C.h+=f*$,C.s+=v*$}let a=n.reduce((_,f)=>f.weight>_.weight?f:_);if(a.weight<4)return null;let l=Math.round(a.h/a.weight*360),h=Math.round(Tt(a.s/a.weight,.45,.85)*100);return`hsl(${l} ${h}% 64%)`}catch{return null}}function cn(d,o,e){d/=255,o/=255,e/=255;let t=Math.max(d,o,e),s=Math.min(d,o,e),i=(t+s)/2;if(t===s)return[0,0,i];let n=t-s,a=i>.5?n/(2-t-s):n/(t+s),l;return t===d?l=(o-e)/n+(o<e?6:0):t===o?l=(e-d)/n+2:l=(d-o)/n+4,[l/6,a,i]}function Xt(d,o,e,t,s=Date.now()){let i=d;return e&&Number.isFinite(o)&&(i+=(s-o)/1e3),t?Tt(i,0,t):Math.max(0,i)}var Ie=class{constructor(o){this._tick=o;this._pace=0}run(o,e=1e3){o&&(this._timer===void 0||this._pace!==e)?(window.clearInterval(this._timer),this._pace=e,this._timer=window.setInterval(this._tick,e)):o||this.stop()}stop(){window.clearInterval(this._timer),this._timer=void 0}},ce=class extends E{constructor(){super(...arguments);this.position=0;this.reportedAt=Number.NaN;this.duration=0;this.playing=!1;this.label="";this._seek=null;this._now=Date.now();this._ticker=new Ie(()=>this._now=Date.now())}static{this.styles=L`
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
  `}disconnectedCallback(){super.disconnectedCallback(),this._ticker.stop(),window.clearTimeout(this._release)}updated(){this._ticker.run(this.isConnected&&this.playing)}render(){let e=this.duration,t=this._seek??Xt(this.position,this.reportedAt,this.playing,e,this._now);return r`<span class="time">${Q(t)}</span>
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
      <span class="time">${e?Q(e):""}</span>`}_fraction(e){let t=e.currentTarget.getBoundingClientRect();return Tt((e.clientX-t.left)/t.width,0,1)}_start(e){this.duration&&(window.clearTimeout(this._release),e.currentTarget.setPointerCapture(e.pointerId),this._seek=this._fraction(e)*this.duration)}_move(e){this._seek!==null&&(this._seek=this._fraction(e)*this.duration)}_end(){this._seek!==null&&(this.dispatchEvent(new CustomEvent("mx-seek",{detail:{position:Math.round(this._seek)},bubbles:!0,composed:!0})),window.clearTimeout(this._release),this._release=window.setTimeout(()=>this._seek=null,1200))}};c([b({type:Number})],ce.prototype,"position",2),c([b({type:Number})],ce.prototype,"reportedAt",2),c([b({type:Number})],ce.prototype,"duration",2),c([b({type:Boolean})],ce.prototype,"playing",2),c([b()],ce.prototype,"label",2),c([g()],ce.prototype,"_seek",2),c([g()],ce.prototype,"_now",2);var tt=class extends E{constructor(){super(...arguments);this.until=0;this._now=Date.now();this._ticker=new Ie(()=>this._now=Date.now())}disconnectedCallback(){super.disconnectedCallback(),this._ticker.stop()}updated(){this._ticker.run(this.isConnected&&this.until*1e3>this._now)}render(){return Q(Math.max(0,this.until-this._now/1e3))}};c([b({type:Number})],tt.prototype,"until",2),c([g()],tt.prototype,"_now",2);customElements.get("cloudless-mixtape-progress")||customElements.define("cloudless-mixtape-progress",ce);customElements.get("cloudless-mixtape-countdown")||customElements.define("cloudless-mixtape-countdown",tt);var Jt=class extends HTMLElement{constructor(){super(...arguments);this._slide=null;this._down=e=>{let t=this._input;if(!(!t||t.disabled)&&(this._quiet(),this._slide={id:e.pointerId,x:e.clientX,y:e.clientY,start:Number(t.value),mode:"wait"},e.pointerType==="mouse")){let s=t.getBoundingClientRect(),[i,n]=this._range(t),a=Math.min(1,Math.max(0,(e.clientX-s.left)/(s.width||1)));this._set(t,i+a*(n-i)),this._slide.start=Number(t.value),this._slide.mode="drag",this.setPointerCapture(e.pointerId),t.focus({preventScroll:!0})}};this._move=e=>{let t=this._slide,s=this._input;if(!t||!s||t.id!==e.pointerId||t.mode==="scroll")return;let i=e.clientX-t.x,n=e.clientY-t.y;if(t.mode==="wait"){if(Math.abs(n)>8&&Math.abs(n)>=Math.abs(i)){t.mode="scroll";return}if(Math.abs(i)<10||Math.abs(i)<Math.abs(n)*1.5)return;t.mode="drag",t.x=e.clientX,this.setPointerCapture(e.pointerId),navigator.vibrate?.(5);return}let[a,l]=this._range(s),h=s.getBoundingClientRect().width||1;this._set(s,t.start+(e.clientX-t.x)/h*(l-a))};this._up=e=>{let t=this._slide,s=this._input;!t||t.id!==e.pointerId||(this._slide=null,!(t.mode!=="drag"||!s)&&s.dispatchEvent(new Event("change",{bubbles:!0})))};this._cancel=e=>{let t=this._slide,s=this._input;!t||t.id!==e.pointerId||(this._slide=null,t.mode==="drag"&&s&&this._set(s,t.start))}}connectedCallback(){this.style.touchAction="pan-y",this.style.display||(this.style.display="flex"),this.style.alignItems="center",this.style.cursor="pointer",this._quiet(),this.addEventListener("pointerdown",this._down),this.addEventListener("pointermove",this._move),this.addEventListener("pointerup",this._up),this.addEventListener("pointercancel",this._cancel)}disconnectedCallback(){this.removeEventListener("pointerdown",this._down),this.removeEventListener("pointermove",this._move),this.removeEventListener("pointerup",this._up),this.removeEventListener("pointercancel",this._cancel)}get _input(){return this.querySelector('input[type="range"]')}_quiet(){let e=this._input;e&&(e.style.pointerEvents="none",e.style.flex=e.style.flex||"1",e.style.minWidth="0")}_range(e){let t=Number(e.min||0),s=Number(e.max||100);return[t,s>t?s:t+1]}_set(e,t){let s=e.value,[i,n]=this._range(e);e.value=String(Math.min(n,Math.max(i,t))),e.value!==s&&e.dispatchEvent(new Event("input",{bubbles:!0}))}};customElements.get("cloudless-mixtape-steady")||customElements.define("cloudless-mixtape-steady",Jt);var O=L`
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
`;try{CSS.registerProperty?.({name:"--mx-accent",syntax:"<color>",inherits:!0,initialValue:"hsl(252 85% 76%)"})}catch{}function N(d){return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches||getComputedStyle(d).getPropertyValue("--mx-motion").trim()==="0"?0:1}function Oe(d){let o=new Map;return d?.querySelectorAll("[data-flip]").forEach(e=>{o.set(e.dataset.flip,e.getBoundingClientRect().top)}),o}function Et(d,o,e){!d||!o.size||!N(e)||d.querySelectorAll("[data-flip]").forEach(t=>{let s=o.get(t.dataset.flip);if(s===void 0)return;let i=s-t.getBoundingClientRect().top;Math.abs(i)<1||Math.abs(i)>2e3||t.animate([{transform:`translateY(${i}px)`},{transform:"none"}],{duration:280,easing:"cubic-bezier(0.2, 0.8, 0.2, 1)"})})}var At="cubic-bezier(0.2, 0.8, 0.2, 1)",Js="cubic-bezier(0.4, 0, 0.2, 1)",De=class extends E{constructor(){super(...arguments);this.open=!1;this.content=null;this._shown=!1;this._animation=null}createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),this.style.display=this._shown?"block":"none"}willUpdate(e){e.has("open")&&this.open&&(this._shown=!0)}render(){return this._shown&&this.content?this.content():p}updated(e){if(this.style.display=this._shown?"block":"none",!e.has("open"))return;let t=e.get("open");this.open?this._grow():t&&this._shrink()}_grow(){this._animation?.cancel(),N(this)&&(this.style.height="0px",this.style.overflow="hidden",requestAnimationFrame(()=>{if(!this.open)return;let e=this.scrollHeight;this.style.height="";let t=this.animate([{height:"0px",opacity:0},{height:`${e}px`,opacity:1}],{duration:Math.min(360,230+e*.5),easing:At});this._animation=t,t.onfinish=t.oncancel=()=>{this._animation===t&&(this.style.overflow="")}}))}_shrink(){if(this._animation?.cancel(),!N(this)){this._shown=!1;return}let e=this.offsetHeight;this.style.overflow="hidden";let t=this.animate([{height:`${e}px`,opacity:1},{height:"0px",opacity:0}],{duration:Math.min(300,190+e*.4),easing:Js,fill:"forwards"});this._animation=t,t.onfinish=()=>{this._animation===t&&(this.open||(this._shown=!1),this.updateComplete.then(()=>{t.cancel(),this.style.overflow=""}))}}};c([b({type:Boolean})],De.prototype,"open",2),c([b({attribute:!1})],De.prototype,"content",2),c([g()],De.prototype,"_shown",2);customElements.get("cloudless-mixtape-fold")||customElements.define("cloudless-mixtape-fold",De);var Xs=new WeakSet;function ei(d,o){d?.querySelectorAll("details").forEach(e=>{if(Xs.has(e))return;Xs.add(e);let t=e.querySelector(":scope > summary");t?.addEventListener("click",s=>{if(!N(o))return;s.preventDefault();let i=t.offsetHeight,n=e.offsetHeight;if(e.getAnimations().forEach(a=>a.cancel()),e.style.overflow="hidden",e.open){let a=e.animate([{height:`${n}px`},{height:`${i}px`}],{duration:Math.min(280,150+(n-i)*.35),easing:Js});a.onfinish=()=>{e.open=!1,e.style.overflow=""}}else{e.open=!0;let a=e.scrollHeight,l=e.animate([{height:`${n}px`},{height:`${a}px`}],{duration:Math.min(340,180+(a-n)*.4),easing:At});l.onfinish=()=>e.style.overflow=""}})})}function Lt(d){!d||!N(d)||d.animate([{boxShadow:"inset 0 0 0 999px color-mix(in srgb, var(--mx-accent, #a99bf7) 32%, transparent)"},{boxShadow:"inset 0 0 0 999px transparent"}],{duration:900,easing:"ease-out"})}function ti(d){!d||!N(d)||d.animate([{transform:"scale(1)"},{transform:"scale(1.14)",color:"var(--mx-accent, #a99bf7)"},{transform:"scale(1)"}],{duration:520,easing:At})}function si(d,o){if(!d||!N(d)||!o)return;let e=d.offsetHeight;Math.abs(e-o)<2||d.animate([{height:`${o}px`,overflow:"hidden"},{height:`${e}px`,overflow:"hidden"}],{duration:Math.min(320,160+Math.abs(e-o)*.4),easing:At})}var W=L`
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
`;var ni="cloudless_mixtape_prefs",es="cloudless-mixtape-prefs",ii={confirm_library_remove:!0,library_swipe_right:"end",radio_source:"catalog",stage_folded:!1,device_player:null,room_headings:!1};function se(){try{let d=JSON.parse(re(ni)??"{}"),o={...ii};return typeof d?.confirm_library_remove=="boolean"&&(o.confirm_library_remove=d.confirm_library_remove),(d?.library_swipe_right==="next"||d?.library_swipe_right==="end")&&(o.library_swipe_right=d.library_swipe_right),(d?.radio_source==="library"||d?.radio_source==="catalog")&&(o.radio_source=d.radio_source),typeof d?.stage_folded=="boolean"&&(o.stage_folded=d.stage_folded),typeof d?.device_player=="string"&&d.device_player&&(o.device_player=d.device_player),typeof d?.room_headings=="boolean"&&(o.room_headings=d.room_headings),o}catch{return{...ii}}}function ye(d,o){let e={...se(),[d]:o};be(ni,JSON.stringify(e)),window.dispatchEvent(new CustomEvent(es))}function Ht(d){return window.addEventListener(es,d),()=>window.removeEventListener(es,d)}var hn=92,ai=8,un=36,ts=400,_n=6e3,mn=450,gn=2500,ri=(()=>{let d=[];for(let e=0;e<=32;e+=1){let t=e/32,s=1-Math.exp(-6.2*t)*Math.cos(9.5*t);d.push(s.toFixed(4))}let o=`linear(${d.join(", ")})`;try{if(CSS.supports("transition-timing-function",o))return o}catch{}return"cubic-bezier(0.34, 1.36, 0.64, 1)"})(),U=null,Pt=!1;function ss(d){Pt=d}function oi(d,o){let e=Math.abs(d);if(e<=o)return d;let t=e-o,s=Math.max(o*.35,40);return Math.sign(d)*(o+s*(1-1/(t/s+1)))}var Y=class extends E{constructor(){super(...arguments);this.start=[];this.end=[];this.disabled=!1;this.removed=!1;this.removedText="";this.undoText="";this.undoable=!1;this.longPress=!1;this._offset=0;this._dragging=!1;this._armed=!1;this._flying=!1;this._gone=!1;this._gesture=null;this._guardUntil=0;this._onOutside=e=>{e.composedPath().includes(this)||this.close()};this._onScroll=e=>{e.composedPath().includes(this)||this.close()};this._down=e=>{this.disabled||this.removed||this._gone||Pt||e.pointerType==="mouse"&&e.button!==0||e.composedPath().some(s=>s instanceof Element&&(s.hasAttribute("data-noswipe")||s.classList.contains("bg")))||(U&&U!==this&&U.close(),this._gesture={x:e.clientX,y:e.clientY,base:this._offset,id:e.pointerId,decided:!1,horizontal:!1,type:e.pointerType},window.clearTimeout(this._pressTimer),this.longPress&&e.pointerType!=="mouse"&&this._offset===0&&(this._pressTimer=window.setTimeout(()=>{let s=this._gesture;!s||s.decided||s.id!==e.pointerId||(this._gesture=null,this._guardUntil=Date.now()+ts*2,navigator.vibrate?.(12),this.dispatchEvent(new CustomEvent("mx-longpress",{detail:{pointerId:s.id,x:s.x,y:s.y,row:this},bubbles:!0,composed:!0})))},mn)))};this._move=e=>{let t=this._gesture;if(!t||e.pointerId!==t.id)return;if(Pt){this._gesture=null;return}let s=e.clientX-t.x,i=e.clientY-t.y;if(!t.decided){if(Math.abs(s)<ai&&Math.abs(i)<ai)return;if(t.decided=!0,window.clearTimeout(this._pressTimer),t.horizontal=Math.abs(s)>Math.abs(i)*1.2,!t.horizontal){this._gesture=null;return}try{this.setPointerCapture(e.pointerId)}catch{}this._dragging=!0}let n=this.clientWidth||1,a=t.base+s;a>0&&!this.start.length||a<0&&!this.end.length?a=oi(a,0)*.35:a=oi(a,n*.9);let l=Math.abs(a)>=this._commitAt()&&(a>0?this.start.length:this.end.length)>0;l&&!this._armed&&navigator.vibrate?.(10),this._armed=l,this._offset=a};this._up=e=>{let t=this._gesture;if(window.clearTimeout(this._pressTimer),!t||e.pointerId!==t.id)return;if(this._gesture=null,!t.horizontal){this._offset!==0&&(this._guardUntil=Date.now()+ts,this.close());return}this._guardUntil=Date.now()+ts,this._dragging=!1;let s=this._offset,i=s>0?this.start:this.end;if(this._armed&&i.length){this._run(i[0]);return}this._armed=!1,Math.abs(s)>=un&&i.length?(this._offset=Math.sign(s)*this._openWidth(i),U&&U!==this&&U.close(),U=this,this._listen()):this.close()};this._cancel=e=>{let t=this._gesture;!t||e.pointerId!==t.id||e.type==="lostpointercapture"&&(!this._dragging||e.target!==this)||(window.clearTimeout(this._pressTimer),this._gesture=null,this._dragging=!1,this._armed=!1,this.close())}}static{this.styles=L`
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
  `}disconnectedCallback(){super.disconnectedCallback(),this._unlisten(),window.clearTimeout(this._restoreTimer),window.clearTimeout(this._pressTimer),window.clearTimeout(this._leaveTimer),U===this&&(U=null)}connectedCallback(){super.connectedCallback(),this.style.setProperty("--mx-spring",ri),this.addEventListener("pointerdown",this._down),this.addEventListener("pointermove",this._move),this.addEventListener("pointerup",this._up),this.addEventListener("pointercancel",this._cancel),this.addEventListener("lostpointercapture",this._cancel),this.addEventListener("dragstart",e=>e.preventDefault()),this.addEventListener("touchmove",e=>{Pt&&e.cancelable&&e.preventDefault()},{passive:!1}),this.addEventListener("click",e=>{Date.now()<this._guardUntil&&!e.composedPath()[0]?.closest?.(".bg, .gone-bar")&&(e.stopPropagation(),e.preventDefault())},!0)}willUpdate(e){e.has("removed")&&this.removed&&(window.clearTimeout(this._leaveTimer),this._gesture=null,this._dragging=!1,this._armed=!1,this._flying=!1,this._offset=0,U===this&&(U=null),this._unlisten())}updated(e){e.has("_gone")&&this.toggleAttribute("gone",this._gone),e.has("removed")&&this.removed&&N(this)&&this.renderRoot.querySelector(".fg")?.animate([{opacity:0,transform:"translateX(-12px)"},{opacity:1,transform:"none"}],{duration:260,easing:"cubic-bezier(0.2, 0.8, 0.2, 1)"}),e.has("_armed")&&this._armed&&this._dragging&&N(this)&&this.renderRoot.querySelector(".peek .mark .ic")?.animate([{transform:"scale(1)"},{transform:"scale(1.35)"},{transform:"scale(1.12)"}],{duration:320,easing:ri})}render(){let e=this._offset,t=this.clientWidth||1,s=e>0?this.start:e<0?this.end:[],i=this._dragging||this._armed||this._flying,n=!i&&e!==0&&Math.abs(e)<=this._openWidth(s)+1,a=[this._dragging?"dragging":"",n?"open":"",this._flying?"flying":""].join(" ");return r`<div class="wrap ${a}">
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
    </div>`}_renderSide(e,t,s,i){if(!t.length)return p;let n=s>0,a=t[0],l=a.tone??"accent";if(i){let h=n?Math.min(1,s/this._commitAt()):0,_=.6+.4*h;return r`<div
        class="bg peek ${e} ${l} ${n&&this._armed?"armed":""}"
        style="width:${s}px; --p:${(h*.92).toFixed(3)}; --s:${this._armed?1.12:_.toFixed(3)}"
        aria-hidden="true"
      >
        <i class="fill"></i>
        <span class="mark">
          ${e==="start"?r`<span class="label">${a.label}</span>`:p}${u(a.icon)}${e==="end"?r`<span class="label">${a.label}</span>`:p}
        </span>
      </div>`}return r`<div class="bg ${e} ${l}" style="width:${s}px" aria-hidden=${n?"false":"true"}>
      ${n?t.map(h=>r`<button
              class=${h.tone??"accent"}
              tabindex="0"
              aria-label=${h.label}
              @click=${_=>{_.stopPropagation(),this._run(h)}}
            >
              ${u(h.icon)}<span>${h.label}</span>
            </button>`):p}
    </div>`}close(){window.clearTimeout(this._leaveTimer),!(this._offset===0&&!this._armed&&!this._flying)&&(this._offset=0,this._armed=!1,this._flying=!1,U===this&&(U=null),this._unlisten())}flyOut(e=-1){let t=e>0?this.start:this.end;return!N(this)||!t.length?Promise.resolve():(U&&U!==this&&U.close(),this._dragging=!1,this._armed=!0,this._flying=!0,this._offset=e*(this.clientWidth||300),this._waitForList(),new Promise(s=>window.setTimeout(s,230)))}collapse(){this._gone||(this._fold(),window.clearTimeout(this._restoreTimer),this._restoreTimer=window.setTimeout(()=>this.restore(),_n+240))}vanish(){if(this._gone||!this.isConnected)return Promise.resolve();let e=this._fold();return new Promise(t=>window.setTimeout(t,e+20))}restore(){window.clearTimeout(this._restoreTimer),this._gone&&(this._gone=!1,this.getAnimations().forEach(e=>e.cancel()),this._offset=0,this._armed=!1,this._flying=!1,this.animate([{opacity:0,transform:"scale(0.98)"},{opacity:1,transform:"none"}],{duration:220*N(this),easing:"ease-out"}))}_fold(){this._gone=!0;let e=this.offsetHeight,t=Math.round(Math.min(320,200+e*.8)*N(this));return t&&this.animate([{height:`${e}px`,opacity:1},{height:"0px",opacity:0,marginTop:"-2px"}],{duration:t,easing:"cubic-bezier(0.4, 0, 0.2, 1)",fill:"forwards"}),t}_waitForList(){window.clearTimeout(this._leaveTimer),this._leaveTimer=window.setTimeout(()=>{!this.removed&&!this._gone&&this.close()},gn)}_run(e){let t=this.start.includes(e)?1:-1,s=this.clientWidth||1;if(this._unlisten(),U===this&&(U=null),this._dragging=!1,this._armed=!0,this._flying=!0,this._offset=t*s,this.dispatchEvent(new CustomEvent("mx-swipe",{detail:{id:e.id,row:this}})),e.leaves){this._waitForList();return}let i=230*N(this);window.setTimeout(()=>{this._flying=!1,this._armed=!1,this._offset=0},i)}_openWidth(e){return Math.min(e.length*hn,(this.clientWidth||300)*.7)}_commitAt(){let e=this.clientWidth||300;return Math.max(120,Math.min(e*.55,340))}_listen(){document.addEventListener("pointerdown",this._onOutside,!0),document.addEventListener("scroll",this._onScroll,!0)}_unlisten(){document.removeEventListener("pointerdown",this._onOutside,!0),document.removeEventListener("scroll",this._onScroll,!0)}};c([b({attribute:!1})],Y.prototype,"start",2),c([b({attribute:!1})],Y.prototype,"end",2),c([b({type:Boolean})],Y.prototype,"disabled",2),c([b({type:Boolean,reflect:!0})],Y.prototype,"removed",2),c([b({attribute:!1})],Y.prototype,"removedText",2),c([b({attribute:!1})],Y.prototype,"undoText",2),c([b({type:Boolean})],Y.prototype,"undoable",2),c([b({type:Boolean})],Y.prototype,"longPress",2),c([g()],Y.prototype,"_offset",2),c([g()],Y.prototype,"_dragging",2),c([g()],Y.prototype,"_armed",2),c([g()],Y.prototype,"_flying",2),c([g()],Y.prototype,"_gone",2);customElements.get("cloudless-mixtape-swipe")||customElements.define("cloudless-mixtape-swipe",Y);var Ct={red:"#ff6b6b",orange:"#ffa94d",yellow:"#ffd43b",green:"#69db7c",teal:"#38d9a9",blue:"#4dabf7",purple:"#b197fc",pink:"#f783ac",brown:"#c8a27a",grey:"#adb5bd"},is=Object.keys(Ct),li=40;function oe(d){return Ct[d??""]??Ct.grey}function ns(d,o){if(!d?.length||!o?.length)return[];let e=new Set(d);return o.filter(t=>e.has(t.id)).sort(st)}function st(d,o){return d.name.localeCompare(o.name,void 0,{sensitivity:"base"})}function Ne(d,o){let e=ns(d,o);if(!e.length)return p;let t=e.slice(0,4);return r`<span class="tag-dots" title=${e.map(s=>s.name).join(", ")} aria-label=${e.map(s=>s.name).join(", ")}>
    ${t.map(s=>r`<i style="--tag:${oe(s.color)}"></i>`)}${e.length>t.length?r`<b>+${e.length-t.length}</b>`:p}
  </span>`}function di(d,o,e){return r`<span class="swatches" role="radiogroup" aria-label=${d("tag_color")}>
    ${is.map(t=>r`<button
          type="button"
          class="swatch ${t===o?"on":""}"
          role="radio"
          aria-checked=${t===o?"true":"false"}
          aria-label=${d(`color_${t}`)}
          title=${d(`color_${t}`)}
          style="--tag:${Ct[t]}"
          @click=${()=>e(t)}
        ></button>`)}
  </span>`}var ge=L`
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
`,pi=[O,W,ge,L`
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
  `],ie=class extends E{constructor(){super(...arguments);this.tags=[];this.target={};this._state=null;this._created=[];this._naming=!1;this._name="";this._color="blue";this._busy=!1;this._targetKey=""}static{this.styles=pi}willUpdate(e){if(!e.has("target")&&!e.has("hass"))return;let t=JSON.stringify(this.target);t===this._targetKey||!this.hass||(this._targetKey=t,this._state=this.known?{songs:1,tags:Object.fromEntries(this.known.map(s=>[String(s),1]))}:null,this._load(t))}async _load(e){try{let t=await this.hass.callWS({type:"cloudless_mixtape/tags/state",...this.target});e===this._targetKey&&t&&(this._state=t)}catch(t){e===this._targetKey&&!this._state&&(this._state={songs:0,tags:{}}),this._fail(t)}}get _all(){let e=new Map(this.tags.map(t=>[t.id,t]));for(let t of this._created)e.has(t.id)||e.set(t.id,t);return[...e.values()].sort(st)}render(){let e=x(this.hass),t=this._all,s=this._state,i=s?.songs??0;return r`
      <div class="chips" part="chips" role="group" aria-label=${e("tags")}>
        ${t.map(n=>{let a=s?.tags[String(n.id)]??0,l=!s||!a?"":a>=i?"all":"some";return r`<button
            class="tag-chip ${l}"
            style="--tag:${oe(n.color)}"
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
              maxlength=${li}
              required
              placeholder=${e("tag_name")}
              aria-label=${e("tag_name")}
              .value=${this._name}
              @input=${n=>this._name=n.target.value}
            />
            <button class="pill primary" ?disabled=${!this._name.trim()||this._busy}>${e("create")}</button>
          </div>
          ${di(e,this._color,n=>this._color=n)}
        </form>`}
      ></cloudless-mixtape-fold>
    `}async _create(e){e.preventDefault();let t=this._name.trim();if(!t||!this.hass)return;let s=x(this.hass);this._busy=!0;let i;try{i=await this.hass.callWS({type:"cloudless_mixtape/tags/save",name:t,color:this._color})}catch(n){this._busy=!1,n?.code==="tag_exists"?this._toast(s("tag_exists",{name:t})):this._fail(n);return}this._busy=!1,this._created=[...this._created,i],this._name="",this._naming=!1,this._state?.songs&&await this._toggle(i)}async _toggle(e,t=!1){let s=this._state;if(!s||!this.hass)return;let i=x(this.hass),n=String(e.id),a=s.tags[n]??0,l=a<s.songs;this._state={...s,tags:{...s.tags,[n]:l?s.songs:0}};let h=l?{add:[e.id],remove:[]}:{add:[],remove:[e.id]};try{await this.hass.callWS({type:"cloudless_mixtape/tags/set",...this.target,...h})}catch(f){this._state&&(this._state={...this._state,tags:{...this._state.tags,[n]:a}}),this._fail(f);return}if(this.dispatchEvent(new CustomEvent("mx-tags",{detail:{target:this.target,...h},bubbles:!0,composed:!0})),t||s.songs<2)return;let _=l&&a?void 0:()=>void this._toggle(e,!0);this._toast(i(l?"tag_given":"tag_taken",{name:e.name,n:s.songs}),_)}_fail(e){this._toast(x(this.hass)("failed",{detail:e?.message??String(e)}))}_toast(e,t){this.dispatchEvent(new CustomEvent("mx-toast",{detail:{text:e,undo:t},bubbles:!0,composed:!0}))}};c([b({attribute:!1})],ie.prototype,"hass",2),c([b({attribute:!1})],ie.prototype,"tags",2),c([b({attribute:!1})],ie.prototype,"target",2),c([b({attribute:!1})],ie.prototype,"known",2),c([g()],ie.prototype,"_state",2),c([g()],ie.prototype,"_created",2),c([g()],ie.prototype,"_naming",2),c([g()],ie.prototype,"_name",2),c([g()],ie.prototype,"_color",2),c([g()],ie.prototype,"_busy",2);var ne=class extends E{constructor(){super(...arguments);this._list=null;this._open=null;this._name="";this._color="blue";this._shared=!1;this._editable=!0;this._deleting=null;this._busy=!1;this._stamp=null}static{this.styles=[...pi,L`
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
    `]}updated(){let e=JSON.stringify(this.tags??null);this.hass&&e!==this._stamp&&(this._stamp=e,this._load())}async _load(){try{let e=await this.hass.callWS({type:"cloudless_mixtape/tags"});this._list=[...e??[]].sort((t,s)=>+(t.own===!1)-+(s.own===!1)||st(t,s))}catch{this._list=this._list??[]}}render(){let e=x(this.hass),t=this._list;return t?r`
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
        <button class="tag-line" aria-expanded=${i?"true":"false"} @click=${()=>this._edit(t)}>
          <i class="dot" style="--tag:${oe(t.color)}"></i>
          <span class="name">${t.name}</span>
          <span class="sub">${[t.owner_name?e("tag_of",{name:t.owner_name}):"",n].filter(Boolean).join(" \xB7 ")}</span>
          ${u("people")}
        </button>
        <cloudless-mixtape-fold .open=${i} .content=${()=>this._renderEdit(e,t)}></cloudless-mixtape-fold>
      </div>`:t.own===!1?r`<div class="tag mx-row-in" style="--i:${s}">
        <div class="tag-line" title=${e("tag_shared_hint")}>
          <i class="dot" style="--tag:${oe(t.color)}"></i>
          <span class="name">${t.name}</span>
          <span class="sub">${[t.owner_name?e("tag_of",{name:t.owner_name}):"",n].filter(Boolean).join(" \xB7 ")}</span>
          ${u("people")}
        </div>
      </div>`:r`<div class="tag mx-row-in ${i?"open":""}" style="--i:${s}">
      <button class="tag-line" aria-expanded=${i?"true":"false"} @click=${()=>this._edit(t)}>
        <i class="dot" style="--tag:${oe(t.color)}"></i>
        <span class="name">${t.name}</span>
        <span class="sub">${t.shared?`${e("tag_shared")} \xB7 ${n}`:n}</span>
        ${u(t.shared?"people":"pencil")}
      </button>
      <cloudless-mixtape-fold .open=${i} .content=${()=>this._renderEdit(e,t)}></cloudless-mixtape-fold>
    </div>`}_renderEdit(e,t){let s=!!t&&this._deleting?.id===t.id,i=!t||t.own!==!1,n=!t||this._name.trim()!==t.name||this._color!==t.color||this._shared!==!!t.shared||this._editable!==(t.editable??!0);return r`<form class="edit" @submit=${a=>this._save(a,t)}>
      <div class="name-row">
        <input
          type="text"
          maxlength=${li}
          required
          placeholder=${e("tag_name")}
          aria-label=${e("tag_name")}
          .value=${this._name}
          @input=${a=>this._name=a.target.value}
        />
      </div>
      ${di(e,this._color,a=>this._color=a)}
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
      ></cloudless-mixtape-fold>`}_edit(e){let t=e==="new"?"new":e.id;if(this._deleting=null,this._open===t){this._open=null;return}this._open=t,this._name=e==="new"?"":e.name,this._color=e==="new"?is[(this._list?.length??0)%is.length]:e.color||"grey",this._shared=e==="new"?!1:!!e.shared,this._editable=e==="new"?!0:e.editable??!0}async _save(e,t){e.preventDefault();let s=this._name.trim();if(!s||!this.hass)return;let i=x(this.hass);this._busy=!0;try{await this.hass.callWS({type:"cloudless_mixtape/tags/save",...t?{tag_id:t.id}:{},name:s,color:this._color,...!t||t.own!==!1?{shared:this._shared,editable:this._editable}:{}}),this._open=null,this._toast(i(t?"tag_saved":"tag_created",{name:s})),await this._load()}catch(n){this._toast(n?.code==="tag_exists"?i("tag_exists",{name:s}):n?.code==="not_owner"?i("tag_not_owner"):i("failed",{detail:n?.message??String(n)}))}finally{this._busy=!1}}async _delete(e){if(!this.hass)return;let t=x(this.hass);this._busy=!0;try{await this.hass.callWS({type:"cloudless_mixtape/tags/delete",tag_id:e.id}),this._deleting=null,this._open=null,this._list=(this._list??[]).filter(s=>s.id!==e.id),this._toast(t("tag_deleted",{name:e.name}))}catch(s){this._toast(s?.code==="not_owner"?t("tag_not_owner"):t("failed",{detail:s?.message??String(s)}))}finally{this._busy=!1}}_toast(e){this.dispatchEvent(new CustomEvent("mx-toast",{detail:{text:e},bubbles:!0,composed:!0}))}};c([b({attribute:!1})],ne.prototype,"hass",2),c([b({attribute:!1})],ne.prototype,"tags",2),c([g()],ne.prototype,"_list",2),c([g()],ne.prototype,"_open",2),c([g()],ne.prototype,"_name",2),c([g()],ne.prototype,"_color",2),c([g()],ne.prototype,"_shared",2),c([g()],ne.prototype,"_editable",2),c([g()],ne.prototype,"_deleting",2),c([g()],ne.prototype,"_busy",2);customElements.get("cloudless-mixtape-tag-picker")||customElements.define("cloudless-mixtape-tag-picker",ie);customElements.get("cloudless-mixtape-tag-manager")||customElements.define("cloudless-mixtape-tag-manager",ne);function fn(d,o,e){let t=o*20,s=t-10;return d===t?e?s:null:e&&d===s?null:t}var fe=class extends E{constructor(){super(...arguments);this.mode="heart";this.rating=null;this.favorite=!1;this.halfStars=!1;this.readonly=!1;this.label=""}static{this.styles=L`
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
      </button>`})}_heart(e){e.stopPropagation(),this.favorite||this._spring([e.currentTarget],1.4),this._fire({favorite:!this.favorite})}_star(e,t){e.stopPropagation();let s=fn(this.rating,t,this.halfStars);s!==null&&this._spring([...this.renderRoot.querySelectorAll("button")].slice(0,t),1.3),this._fire({rating:s})}_spring(e,t){N(this)&&e.forEach((s,i)=>s.querySelector("svg")?.animate([{transform:"scale(1)"},{transform:`scale(${t})`},{transform:"scale(1)"}],{duration:340,delay:i*35,easing:"cubic-bezier(0.3, 1.5, 0.5, 1)"}))}_fire(e){this.dispatchEvent(new CustomEvent("rate",{detail:e,bubbles:!0,composed:!0}))}};c([b()],fe.prototype,"mode",2),c([b({type:Number})],fe.prototype,"rating",2),c([b({type:Boolean})],fe.prototype,"favorite",2),c([b({type:Boolean,attribute:"half-stars"})],fe.prototype,"halfStars",2),c([b({type:Boolean})],fe.prototype,"readonly",2),c([b()],fe.prototype,"label",2);customElements.get("cloudless-mixtape-rating")||customElements.define("cloudless-mixtape-rating",fe);function it(d,o,e){return e||(o&&o!=="original"?d(`kind_${o}`):"")}function Ce(d){return!!d.song_id&&(d.versions??1)>1&&(d.media_type===void 0||d.media_type==="track")}function as(d){return d.joined&&d.in_library&&!d.blocked&&!!d.uri}function nt(d,o){let e=it(d,o.version_kind,o.version_label);return{media_type:"track",uri:o.uri??"",item_id:"",provider:"",title:e&&!o.title.includes(e)?`${o.title} (${e})`:o.title,version:"",artists:o.artists,album:o.album,duration:o.duration,year:null,owner:"",image:o.image,favorite:o.favorite,in_library:o.in_library,song_id:o.song_id,rating:o.rating}}function Mt(d,o,e){let t=o.versions??1,s=it(d,o.version_kind,o.version_label),i=!!e&&t>1;if(!s&&t<2&&!o.blocked)return p;let n=s||d("kind_original"),a=i?r`<span
        class="ver ver-tap"
        role="button"
        tabindex="0"
        data-noswipe
        title=${d("swap_version")}
        aria-label="${n}, ${d("swap_version")}"
        @click=${l=>{l.stopPropagation(),e()}}
        @keydown=${l=>{l.key!=="Enter"&&l.key!==" "||(l.preventDefault(),l.stopPropagation(),e())}}
        >${n}${u("swap")}</span
      >`:s?r`<span class="ver">${s}</span>`:p;return r`${o.blocked?r`<span class="ver-block" title=${d("dont_play")} aria-label=${d("dont_play")}>${u("block")}</span>`:p}${a}${t>1?r`<span class="ver-n">${d("n_versions",{n:t})}</span>`:p}`}var qt=L`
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
`,hi=L`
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
`;function ui(d,o,e){if(d?.rating_mode==="stars"){let t=o.effective_rating;return t==null?p:r`<span class="badge ${o.rating===null?"dim":""}">${u(o.rating===null?"starOutline":"star","on")}${(t/20).toLocaleString(e)}</span>`}return o.favorite?r`<span class="badge">${u("heart","on")}</span>`:p}function _i(d,o,e){let t=o.completed_plays??0;return[o.album,o.duration?Q(o.duration):"",t?d(t===1?"former_play":"former_plays",{n:t.toLocaleString(e)}):""].filter(Boolean).join(" \xB7 ")}var le=class extends E{constructor(){super(...arguments);this.songId=0;this.canPlay=!1;this._info=null;this._failed=!1;this._open=null;this._busy=!1;this._loadedFor=0}static{this.styles=[O,W,hi]}willUpdate(e){e.has("songId")&&this.songId&&this.songId!==this._loadedFor&&this.hass&&(this._loadedFor=this.songId,this._open=this.songId,this._info=null,this._load())}render(){let e=x(this.hass),t=this._info;if(this._failed)return r`<p class="sub">${e("failed",{detail:""})}</p>`;if(!t)return r`<p class="sub">${e("loading")}</p>`;let s=this.hass?.language,i=this.settings,n=i?.rating_mode==="stars",l=(t.versions.find(v=>v.song_id===this.songId)??t.versions[0])?.image??t.versions.find(v=>v.image)?.image??null,h=t.versions.filter(v=>v.joined),_=t.versions.filter(v=>!v.joined),f=i?.favorite_threshold??80;return r`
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
              .favorite=${t.rating!==null&&t.rating>=f}
              .halfStars=${i.half_stars}
              .label=${e("title_rating")}
              @rate=${v=>{v.stopPropagation();let y=v.detail.rating!==void 0?v.detail.rating:v.detail.favorite?f:null;this._rateTitle(y,n)}}
            ></cloudless-mixtape-rating>
            <span class="hint">${e("title_rating_hint")}</span>
          </div>`:p}
      <h3>${e("versions_heading")}</h3>
      <div class="list">${h.map(v=>this._renderVersion(e,t,v,h.length,s))}</div>
      ${_.length?r`<h4>${e("versions_separate")}</h4>
            <div class="list">${_.map(v=>this._renderVersion(e,t,v,h.length,s))}</div>`:p}
      <details>
        <summary><span>${e("title_details")}</span>${u("chevron")}</summary>
        <div class="body">${t.versions.map(v=>this._renderSources(e,v))}</div>
      </details>
    `}_renderVersion(e,t,s,i,n){let a=this.settings,l=this._open===s.song_id,h=it(e,s.version_kind,s.version_label)||e("kind_original"),_=t.preferred_song===s.song_id;return r`<div class="tv ${l?"open":""} ${s.blocked?"blocked":""}">
      <button class="tv-head" aria-expanded=${l?"true":"false"} @click=${()=>this._open=l?null:s.song_id}>
        <span class="tv-text">
          <span class="tv-name">${h}</span>
          <span class="tv-sub">${_i(e,s,n)}</span>
        </span>
        <span class="badges">
          ${s.blocked?r`<span class="badge stop" title=${e("dont_play")}>${u("block")}</span>`:p}
          ${_?r`<span class="badge on" title=${t.always_preferred?e("always_this"):e("preferred")}>${u("pin")}</span>`:p}
          ${s.in_library?r`<span class="badge" title=${e("in_library")} aria-label=${e("in_library")}>${u("check")}</span>`:p}
          ${ui(a,s,n)}
        </span>
      </button>
      <cloudless-mixtape-fold .open=${l} .content=${()=>this._renderVersionBody(e,t,s,i,_)}></cloudless-mixtape-fold>
    </div>`}_renderVersionBody(e,t,s,i,n){let a=this.settings,l=a?.rating_mode==="stars",h=this._busy,f=s.rating_inherited&&t.rating!==null?l?t.rating===20?e("inherits_star"):e("inherits_stars",{n:(t.rating/20).toLocaleString(this.hass?.language)}):t.rating>=(a?.favorite_threshold??80)?e("inherits_heart"):"":"",v=nt(e,s).title;return r`<div class="tv-body">
      ${a?r`<div class="tv-rate">
            <cloudless-mixtape-rating
              .mode=${a.rating_mode}
              .rating=${s.rating}
              .favorite=${s.favorite}
              .halfStars=${a.half_stars}
              .label=${e(l?"rate":"favorite")}
              @rate=${y=>{y.stopPropagation(),this._rateVersion(s,y.detail)}}
            ></cloudless-mixtape-rating>
            ${f&&!(l?s.rating!==null:s.favorite)?r`<span class="sub">${f}</span>`:p}
          </div>`:p}
      <div class="chips">
        ${this.canPlay&&s.uri?r`<button class="pill primary" ?disabled=${h} @click=${()=>this._play(s)}>${u("play")}<span>${e("play_now")}</span></button>`:p}
        ${s.joined?n?r`<button
                  class="pill ${t.always_preferred?"on":""}"
                  aria-pressed=${t.always_preferred?"true":"false"}
                  ?disabled=${h}
                  @click=${()=>this._change("prefer",s,{always:!t.always_preferred},e(t.always_preferred?"prefer_done":"prefer_always_done",{title:v}))}
                >
                  ${u("pin")}<span>${e("always_this")}</span>
                </button>
                <button class="pill" ?disabled=${h} @click=${()=>this._change("prefer_reset",s,{},e("prefer_reset_done"))}>
                  <span>${e("prefer_reset")}</span>
                </button>`:r`<button class="pill" ?disabled=${h} @click=${()=>this._change("prefer",s,{always:!1},e("prefer_done",{title:v}))}>
                  ${u("pin")}<span>${e("prefer")}</span>
                </button>
                <button class="pill" ?disabled=${h} @click=${()=>this._change("prefer",s,{always:!0},e("prefer_always_done",{title:v}))}>
                  <span>${e("always_this")}</span>
                </button>`:p}
        <button
          class="pill ${s.blocked?"on":""}"
          aria-pressed=${s.blocked?"true":"false"}
          ?disabled=${h}
          @click=${()=>this._change("block",s,{blocked:!s.blocked},e(s.blocked?"unblocked_done":"blocked_done",{title:v}))}
        >
          ${u("block")}<span>${e("dont_play")}</span>
        </button>
        ${s.joined&&i>1?r`<button class="pill" ?disabled=${h} @click=${()=>this._change("split",s,{},e("split_done",{title:v}))}>
              ${u("split")}<span>${e("split")}</span>
            </button>`:p}
        ${t.own_title?r`<button class="pill" ?disabled=${h} @click=${()=>this._change("reset",s,{},e("reset_done",{title:v}))}>
              ${u("undo")}<span>${e("reset_rule")}</span>
            </button>`:p}
      </div>
    </div>`}_renderSources(e,t){let s=it(e,t.version_kind,t.version_label)||e("kind_original"),i=(t.sources??[]).filter(a=>"uri"in a),n=(t.sources??[]).filter(a=>"kind"in a);return r`<div class="src">
      <b>${s}${t.album?` \xB7 ${t.album}`:""}</b>
      ${i.map(a=>r`<span>
          <code>${a.uri}</code>${a.accounts.length?r` <span class="sub">${a.accounts.join(", ")}</span>`:p}
          ${a.present?p:r` <span class="gone">${e("source_gone")}</span>`}
        </span>`)}
      ${n.map(a=>r`<span><span class="sub">${a.kind.toUpperCase()}</span> <code>${a.value}</code></span>`)}
    </div>`}async _load(){if(!this.hass||!this.songId)return null;let e=this.songId;try{let t=await this.hass.callWS({type:"cloudless_mixtape/title",song_id:e});return e!==this.songId?null:(this._info=t,this._failed=!1,t)}catch(t){return e===this.songId&&!this._info&&(this._failed=!0),this._fail(t),null}}_play(e){this.dispatchEvent(new CustomEvent("mx-title-play",{detail:{item:nt(x(this.hass),e)},bubbles:!0,composed:!0}))}async _change(e,t,s,i,n=!1){if(!this.hass||this._busy)return!1;let a=this._info;this._busy=!0;try{await this.hass.callWS({type:"cloudless_mixtape/title/change",action:e,song_id:t.song_id,...s})}catch(l){return this._busy=!1,this._fail(l),!1}return await this._refresh(a),this._busy=!1,n||this._toast(i),!0}async _rateTitle(e,t){let s=this._info,i=s?.versions.find(h=>h.song_id===this.songId)??s?.versions[0];if(!s||!i)return;let n=x(this.hass),a=s.rating,l=t?e===null?n("title_rating_cleared"):e===20?n("title_rated_star"):n("title_rated",{n:(e/20).toLocaleString(this.hass?.language)}):n(e!==null?"title_favorite_on":"title_favorite_off");if(this._info={...s,rating:e},!await this._change("rate",i,{rating:e},"",!0)){this._info=s;return}this._toast(l,()=>void this._change("rate",i,{rating:a},"",!0))}async _rateVersion(e,t){if(!this.hass)return;let s=x(this.hass),i=t.rating!==void 0,n=this._info,a=i?{type:"cloudless_mixtape/rate",song_id:e.song_id,rating:t.rating}:{type:"cloudless_mixtape/favorite",song_id:e.song_id,favorite:t.favorite};n&&(this._info={...n,versions:n.versions.map(_=>_.song_id===e.song_id?i?{..._,rating:t.rating}:{..._,favorite:!!t.favorite}:_)});try{await this.hass.callWS(a)}catch(_){return this._info=n,this._fail(_)}await this._refresh(n);let l;i?t.rating===null?l=s("rated_none"):t.rating===20?l=s("rated_star"):l=s("rated_stars",{n:(t.rating/20).toLocaleString(this.hass.language)}):l=s(t.favorite?"favorite_on":"favorite_off");let h=async()=>{try{await this.hass.callWS(i?{type:"cloudless_mixtape/rate",song_id:e.song_id,rating:e.rating}:{type:"cloudless_mixtape/favorite",song_id:e.song_id,favorite:e.favorite}),await this._refresh(this._info)}catch(_){this._fail(_)}};this._toast(l,()=>void h())}async _refresh(e){let t=await this._load();if(!t||!this.hass)return;let s=ci(t),i=(e?.versions??[]).filter(n=>!t.versions.some(a=>a.song_id===n.song_id));if(i.length)try{let n=await this.hass.callWS({type:"cloudless_mixtape/title",song_id:i[0].song_id});s.push(...ci(n))}catch{}this.dispatchEvent(new CustomEvent("mx-title-changed",{detail:{patches:s},bubbles:!0,composed:!0}))}_fail(e){this._toast(x(this.hass)("failed",{detail:e?.message??String(e)}))}_toast(e,t){e&&this.dispatchEvent(new CustomEvent("mx-toast",{detail:{text:e,undo:t},bubbles:!0,composed:!0}))}};c([b({attribute:!1})],le.prototype,"hass",2),c([b({attribute:!1})],le.prototype,"settings",2),c([b({type:Number})],le.prototype,"songId",2),c([b({type:Boolean})],le.prototype,"canPlay",2),c([g()],le.prototype,"_info",2),c([g()],le.prototype,"_failed",2),c([g()],le.prototype,"_open",2),c([g()],le.prototype,"_busy",2);function ci(d){let o=Math.max(1,d.versions.filter(e=>e.joined&&e.in_library).length);return d.versions.map(e=>({song_id:e.song_id,change:e.joined?{blocked:e.blocked,rating:e.rating,favorite:e.favorite,title_rating:d.rating,title_id:d.title_id,versions:o}:{blocked:e.blocked,rating:e.rating,favorite:e.favorite}}))}var he=class extends E{constructor(){super(...arguments);this.info=null;this.mode="play";this.current=0;this._picked=null;this._always=!1}static{this.styles=[O,hi]}willUpdate(e){if(e.has("info")&&this.info){let t=this._choices(),s=t.find(a=>a.song_id===this.info.preferred_song),i=t.find(a=>a.song_id===this.current),n=this.mode==="swap"?t.find(a=>a.song_id!==this.current):void 0;this._picked=(this.mode==="swap"?n??i:s??i??t[0])?.song_id??null,this._always=!1}}_choices(){return(this.info?.versions??[]).filter(e=>as(e)||e.song_id===this.current&&e.joined&&!!e.uri)}render(){let e=x(this.hass),t=this.info;if(!t)return r`<p class="sub">${e("loading")}</p>`;let s=this._choices();if(!s.length)return r`<p class="sub">${e("versions_none_playable")}</p>`;let i=this.hass?.language,n=s.find(a=>a.song_id===this._picked)??null;return r`
      <div class="list" role="radiogroup" aria-label=${e("choose_version")}>
        ${s.map(a=>{let l=a.song_id===this._picked,h=it(e,a.version_kind,a.version_label)||e("kind_original");return r`<button class="cv" role="radio" aria-checked=${l?"true":"false"} @click=${()=>this._picked=a.song_id}>
            <span class="dot" aria-hidden="true"></span>
            <span class="tv-text">
              <span class="tv-name">${h}</span>
              <span class="tv-sub">${_i(e,a,i)}</span>
            </span>
            <span class="badges">
              ${t.preferred_song===a.song_id?r`<span class="badge on" title=${e("preferred")}>${u("pin")}</span>`:p}
              ${ui(this.settings,a,i)}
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
    `}_go(e,t){this.dispatchEvent(new CustomEvent("mx-version-chosen",{detail:{version:e,mode:t,always:this._always},bubbles:!0,composed:!0}))}};c([b({attribute:!1})],he.prototype,"hass",2),c([b({attribute:!1})],he.prototype,"settings",2),c([b({attribute:!1})],he.prototype,"info",2),c([b()],he.prototype,"mode",2),c([b({type:Number})],he.prototype,"current",2),c([g()],he.prototype,"_picked",2),c([g()],he.prototype,"_always",2);customElements.get("cloudless-mixtape-title-info")||customElements.define("cloudless-mixtape-title-info",le);customElements.get("cloudless-mixtape-version-chooser")||customElements.define("cloudless-mixtape-version-chooser",he);var at=null,rt=null;function Rt(d,o=!1){return!o&&at&&Date.now()-at.at<3e5?Promise.resolve(at.items):rt||(rt=d.callWS({type:"cloudless_mixtape/library/recent",limit:12}).then(e=>(at={at:Date.now(),items:e},e)).catch(()=>at?.items??[]).finally(()=>{rt=null}),rt)}var mi=["recent","playlist","tag","album","artist","track"],ot=["track","album","artist","playlist"],vn=60,bn=350,rs="cloudless_mixtape_library_category",yn=520,gi=5e3,xn={apple_music:"Apple Music",spotify:"Spotify",tidal:"Tidal",deezer:"Deezer",qobuz:"Qobuz",ytmusic:"YouTube Music",soundcloud:"SoundCloud",plex:"Plex",jellyfin:"Jellyfin",subsonic:"Subsonic",opensubsonic:"Subsonic",tunein:"TuneIn"},q=class extends E{constructor(){super(...arguments);this.snapshot=null;this.playing=!1;this._category=mi.includes(re(rs))?re(rs):"recent";this._favorites=!1;this._query="";this._items=null;this._more=!1;this._loading=!1;this._found=null;this._stack=[];this._open=null;this._confirm=null;this._confirmShuffle=!1;this._discover=null;this._discoverLoading=!1;this._follow=null;this._removing=null;this._ghosts=new Map;this._ghostTimers=new Map;this._wide=!1;this._prefs=se();this._selecting=!1;this._picked=new Map;this._expanded=new Set;this._listKey="";this._navDir=0;this._scrolls=[];this._scrollTo=null;this._swipeCache=new Map;this._lastConfirm=null;this._lastRemoving=null;this._flipBefore=null}static{this.styles=[O,W,ge,qt,L`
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
    `]}connectedCallback(){super.connectedCallback(),this._observer=new ResizeObserver(e=>{let t=e[0].contentRect.width>=yn;t!==this._wide&&(this._wide=t,this._open=null)}),this._observer.observe(this),this._stopPrefs=Ht(()=>this._prefs=se())}disconnectedCallback(){super.disconnectedCallback(),window.clearTimeout(this._searchTimer),this._observer?.disconnect(),this._stopPrefs?.()}willUpdate(e){(e.has("_items")||e.has("_found")||e.has("_stack"))&&(this._flipBefore=Oe(this.renderRoot)),this._confirm&&(this._lastConfirm=this._confirm),this._removing&&(this._lastRemoving=this._removing.item)}updated(e){if(this._flipBefore&&((!e.has("_stack")||e.get("_stack")?.length===this._stack.length)&&Et(this.renderRoot,this._flipBefore,this),this._flipBefore=null),this.hass&&!this._stack.length&&this._load(),this._scrollTo!==null&&e.has("_stack")){let t=this.parentElement;t&&(t.scrollTop=this._scrollTo),this._scrollTo=null}}get _searching(){return this._query.trim().length>=2}_load(){let e=this._query.trim(),t=this._searching?`search|${e}`:`${this._category}|${this._favorites}`;if(t!==this._listKey){if(this._listKey=t,window.clearTimeout(this._searchTimer),this._searching){this._loading=!0,this._searchTimer=window.setTimeout(async()=>{try{let s=await this.hass.callWS({type:"cloudless_mixtape/library/search",query:e,limit:8});t===this._listKey&&(this._found=s)}catch(s){t===this._listKey&&(this._found={track:[],album:[],artist:[],playlist:[]}),this._fail(s)}finally{t===this._listKey&&(this._loading=!1)}},bn);return}if(this._found=null,this._items=null,this._category==="recent"){this._more=!1,Rt(this.hass,!0).then(s=>{t===this._listKey&&(this._items=s)}),this._loadDiscover(!1);return}this._page(t,0)}}async _loadDiscover(e){if(!(!this.hass||this._discoverLoading)){this._discoverLoading=!0,e&&(this._discover=null);try{let t=await this.hass.callWS({type:"cloudless_mixtape/discover",...e?{refresh:!0}:{}});this._discover={rows:t?.rows??[],built_at:t?.built_at??null}}catch(t){this._discover=this._discover??{rows:[],built_at:null},e&&this._fail(t)}finally{this._discoverLoading=!1}}}async _page(e,t){this._loading=!0;try{let s=await this.hass.callWS({type:"cloudless_mixtape/library/list",media_type:this._category,favorite:this._category!=="tag"&&this._favorites,limit:vn,offset:t});if(e!==this._listKey)return;this._items=t?[...this._items??[],...s.items]:s.items,this._more=s.more}catch(s){e===this._listKey&&(this._items=this._items??[]),this._fail(s)}finally{e===this._listKey&&(this._loading=!1)}}async _enter(e){this._endSelect();let t={item:e,tracks:null,albums:[]};this._scrolls.push(this.parentElement?.scrollTop??0),this._scrollTo=0,this._navDir=1,this._stack=[...this._stack,t],this._open=null,this._follow=null,e.media_type==="artist"&&this._loadFollow(e.uri);try{let s=await this.hass.callWS({type:"cloudless_mixtape/library/open",media_type:e.media_type,item_id:e.item_id,provider:e.provider});t.tracks=s.tracks??[],t.albums=s.albums??[]}catch(s){t.tracks=[],t.failed=!0,this._fail(s)}this._stack=[...this._stack]}async _loadFollow(e){try{let t=await this.hass.callWS({type:"cloudless_mixtape/follow/state",uri:e});this._stack[this._stack.length-1]?.item.uri===e&&(this._follow={uri:e,id:t?.following?t.follow_id??null:null,busy:!1})}catch{}}async _toggleFollow(e){let t=this._follow;if(!t||t.busy||!this.hass)return;let s=x(this.hass);this._follow={...t,busy:!0};try{if(t.id!==null)await this.hass.callWS({type:"cloudless_mixtape/follow/remove",follow_id:t.id}),this._follow={uri:t.uri,id:null,busy:!1},this._toast(s("unfollowed",{name:e.title}));else{let i=await this.hass.callWS({type:"cloudless_mixtape/follow/add",uri:e.uri,name:e.title});this._follow={uri:t.uri,id:i?.id??0,busy:!1},this._toast(s("followed",{name:e.title}))}}catch(i){this._follow={...t,busy:!1},this._toast(i?.code==="not_an_artist"||i?.code==="no_releases_source"?s("follow_unavailable"):s("failed",{detail:i?.message??String(i)}))}}render(){let e=x(this.hass),t=this._stack[this._stack.length-1];return r`${ae(this._stack.length,r`<div class="pane ${this._navDir?"mx-pane-in":""}" style="--mx-dir:${this._navDir||1}">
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
              ${mi.map(t=>r`<button class="pill ${t===this._category?"on":""}" @click=${()=>this._choose(t)}>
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
      ${this._searching?this._renderFound(e):this._category==="recent"?this._renderDiscover(e):this._renderList(e)}
    `}_renderList(e){let t=this._items;return t?t.length?r`${this._category==="track"?this._selectTools(e):p}
      <div class="list">
      ${this._rows(e,t,!1)}
      ${this._more?r`<button class="pill more" ?disabled=${this._loading} @click=${()=>this._page(this._listKey,t.length)}>
            <span>${e(this._loading?"loading":"load_more")}</span>
          </button>`:p}
    </div>`:r`<p class="sub mx-fade-in">${e(this._category==="tag"?"tags_none_yet":"empty_list")}</p>`:this._renderSkeleton()}_renderDiscover(e){let t=this._discover,s=this._items;if(!t&&!s)return this._renderSkeleton();let i=(t?.rows??[]).filter(n=>n.items.length);return!i.some(n=>n.id==="recent")&&s?.length&&i.push({id:"recent",kind:"playlists",title:"",source:"",items:s}),r`<div class="discover">
      <div class="discover-tools">
        <button class="pill quiet" ?disabled=${this._discoverLoading} @click=${()=>this._loadDiscover(!0)}>
          ${u("refresh")}<span>${e(this._discoverLoading?"loading":"discover_reload")}</span>
        </button>
      </div>
      ${i.map((n,a)=>this._renderDiscoverRow(e,n,a))}
      ${!t&&this._discoverLoading?this._renderShelfSkeleton():p}
      ${t&&!i.length?r`<p class="sub mx-fade-in">${e("discover_empty")}</p>`:p}
    </div>`}_discoverHeading(e,t){let s=t.source==="apple_music"||t.source.startsWith("apple_music")?"Apple Music":fi(t.source)||"";return t.id==="new_releases"?{title:e("discover_new_releases"),source:e("discover_source_followed")}:t.id==="fresh_tracks"?{title:e("discover_fresh"),source:e("discover_source_similar")}:t.id==="recent"?{title:e("discover_recent"),source:""}:t.id.startsWith("similar")?{title:e("discover_similar",{name:t.seed??""}),source:e("discover_source_similar")}:{title:t.title||e("discover_for_you"),source:s||t.source}}_renderDiscoverRow(e,t,s){let{title:i,source:n}=this._discoverHeading(e,t),a=t.kind==="tracks";return r`<section class="shelf mx-row-in" style="--i:${s}">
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
            ${t.items.map(l=>r`<button class="card" role="listitem" title=${xe(l)} @click=${()=>this._tapCard(l)}>
                ${l.image?r`<img class="card-art ${l.media_type==="artist"?"round":""}" src=${l.image} alt="" loading="lazy" draggable="false" />`:r`<span class="card-art ${l.media_type==="artist"?"round":""}">${u(l.media_type==="artist"?"person":"music")}</span>`}
                <span class="card-title">${xe(l)}</span>
                <span class="card-sub">${wn(e,l)}</span>
              </button>`)}
          </div>`}
    </section>`}_renderShelfSkeleton(){return r`<div class="shelf" aria-busy="true">
      <div class="shelf-head"><span class="shelf-text"><b class="bone"></b></span></div>
      <div class="shelf-scroll">${Array.from({length:5},()=>r`<span class="card"><span class="card-art bone"></span><b class="bone"></b></span>`)}</div>
    </div>`}_tapCard(e){e.media_type==="track"?this._menu(e):this._enter(e)}async _addMany(e,t,s){let i=x(this.hass),n=this.player;if(!n||!this.hass)return this._toast(i("need_player"));let a=e.map(l=>l.uri).filter(Boolean);if(a.length){try{await this.hass.callWS({type:"cloudless_mixtape/queue/add",player_id:n.player_id,uris:a,mode:s})}catch(l){return this._fail(l)}this.dispatchEvent(new CustomEvent("mx-queued",{detail:{mode:s},bubbles:!0,composed:!0})),this._toast(i(s==="play"?"playing_now":"added_end",{title:t}))}}_renderFound(e){let t=this._found;if(!t)return this._renderSkeleton();let s=h=>ot.map(_=>[_,(t[_]??[]).filter(f=>!!f.in_library===h)]).filter(([,_])=>_.length),i=s(!0),n=s(!1);if(!i.length&&!n.length)return r`<p class="sub">${e(this._loading?"loading":"empty_list")}</p>`;let a=fi(n[0]?.[1][0]?.provider),l=(h,_,f)=>_.length?r`<h3 class="section">${h}</h3>
            ${_.map(([v,y])=>r`<h4>${e(`cat_${v}`)}</h4>${this._rows(e,y,f)}`)}`:p;return r`${(t.track??[]).length?this._selectTools(e):p}
      <div class="list">
      ${l(e("in_your_library"),i,!1)}
      ${l(a?e("in_catalog",{provider:a}):e("in_catalog_any"),n,!0)}
    </div>`}_renderDetail(e,t){let{item:s,tracks:i,albums:n}=t,a=s.media_type==="artist",l=(i??[]).filter(h=>h.media_type==="track");return r`
      <button class="back" @click=${this._back}>${u("back")}${e("back")}</button>
      <div class="head">
        ${this._art(s,a)}
        <div class="text">
          <span class="name">${xe(s)}</span>
          <span class="by">${s.media_type==="tag"?vi(e,s):os(s)}</span>
          ${i?r`<span class="by">${e("count_tracks",{n:i.length})}</span>`:p}
        </div>
      </div>
      <div class="head-actions">
        <button class="pill primary" ?disabled=${!this.player} @click=${()=>this._add(s,"play")}>${u("play")}<span>${e("play_all")}</span></button>
        <button class="pill" ?disabled=${!this.player} @click=${()=>this._add(s,"play",!1,null,!0)}>${u("shuffle")}<span>${e("shuffle_play")}</span></button>
        <button class="pill" ?disabled=${!this.player} @click=${()=>this._add(s,"next")}>${u("playNext")}<span>${e("play_next")}</span></button>
        <button class="pill" ?disabled=${!this.player} @click=${()=>this._add(s,"end")}>${u("addEnd")}<span>${e("add_end")}</span></button>
        <button class="pill" aria-label=${e("tags_all_songs")} title=${e("tags_all_songs")} ?disabled=${!i} @click=${()=>this._tagAll(s,l)}>
          ${u("tag")}
        </button>
        ${l.length?r`<button class="pill ${this._selecting?"on":""}" @click=${this._toggleSelect}>${u("select")}<span>${e("select")}</span></button>`:p}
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
      ${i?r`<div class="list">
            ${n.length?r`<h3>${e("cat_album")}</h3>${this._rows(e,n,!1)}`:p}
            ${n.length&&i.length?r`<h3>${e("cat_track")}</h3>`:p}
            ${this._rows(e,i,!1)}
            ${!i.length&&!n.length?r`<p class="sub">${e("empty_list")}</p>`:p}
          </div>`:this._renderSkeleton()}
    `}_renderRow(e,t,s,i=0,n=t.uri,a={}){let l=this.snapshot?.settings,h=l?.rating_mode==="stars",_=t.media_type==="track",f=this._wide,v=!f&&this._open===n,y=t.media_type==="artist",$=_?h?t.rating!==null&&t.rating!==void 0?r`<span class="mark">${u("star")}${(t.rating/20).toLocaleString(this.hass?.language)}</span>`:p:t.favorite?r`<span class="mark">${u("heart")}</span>`:p:p,C=this._swipe(e,t),D=_&&!!l&&!!(t.song_id||t.uri),M=this._ghosts.get(t.uri),k=this._selecting,P=k&&_&&this._picked.has(t.uri);return r`<cloudless-mixtape-swipe
      class="row mx-row-in ${v&&!M&&!k?"open":""} ${P?"picked":""} ${k&&!_?"unpickable":""} ${a.sub?"sub-version":""} ${_&&t.blocked?"blocked":""}"
      style="--i:${i}"
      data-flip=${n}
      data-uri=${t.uri}
      ?disabled=${!this.player||!!M||k}
      .removed=${!!M&&!M.restoring}
      .removedText=${e("removed_mark")}
      .undoText=${e("undo")}
      .undoable=${!!M?.restore}
      .start=${C.start}
      .end=${C.end}
      @mx-swipe=${A=>this._swiped(t,A.detail.id,A.detail.row)}
      @mx-undo=${()=>void this._undoRemove(t)}
    >
      <div class="line">
        <button
          class="main"
          ?disabled=${!!M||k&&!_}
          role=${k&&_?"checkbox":p}
          aria-checked=${k&&_?P?"true":"false":p}
          aria-expanded=${_&&!f&&!M&&!k?v?"true":"false":p}
          @click=${()=>!M&&(k?_&&this._pick(t):this._tap(t,n))}
          @contextmenu=${A=>{A.preventDefault(),k||this._menu(t)}}
        >
          ${k&&_?r`<span class="pick mx-fade-in" aria-hidden="true">${u("check")}</span>`:p}
          ${t.image?r`<img class="art ${y?"round":""}" src=${t.image} alt="" loading="lazy" draggable="false" />`:this._art(t,y,!0)}
          <span class="text">
            <span class="name">${_?$n(t):xe(t)}</span>
            ${_?r`<span class="by ver-line">${Mt(e,t)}<span class="who">${os(t)}</span></span>`:r`<span class="by">${t.media_type==="tag"?[vi(e,t),e("n_songs",{n:(t.songs??0).toLocaleString(this.hass?.language)})].filter(Boolean).join(" \xB7 "):os(t)}</span>`}
          </span>
          ${s&&t.in_library?r`<span class="mark lib" title=${e("in_library")} aria-label=${e("in_library")}>${u("check")}</span>`:p}
          ${_?Ne(t.tags,this.snapshot?.tags):p} ${$}
          ${_?r`<span class="time">${t.duration?Q(t.duration):""}</span>`:p}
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
        ${f&&!M&&!k?r`<span class="inline">
              <button class="icon-btn" ?disabled=${!this.player} aria-label=${e("play_next")} title=${e("play_next")} @click=${()=>this._add(t,"next")}>
                ${u("playNext")}
              </button>
              <button class="icon-btn" ?disabled=${!this.player} aria-label=${e("add_end")} title=${e("add_end")} @click=${()=>this._add(t,"end")}>
                ${u("addEnd")}
              </button>
              ${D?this._rateButton(e,t,!0):p}
              <button class="icon-btn" aria-label=${e("more_actions")} title=${e("more_actions")} @click=${()=>this._menu(t)}>
                ${u("more")}
              </button>
            </span>`:p}
      </div>
      ${_&&!f&&!M&&!k?r`<cloudless-mixtape-fold
            data-noswipe
            .open=${v}
            .content=${()=>r`<div class="actions">
              ${D?this._rateButton(e,t,!1):r`<span></span>`}
              <span class="buttons">
                <button class="icon-btn" ?disabled=${!this.player} aria-label=${e("play_now")} title=${e("play_now")} @click=${()=>this._add(t,"play")}>
                  ${u("play")}
                </button>
                <button class="icon-btn" ?disabled=${!this.player} aria-label=${e("play_next")} title=${e("play_next")} @click=${()=>this._add(t,"next")}>
                  ${u("playNext")}
                </button>
                <button class="icon-btn" ?disabled=${!this.player} aria-label=${e("add_end")} title=${e("add_end")} @click=${()=>this._add(t,"end")}>
                  ${u("addEnd")}
                </button>
                <button class="icon-btn" aria-label=${e("more_actions")} title=${e("more_actions")} @click=${()=>this._menu(t)}>
                  ${u("more")}
                </button>
              </span>
            </div>`}
          ></cloudless-mixtape-fold>`:p}
    </cloudless-mixtape-swipe>`}_art(e,t,s=!1){return e.image?r`<img class="art ${t?"round":""}" src=${e.image} alt="" loading=${s?"lazy":"eager"} draggable="false" />`:e.media_type==="tag"?r`<span class="art round tagged" style="--tag:${oe(e.color)}">${u(e.shared?"people":"tag")}</span>`:r`<span class="art ${t?"round":""}">${u("music")}</span>`}_selectTools(e){return r`<div class="list-tools">
      <button class="pill ${this._selecting?"on":"quiet"}" aria-pressed=${this._selecting?"true":"false"} @click=${this._toggleSelect}>
        ${u("select")}<span>${e("select")}</span>
      </button>
    </div>`}_toggleSelect(){this._selecting?this._endSelect():(this._selecting=!0,this._open=null)}_endSelect(){!this._selecting&&!this._picked.size||(this._selecting=!1,this._picked=new Map)}_pick(e){let t=new Map(this._picked);t.has(e.uri)?t.delete(e.uri):t.set(e.uri,e),this._picked=t}_shownTracks(){let e=this._stack[this._stack.length-1];return(e?e.tracks??[]:this._searching?this._found?.track??[]:this._items??[]).filter(s=>s.media_type==="track"&&!this._ghosts.has(s.uri))}_renderSelectBar(e){let t=[...this._picked.values()],s=this._shownTracks(),i=s.length>0&&s.every(l=>this._picked.has(l.uri)),n=t.map(l=>l.uri),a=!t.length;return r`<div class="select-bar" role="toolbar" aria-label=${e("select")}>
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
    </div>`}_tagAll(e,t){let s=x(this.hass),i=e.media_type!=="artist"&&t.length?{uris:t.map(n=>n.uri)}:{uris:[e.uri]};this._sheet({kind:"tags",title:s("tags_for",{title:xe(e)}),target:i})}_sheet(e){this.dispatchEvent(new CustomEvent("mx-sheet",{detail:e,bubbles:!0,composed:!0}))}patchTags(e){let t=new Set(e.target.uris??[]),s=new Set(e.target.song_ids??[]),i=a=>{if(a.media_type!=="track"||!(t.has(a.uri)||a.song_id&&s.has(a.song_id)))return a;let l=new Set((a.tags??[]).filter(h=>!e.remove.includes(h)));return e.add.forEach(h=>l.add(h)),{...a,tags:[...l]}},n=a=>a.map(i);if(this._items&&(this._items=n(this._items)),this._found){let a=this._found;this._found=Object.fromEntries(ot.map(l=>[l,n(a[l]??[])]))}this._stack=this._stack.map(a=>({...a,tracks:a.tracks?n(a.tracks):null})),this._discover&&(this._discover={...this._discover,rows:this._discover.rows.map(a=>({...a,items:n(a.items)}))})}_rateButton(e,t,s){let i=this.snapshot?.settings.rating_mode==="stars",n=i?t.rating!==null&&t.rating!==void 0:t.favorite,a=u(i?n?"star":"starOutline":n?"heart":"heartOutline"),l=e("rate_song",{title:t.title}),h=()=>this._rateWindow(t);return s?r`<button class="icon-btn ${n?"rated":""}" aria-label=${l} title=${e("rate")} @click=${h}>${a}</button>`:r`<button class="rate-btn ${n?"rated":""}" aria-label=${l} @click=${h}>
      ${a}<span>${i&&n?(t.rating/20).toLocaleString(this.hass?.language):e("rate")}</span>
    </button>`}_rows(e,t,s){let i=new Map,n=t.map(l=>{let h=i.get(l.uri)??0;return i.set(l.uri,h+1),{item:l,key:h?`${l.uri}#${h}`:l.uri}}),a=[];for(let l=0;l<n.length;){let h=n[l],_=h.item.media_type==="track"&&(h.item.versions??1)>1&&(h.item.title_id??0)>0?h.item.title_id:null,f=l+1;if(_!==null)for(;f<n.length&&n[f].item.media_type==="track"&&n[f].item.title_id===_;)f+=1;if(f-l<2){a.push({...h,fold:{}}),l+=1;continue}let v=`${_}|${h.key}`,y=this._expanded.has(v);if(a.push({...h,fold:{group:v,hidden:f-l-1,open:y}}),y)for(let $=l+1;$<f;$+=1)a.push({...n[$],fold:{sub:!0}});l=f}return B(a,l=>l.key,(l,h)=>this._renderRow(e,l.item,s,h,l.key,l.fold))}_toggleGroup(e){let t=new Set(this._expanded);t.has(e)?t.delete(e):t.add(e),this._expanded=t}_renderSkeleton(e=8){return r`<div class="list" aria-busy="true">
      ${Array.from({length:e},()=>r`<div class="skeleton"><i></i><span><b></b><b></b></span></div>`)}
    </div>`}_swipe(e,t){let s=(t.media_type==="track"||t.media_type==="album")&&t.in_library,i=this._prefs.library_swipe_right,n=this._prefs.confirm_library_remove,a=`${this.hass?.language}|${i}|${s}|${n}`,l=this._swipeCache.get(a);if(!l){let h={id:"next",label:e("play_next"),icon:"playNext",tone:i==="next"?"accent":"muted"},_={id:"end",label:e("add_end"),icon:"addEnd",tone:i==="end"?"accent":"muted"},f={id:"play",label:e("play_now"),icon:"play",tone:"muted"},v={id:"more",label:e("more_actions"),icon:"more",tone:"muted"};l={start:i==="next"?[h,_,f]:[_,h,f],end:s?[{id:"remove",label:e("remove"),icon:"libRemove",tone:"danger",leaves:!n},v]:[v]},this._swipeCache.set(a,l)}return l}_swiped(e,t,s){t==="more"?this._menu(e):t==="remove"?this._askRemove(e,s):this._add(e,t,!1,s)}_renderConfirm(e){let t=this._confirm??this._lastConfirm;return t?r`<div class="confirm" role="alertdialog">
      <span>${e("replace_question")}</span>
      <span class="buttons">
        <button class="pill primary" @click=${()=>this._add(t,"play",!0,null,this._confirmShuffle)}>${e("replace")}</button>
        <button class="pill" @click=${()=>this._add(t,"next",!1,null,this._confirmShuffle)}>${e("rather_next")}</button>
        <button class="pill quiet" @click=${()=>this._confirm=null}>${e("cancel")}</button>
      </span>
    </div>`:p}_renderRemoving(e){let t=this._removing?.item??this._lastRemoving;return t?r`<div class="confirm" role="alertdialog">
      <span>${e("remove_library_question",{title:xe(t)})}</span>
      <span class="buttons">
        <button class="pill danger" @click=${()=>this._confirmRemove()}>${u("libRemove")}<span>${e("remove")}</span></button>
        <button class="pill quiet" @click=${()=>this._removing=null}>${e("cancel")}</button>
      </span>
    </div>`:p}_choose(e){this._endSelect(),this._category=e,this._open=null,be(rs,e)}_back(){this._endSelect(),this._scrollTo=this._scrolls.pop()??0,this._navDir=-1,this._stack=this._stack.slice(0,-1),this._open=null}_tap(e,t){e.media_type!=="track"?this._enter(e):this._wide?this._menu(e):this._open=this._open===t?null:t}async _add(e,t,s=!1,i,n=!1){let a=x(this.hass),l=this.player;if(!l||!this.hass)return this._toast(a("need_player"));let h=Ce(e);if(h&&t==="play")return this._confirm=null,this._open=null,this._sheet({kind:"versions",item:e,mode:"play"});if(t==="play"&&this.playing&&!s){this._confirm=e,this._confirmShuffle=n;return}this._confirm=null;let _=e.uri;if(h)try{let $=await this.hass.callWS({type:"cloudless_mixtape/title/choose",song_id:e.song_id});$?.uri&&(_=$.uri)}catch{}let f;try{f=await this.hass.callWS({type:"cloudless_mixtape/queue/add",player_id:l.player_id,uris:[_],mode:t,...n?{shuffle:!0}:{}})}catch($){return this._fail($)}this._open=null,Lt(i??this._rowOf(e.uri)),this.dispatchEvent(new CustomEvent("mx-queued",{detail:{mode:t},bubbles:!0,composed:!0}));let v=f?.item_ids??[],y=t!=="play"&&v.length?async()=>{try{for(let $ of v)await this.hass.callWS({type:"cloudless_mixtape/queue/remove",player_id:l.player_id,item_id:$});this._toast(a("removed",{title:e.title}))}catch($){this._fail($)}}:void 0;this._toast(a(n?"shuffle_playing":t==="play"?"playing_now":t==="next"?"moved_next":"added_end",{title:e.title}),y)}_askRemove(e,t){this._prefs.confirm_library_remove?this._removing={item:e,row:t}:this._remove(e,t)}_confirmRemove(){let e=this._removing;this._removing=null,e&&this._remove(e.item,e.row)}async _remove(e,t){if(!this.hass||this._ghosts.has(e.uri))return;let s=t?.isConnected?t:this._rowOf(e.uri);s&&!(t&&t===s&&!this._prefs.confirm_library_remove)&&await s.flyOut(-1),this._setGhost(e.uri,{restoring:!1});let i;try{i=await this.hass.callWS({type:"cloudless_mixtape/library/remove",uri:e.uri})}catch(n){return this._dropGhost(e.uri),this._fail(n)}this._setGhost(e.uri,{restoring:!1,restore:i?.restore_uri??void 0}),this._ghostTimers.set(e.uri,window.setTimeout(()=>void this._vanish(e.uri),gi))}async _vanish(e){let t=this._ghosts.get(e);if(!t||t.restoring)return;let s=[...this.renderRoot.querySelectorAll("cloudless-mixtape-swipe")].filter(i=>i.dataset.uri===e);await Promise.all(s.map(i=>i.vanish())),this._drop(e),this._dropGhost(e)}async _undoRemove(e){let t=this._ghosts.get(e.uri);if(!(!t?.restore||t.restoring||!this.hass)){window.clearTimeout(this._ghostTimers.get(e.uri)),this._setGhost(e.uri,{...t,restoring:!0});try{let s=await this.hass.callWS({type:"cloudless_mixtape/library/add",uri:t.restore});this._dropGhost(e.uri),s?.uri&&s.uri!==e.uri&&this._patch(e.uri,{uri:s.uri,in_library:!0})}catch(s){this._setGhost(e.uri,{...t,restoring:!1}),this._ghostTimers.set(e.uri,window.setTimeout(()=>void this._vanish(e.uri),gi)),this._fail(s)}}}_setGhost(e,t){let s=new Map(this._ghosts);s.set(e,t),this._ghosts=s}_dropGhost(e){if(window.clearTimeout(this._ghostTimers.get(e)),this._ghostTimers.delete(e),!this._ghosts.has(e))return;let t=new Map(this._ghosts);t.delete(e),this._ghosts=t}_drop(e){let t={items:-1,found:null,stack:[]},s=i=>i.filter(n=>n.uri!==e);if(this._items&&(t.items=this._items.findIndex(i=>i.uri===e),this._items=s(this._items)),this._found){let i=this._found,n=ot.find(a=>i[a]?.some(l=>l.uri===e));n&&(t.found={type:n,index:i[n].findIndex(a=>a.uri===e)},this._found={...i,[n]:s(i[n])})}return this._stack=this._stack.map((i,n)=>{let a=i.tracks?.findIndex(h=>h.uri===e)??-1,l=i.albums.findIndex(h=>h.uri===e);return t.stack[n]={tracks:a,albums:l},a<0&&l<0?i:{...i,tracks:i.tracks?s(i.tracks):null,albums:s(i.albums)}}),t}_rowOf(e){return[...this.renderRoot.querySelectorAll("cloudless-mixtape-swipe")].find(t=>t.dataset.uri===e)??null}_menu(e){this.dispatchEvent(new CustomEvent("mx-sheet",{detail:{kind:"item",item:e},bubbles:!0,composed:!0}))}_rateWindow(e){let t={song_id:e.song_id??null,uri:e.uri,title:xe(e),artists:e.artists,image:e.image,rating:e.rating??null,favorite:e.favorite,tags:e.tags};this.dispatchEvent(new CustomEvent("mx-sheet",{detail:{kind:"rate",target:t},bubbles:!0,composed:!0}))}markInLibrary(e,t){this._patch(e,t?{in_library:!0,uri:t}:{in_library:!0})}patchSongs(e){let t=new Map(e.map(i=>[i.song_id,i.change])),s=i=>i.map(n=>{let a=n.song_id?t.get(n.song_id):void 0;return a?{...n,...a}:n});if(this._items&&(this._items=s(this._items)),this._found){let i=this._found;this._found=Object.fromEntries(ot.map(n=>[n,s(i[n]??[])]))}this._stack=this._stack.map(i=>({...i,tracks:i.tracks?s(i.tracks):null})),this._discover&&(this._discover={...this._discover,rows:this._discover.rows.map(i=>({...i,items:s(i.items)}))})}patchSong(e,t){this._patch(e,t)}_patch(e,t){let s=i=>i.map(n=>n.uri===e?{...n,...t}:n);if(this._items&&(this._items=s(this._items)),this._found){let i=this._found;this._found=Object.fromEntries(ot.map(n=>[n,s(i[n]??[])]))}this._stack=this._stack.map(i=>({...i,tracks:i.tracks?s(i.tracks):null,albums:s(i.albums)})),this._discover&&(this._discover={...this._discover,rows:this._discover.rows.map(i=>({...i,items:s(i.items)}))})}_fail(e){this._toast(x(this.hass)("failed",{detail:e?.message??String(e)}))}_toast(e,t){this.dispatchEvent(new CustomEvent("mx-toast",{detail:{text:e,undo:t},bubbles:!0,composed:!0}))}};c([b({attribute:!1})],q.prototype,"hass",2),c([b({attribute:!1})],q.prototype,"snapshot",2),c([b({attribute:!1})],q.prototype,"player",2),c([b({type:Boolean})],q.prototype,"playing",2),c([g()],q.prototype,"_category",2),c([g()],q.prototype,"_favorites",2),c([g()],q.prototype,"_query",2),c([g()],q.prototype,"_items",2),c([g()],q.prototype,"_more",2),c([g()],q.prototype,"_loading",2),c([g()],q.prototype,"_found",2),c([g()],q.prototype,"_stack",2),c([g()],q.prototype,"_open",2),c([g()],q.prototype,"_confirm",2),c([g()],q.prototype,"_confirmShuffle",2),c([g()],q.prototype,"_discover",2),c([g()],q.prototype,"_discoverLoading",2),c([g()],q.prototype,"_follow",2),c([g()],q.prototype,"_removing",2),c([g()],q.prototype,"_ghosts",2),c([g()],q.prototype,"_wide",2),c([g()],q.prototype,"_prefs",2),c([g()],q.prototype,"_selecting",2),c([g()],q.prototype,"_picked",2),c([g()],q.prototype,"_expanded",2);function wn(d,o){return o.media_type==="album"?[o.artists.join(", "),o.year].filter(Boolean).join(" \xB7 "):o.media_type==="artist"?d("cat_artist_one"):o.media_type==="playlist"?o.owner||d("cat_playlist_one"):o.artists.join(", ")}function fi(d){if(!d||d==="library")return"";let o=d.split("--")[0];return xn[o]??""}function xe(d){return d.version?`${d.title} (${d.version})`:d.title}function $n(d){return d.version&&d.version_label?d.title:xe(d)}function vi(d,o){return o.shared?o.own===!1&&o.owner_name?`${d("tag_shared")} \xB7 ${d("tag_of",{name:o.owner_name})}`:d("tag_shared"):""}function os(d){return d.media_type==="track"?d.artists.join(", "):d.media_type==="album"?[d.artists.join(", "),d.year].filter(Boolean).join(" \xB7 "):d.media_type==="playlist"?d.owner:""}customElements.get("cloudless-mixtape-library")||customElements.define("cloudless-mixtape-library",q);var kn=.3,bi=.5,yi=10,X=class extends E{constructor(){super(...arguments);this.player="";this.song="";this.position=0;this.reportedAt=Number.NaN;this.duration=0;this.playing=!1;this.online=!0;this.offset=0;this._offset=null;this._lyrics=null;this._loading=!1;this._now=Date.now();this._for="";this._line=-1;this._ticker=new Ie(()=>this._now=Date.now())}disconnectedCallback(){super.disconnectedCallback(),this._ticker.stop(),window.clearTimeout(this._offsetTimer)}static{this.styles=L`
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
  `}willUpdate(e){e.has("offset")&&this._offset!==null&&Math.abs(this.offset-this._offset)<.01&&(this._offset=null);let t=`${this.player}|${this.song}|${this.online}`;t!==this._for&&this.hass&&this.player&&this.song&&(this._for=t,this._load(t))}async _load(e){this._loading=!0,this._lyrics=null,this._line=-1;try{let t=await this.hass.callWS({type:"cloudless_mixtape/lyrics",player_id:this.player,online:this.online});e===this._for&&(this._lyrics=t)}catch{e===this._for&&(this._lyrics=null)}finally{e===this._for&&(this._loading=!1)}}render(){let e=x(this.hass),t=this._lyrics;if(this._loading)return r`<div class="note">…</div>`;if(!t||!t.synced&&!t.plain)return r`<div class="note">${e("lyrics_none")}</div>`;let s=t.source==="lrclib"?r`<div class="source">${e("lyrics_from_lrclib")}</div>`:p;if(!t.synced)return r`<div class="scroll"><div class="plain">${t.plain}</div>${s}</div>`;let i=this._current(t.synced);return r`<div class="scroll">
        <div class="lines">
          ${t.synced.map(([,n],a)=>r`<div class="line ${a===i?"now":a<i?"past":""} ${n?"":"gap"}" data-line=${a}>${n}</div>`)}
        </div>
        ${s}
      </div>
      ${this._renderShift()}`}_renderShift(){let e=x(this.hass),t=this._offset??this.offset,s=n=>n.toLocaleString(this.hass?.language,{maximumFractionDigits:1}),i=Math.abs(t)<.01?e("lyrics_offset_none"):t>0?e("lyrics_offset_later",{n:s(t)}):e("lyrics_offset_earlier",{n:s(-t)});return r`<div class="shift ${this._offset!==null?"moved":""}" @click=${n=>n.stopPropagation()}>
      <button aria-label=${e("lyrics_earlier")} title=${e("lyrics_earlier")} @click=${()=>this._shift(-bi)}>${u("minus")}</button>
      <span aria-live="polite">${i}</span>
      <button aria-label=${e("lyrics_later")} title=${e("lyrics_later")} @click=${()=>this._shift(bi)}>${u("plus")}</button>
    </div>`}_shift(e){let t=this._offset??this.offset,s=Math.max(-yi,Math.min(yi,Math.round((t+e)*2)/2));this._offset=s,window.clearTimeout(this._offsetTimer),this._offsetTimer=window.setTimeout(async()=>{try{await this.hass?.callWS({type:"cloudless_mixtape/lyrics/offset",player_id:this.player,seconds:s})}catch{this._offset===s&&(this._offset=null)}},600)}_current(e){let t=this._offset??this.offset,s=Xt(this.position,this.reportedAt,this.playing,this.duration,this._now)+kn-t,i=-1;for(let n=0;n<e.length&&e[n][0]<=s;n++)i=n;return i}updated(){let e=this._lyrics?.synced;if(this._ticker.run(this.isConnected&&this.playing&&!!e,250),!e)return;let t=this._current(e);if(t===this._line)return;this._line=t;let s=this.renderRoot.querySelector(`[data-line="${Math.max(t,0)}"]`);if(!s)return;let i=this.renderRoot.querySelector(".scroll");if(!i)return;let n=s.offsetTop-i.clientHeight*.4,a=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;i.scrollTo({top:Math.max(0,n),behavior:a?"auto":"smooth"})}};c([b({attribute:!1})],X.prototype,"hass",2),c([b()],X.prototype,"player",2),c([b()],X.prototype,"song",2),c([b({type:Number})],X.prototype,"position",2),c([b({type:Number})],X.prototype,"reportedAt",2),c([b({type:Number})],X.prototype,"duration",2),c([b({type:Boolean})],X.prototype,"playing",2),c([b({type:Boolean})],X.prototype,"online",2),c([b({type:Number})],X.prototype,"offset",2),c([g()],X.prototype,"_offset",2),c([g()],X.prototype,"_lyrics",2),c([g()],X.prototype,"_loading",2),c([g()],X.prototype,"_now",2);customElements.get("cloudless-mixtape-lyrics")||customElements.define("cloudless-mixtape-lyrics",X);var Me=class extends E{constructor(){super(...arguments);this._stats=null;this._failed=!1;this._hover=null;this._loading=!1}static{this.styles=[O,W,L`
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
    `,L`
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
          <h3>${e("stats")}</h3>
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
    </div>`:p}_date(e){return e?new Date(e*1e3).toLocaleDateString(this.hass?.language,{day:"numeric",month:"short",year:"numeric"}):""}};c([b({attribute:!1})],Me.prototype,"hass",2),c([g()],Me.prototype,"_stats",2),c([g()],Me.prototype,"_failed",2),c([g()],Me.prototype,"_hover",2);customElements.get("cloudless-mixtape-stats")||customElements.define("cloudless-mixtape-stats",Me);var xi=100,ls=864e5,wi="cloudless_mixtape_stats_view",Sn=["today","week","month","all"],Tn=["rating","library","tag","preset","setting","playlist","link","profile","purge","undo"],En=["card","voice","action","automation","sync","system","undo","legacy"],An={rating:"star",library:"libAdd",preset:"tune",setting:"settings",playlist:"playlistAdd",link:"link",profile:"account",tag:"tag",purge:"trash",undo:"undo"},We=class extends E{constructor(){super(...arguments);this.snapshot=null;this._view=re(wi)==="history"?"history":"numbers"}static{this.styles=[O,L`
      :host {
        display: block;
      }
      .switch-row {
        display: flex;
        justify-content: center;
        margin-bottom: 14px;
      }
    `]}render(){let e=x(this.hass);return r`<div class="switch-row">
        <div class="segmented">
          ${["numbers","history"].map(t=>r`<button class=${this._view===t?"on":""} @click=${()=>this._choose(t)}>
                ${e(t==="numbers"?"view_numbers":"view_history")}
              </button>`)}
        </div>
      </div>
      ${this._view==="history"?r`<cloudless-mixtape-history .hass=${this.hass} .snapshot=${this.snapshot}></cloudless-mixtape-history>`:r`<cloudless-mixtape-stats .hass=${this.hass}></cloudless-mixtape-stats>`}`}_choose(e){this._view=e,be(wi,e)}};c([b({attribute:!1})],We.prototype,"hass",2),c([b({attribute:!1})],We.prototype,"snapshot",2),c([g()],We.prototype,"_view",2);var te=class extends E{constructor(){super(...arguments);this.snapshot=null;this._range="week";this._kind="";this._origin="";this._everybody=!1;this._entries=null;this._more=!1;this._loading=!1;this._open=new Map;this._pending=null;this._busy=!1;this._key="";this._lastAnchor=null;this._shown=null}static{this.styles=[O,W,L`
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
    `]}updated(){this._load()}_query(){let e={},t=this._since();return t!==null&&(e.since=t),this._kind&&(e.kind=this._kind),this._origin&&(e.origin=this._origin),this._everybody&&(e.all=!0),e}_since(){let e=new Date;return e.setHours(0,0,0,0),this._range==="today"?Math.floor(e.getTime()/1e3):this._range==="week"?Math.floor((e.getTime()-6*ls)/1e3):this._range==="month"?Math.floor((e.getTime()-29*ls)/1e3):null}_load(e=!1){if(!this.hass)return;let t=JSON.stringify(this._query());t===this._key&&!e||(this._key=t,this._entries=null,this._open=new Map,this._page(t,null))}async _page(e,t){this._loading=!0;try{let s=await this.hass.callWS({type:"cloudless_mixtape/changes",limit:xi,...this._query(),...t?{before_id:t}:{}});if(e!==this._key)return;this._entries=t?[...this._entries??[],...s]:s,this._more=s.length>=xi}catch(s){e===this._key&&(this._entries=this._entries??[]),this._fail(s)}finally{e===this._key&&(this._loading=!1)}}async _toggle(e){let t=new Map(this._open);if(t.has(e.id)){t.delete(e.id),this._open=t;return}t.set(e.id,null),this._open=t;try{let s=await this.hass.callWS({type:"cloudless_mixtape/changes/parts",change_id:e.id,...this._everybody?{all:!0}:{}});this._open=new Map(this._open).set(e.id,s)}catch(s){this._fail(s)}}render(){let e=x(this.hass),t=!!this.hass?.user?.is_admin,s=this._entries,i=this._range!=="all"||!!this._kind||!!this._origin;return r`
      <div class="filters">
        <div class="chips">
          ${Sn.map(n=>r`<button class="pill ${this._range===n?"on":""}" @click=${()=>this._range=n}>
                <span>${e(`range_${n}`)}</span>
              </button>`)}
        </div>
        <div class="selects">
          <select aria-label=${e("filter_kind")} @change=${n=>this._kind=n.target.value}>
            <option value="" ?selected=${!this._kind}>${e("all_kinds")}</option>
            ${Tn.map(n=>r`<option value=${n} ?selected=${this._kind===n}>${e(`kind_${n}`)}</option>`)}
          </select>
          <select aria-label=${e("filter_origin")} @change=${n=>this._origin=n.target.value}>
            <option value="" ?selected=${!this._origin}>${e("all_origins")}</option>
            ${En.map(n=>r`<option value=${n} ?selected=${this._origin===n}>${e(`origin_${n}`)}</option>`)}
          </select>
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
          ${B(n,a=>a.id,a=>this._renderEntry(e,a))}`)}_dayLabel(e,t){let s=new Date(t*1e3);s.setHours(0,0,0,0);let i=new Date;i.setHours(0,0,0,0);let n=Math.round((i.getTime()-s.getTime())/ls);return n===0?e("today"):n===1?e("yesterday"):s.toLocaleDateString(this.hass?.language,{weekday:"short",day:"numeric",month:"long"})}_renderEntry(e,t){let s=this._open.get(t.id),i=!!t.undone_by,n=!i&&t.kind!=="link"&&t.kind!=="purge"&&!(t.kind==="profile"&&(t.old===null||t.new===null)),a=new Date(t.at*1e3).toLocaleTimeString(this.hass?.language,{hour:"2-digit",minute:"2-digit"}),l=t.user_name||e(`origin_${t.origin}`),h=this._everybody&&t.profile_name?` \xB7 ${t.profile_name}`:"";return r`<div class="entry mx-row-in ${i?"undone":""}">
        ${u(An[t.kind]??"music")}
        <span class="text">
          <span class="what">${this._what(e,t)}</span>
          <span class="how">${this._how(e,t)}</span>
          <span class="by">${a} · ${l}${t.user_name&&t.origin!=="card"?` (${e(`origin_${t.origin}`)})`:""}${h}${i?` \xB7 ${e("undone_mark")}`:""}</span>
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
          ${n?r`<button class="icon-btn" aria-label=${e("undo_change")} title=${e("undo_change")} @click=${()=>this._ask({title:this._what(e,t),anchor:t.id,ids:[t.id]})}>
                ${u("undo")}
              </button>`:p}
        </span>
      </div>
      ${this._question(e,t.id)}
      ${s!==void 0?r`<div class="parts">
            ${s===null?r`<p class="sub">${e("loading")}</p>`:s.map(_=>r`<div class="entry ${_.undone_by?"undone":""}">
                    <span class="text"><span class="what">${this._what(e,_)}</span><span class="how">${this._how(e,_)}</span></span>
                  </div>`)}
          </div>`:p}`}_what(e,t){return t.kind==="undo"?e("undo_entry",{n:t.label||"0"}):t.kind==="setting"?e("kind_setting"):t.kind==="link"&&t.subject==="songs"?e("same_recordings",{n:t.new?.merged??0}):t.kind==="purge"?e("purge_entry",{n:t.new?.songs??t.new?.deleted??t.parts??0}):t.kind==="library"&&t.subject.startsWith("profile:")?t.new?.copied_from!==void 0?e("library_copied",{name:t.label}):e("kind_library"):t.label||e(`kind_${t.kind}`)}_how(e,t){let s=t.old??{},i=t.new??{};switch(t.kind){case"rating":return`${this._rating(e,t.old)} \u2192 ${this._rating(e,t.new)}`;case"library":{let n=i.songs??s.songs,a=i.in_library===!0;return n?e(a?"songs_in":"songs_out",{n}):e(a?"library_in":"library_out")}case"preset":return e(t.old===null?"preset_created":t.new===null?"preset_deleted":"preset_changed");case"setting":return Object.keys(i).map(n=>`${this._setting(e,n,s[n])} \u2192 ${this._setting(e,n,i[n])}`).join(", ");case"playlist":return e("playlist_added",{n:(i.uris??[]).length});case"link":return t.subject==="songs"?e("same_recordings_detail"):e("linked_with",{title:s.label??""});case"profile":return t.subject.startsWith("user:")?e("user_assigned"):t.old===null?e("profile_created"):t.new===null?e("profile_deleted"):`${s.name??""} \u2192 ${i.name??""}`;case"tag":return this._tagChange(e,t);case"purge":return e("not_undoable");case"undo":return"";default:return""}}_tagChange(e,t){let s=t.old??{},i=t.new??{};if(t.subject.startsWith("tag:")){if(t.old===null)return e("tag_entry_created");if(t.new===null)return e("tag_entry_deleted");let a=[];return s.name!==i.name&&a.push(`${s.name??""} \u2192 ${i.name??""}`),s.color!==i.color&&i.color&&a.push(e(`color_${i.color}`)),s.shared!==i.shared&&i.shared!==void 0&&a.push(i.shared?e("tag_shared"):`${e("tag_shared")}: ${e("off")}`),a.join(", ")}if(Array.isArray(s.tags)||Array.isArray(i.tags)){let a=(s.tags??[]).map(String),l=(i.tags??[]).map(String),h=l.filter(f=>!a.includes(f)).map(f=>`+${f}`),_=a.filter(f=>!l.includes(f)).map(f=>`\u2212${f}`);return[...h,..._].join(" ")||"\u2013"}let n=i.songs??s.songs??t.parts;return n?e("tag_entry_songs",{n}):""}_rating(e,t){if(!t)return e("unrated");let s=[];return t.rating!==null&&t.rating!==void 0&&s.push(`\u2605 ${(t.rating/20).toLocaleString(this.hass?.language)}`),t.favorite&&s.push("\u2665"),s.join(" ")||e("unrated")}_setting(e,t,s){return t==="rating_mode"?e(s==="stars"?"mode_stars":"mode_heart"):t==="favorite_threshold"?e(s===100?"threshold_100":"threshold_80"):t==="half_stars"?`${e("half_stars")}: ${e(s?"on":"off")}`:String(s)}_renderPending(e){let t=this._pending??this._shown;if(!t)return p;let s=t.preview;if(!s)return r`<div class="confirm"><span>${e("loading")}</span></div>`;let i=s.conflicts.length,n=s.impossible.length;return r`<div class="confirm" role="alertdialog">
      <strong>${t.title}</strong>
      <span>${s.steps?e("undo_will",{n:s.steps}):e("undo_nothing")}</span>
      ${i?r`<span class="sub">${e("undo_conflicts",{n:i})}</span>`:p}
      ${n?r`<span class="sub">${e("undo_impossible",{n})}</span>`:p}
      ${s.outside?r`<span class="sub">${e("undo_outside")}</span>`:p}
      <div class="chips">
        ${s.steps?r`<button class="pill primary" ?disabled=${this._busy} @click=${()=>this._undo(!1)}>
              ${u("undo")}<span>${e(i?"undo_without_changed":"undo_change")}</span>
            </button>`:p}
        ${i?r`<button class="pill danger" ?disabled=${this._busy} @click=${()=>this._undo(!0)}><span>${e("undo_anyway")}</span></button>`:p}
        <button class="pill quiet" @click=${()=>this._pending=null}>${e("cancel")}</button>
      </div>
    </div>`}async _ask(e){if(this._pending?.anchor===e.anchor){this._pending=null;return}this._pending={...e,preview:null},this._shown=this._pending,this.updateComplete.then(()=>this.renderRoot.querySelector(`[data-anchor="${e.anchor}"]`)?.scrollIntoView({block:"nearest",behavior:"smooth"}));try{let t=await this.hass.callWS(this._undoMessage(e,!1,!0));this._pending?.anchor===e.anchor&&(this._pending={...e,preview:t},this._shown=this._pending,await this.updateComplete,this.renderRoot.querySelector(`[data-anchor="${e.anchor}"]`)?.scrollIntoView({block:"nearest",behavior:"smooth"}))}catch(t){this._pending=null,this._fail(t)}}_undoMessage(e,t,s){return{type:"cloudless_mixtape/changes/undo",...e.ids?{ids:e.ids}:e.filter??{},...this._everybody&&e.ids?{all:!0}:{},force:t,preview:s}}async _undo(e){let t=this._pending;if(!t||!this.hass)return;let s=x(this.hass);this._busy=!0;try{let i=await this.hass.callWS(this._undoMessage(t,e,!1));this._pending=null,this._toast(i.failed.length?s("undone_failed",{n:i.steps,failed:i.failed.length}):s("undone_done",{n:i.steps})),this._load(!0)}catch(i){this._fail(i)}finally{this._busy=!1}}_fail(e){this._toast(x(this.hass)("failed",{detail:e?.message??String(e)}))}_toast(e){this.dispatchEvent(new CustomEvent("mx-toast",{detail:{text:e},bubbles:!0,composed:!0}))}};c([b({attribute:!1})],te.prototype,"hass",2),c([b({attribute:!1})],te.prototype,"snapshot",2),c([g()],te.prototype,"_range",2),c([g()],te.prototype,"_kind",2),c([g()],te.prototype,"_origin",2),c([g()],te.prototype,"_everybody",2),c([g()],te.prototype,"_entries",2),c([g()],te.prototype,"_more",2),c([g()],te.prototype,"_loading",2),c([g()],te.prototype,"_open",2),c([g()],te.prototype,"_pending",2),c([g()],te.prototype,"_busy",2);customElements.get("cloudless-mixtape-history")||customElements.define("cloudless-mixtape-history",te);customElements.get("cloudless-mixtape-insights")||customElements.define("cloudless-mixtape-insights",We);async function Vt(d,o){if(o.rotation||o.state!=="playing"&&o.state!=="paused")return 0;try{let e=await d.callWS({type:"cloudless_mixtape/queue",player_id:o.player_id});return e.total>10?e.total:0}catch{return 0}}var Hn=350,Pn=700,Cn={rating_strength:1,date:"added",peak_days:0,steepness:1,curvature:-1,unrated_stars:3,weight_favorite:3,weight_other:1,weight_new:2,added_since:null,added_last_months:null,released_from:null,released_to:null,min_rating:null,include_unrated:!0,genres:[],repeat_hours:0,repeat_tracks:0,artist_gap:0,only_unrated:!1,playlist:null,skip_learning:!1,tags:[],tags_match:"any",tags_without:[]},$i=[0,30,182,365,730,1826,3652],Mn=[null,1,3,6,12,24,60],ki=[0,2,6,12,24,48,168],J=class extends E{constructor(){super(...arguments);this.snapshot=null;this._draft=null;this._presetId=null;this._preview=null;this._genres=null;this._naming=!1;this._deleting=!1;this._busy=!1;this._playlists=null;this._curveAt=null;this._waiting=null;this._adopted="";this._previewFor="";this._heights=new Map;this._lastWaiting=null}static{this.styles=[O,W,ge,L`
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
    `]}disconnectedCallback(){super.disconnectedCallback(),window.clearTimeout(this._previewTimer),this._applyTimer!==void 0&&(window.clearTimeout(this._applyTimer),this._applyTimer=void 0,this._apply())}_measureParts(){this.renderRoot?.querySelectorAll("[data-glide]").forEach(e=>this._heights.set(e.dataset.glide,e.offsetHeight))}updated(e){ei(this.renderRoot,this),this.renderRoot.querySelectorAll("[data-glide]").forEach(t=>{let s=this._heights.get(t.dataset.glide);s!==void 0&&e.size&&si(t,s)})}willUpdate(){this._measureParts();let e=this.player?.rotation;if(e){let t=JSON.stringify([e.settings,e.preset_id]);t!==this._adopted&&this._applyTimer===void 0&&(this._adopted=t,this._draft={...e.settings},this._presetId=e.preset_id)}else if(!this._draft&&this.snapshot){let t=this.snapshot.presets[0];this._draft={...Cn,...t?.settings??{}},this._presetId=t?.id??null}this._draft&&this._schedulePreview()}render(){let e=x(this.hass),t=this._draft;if(!this.snapshot||!t)return r`<p class="sub">${e("not_ready")}</p>`;let s=!!this.player?.rotation,i=this.snapshot.presets.find(a=>a.id===this._presetId),n=this.snapshot.settings.rating_mode==="stars";return r`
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
              ${this._select($i.map(a=>[String(a),a?qn(e,a):e("peak_now")]),String(Si($i,t.peak_days)),a=>this._set({peak_days:Number(a)}))}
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
          ${this._select(Mn.map(a=>[String(a??""),a?Ti(e,a):e("all")]),String(t.added_last_months??""),a=>this._set({added_last_months:a?Number(a):null}))}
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
          ${this._select(ki.map(a=>[String(a),a?Rn(e,a):e("off")]),String(Si(ki,t.repeat_hours)),a=>this._set({repeat_hours:Number(a)}))}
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
        ${ae(this._naming?"naming":this._deleting?"deleting":"actions",r`<div class="mx-fade-in">${this._renderSave(e,i)}</div>`)}
      </div>
    `}_slider(e,t,s,i,n,a,l){let h=Number(this._draft[t]);return r`<div class="field">
      <div class="head"><label for=${t}>${e(t)}</label><span class="sub">${h.toLocaleString(this.hass?.language)}</span></div>
      <cloudless-mixtape-steady class="steady">
        <input
          id=${t}
          type="range"
          min=${s}
          max=${i}
          step=${n}
          .value=${String(h)}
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
    </select>`}async _loadPlaylists(){if(!(this._playlists||!this.hass)){this._playlists=this._draft?.playlist?[this._draft.playlist]:[];try{let e=await this.hass.callWS({type:"cloudless_mixtape/library/list",media_type:"playlist",limit:200});this._playlists=e.items.map(t=>({item_id:t.item_id,provider:t.provider,name:t.title}))}catch{}}}_renderCurve(e){let t=this._draft,s=300,i=76,n=4,a=3,l=20*365.25,h=P=>n+(Math.log(P)-Math.log(a))/(Math.log(l)-Math.log(a))*(s-2*n),_=64,f=[];for(let P=0;P<=_;P++){let A=Math.exp(Math.log(a)+P/_*(Math.log(l)-Math.log(a)));f.push([A,h(A),Qs(A*86400,t)])}let v=Math.max(...f.map(([,,P])=>P))||1,y=P=>i-n-P/v*(i-2*n),$=f.map(([,P,A],R)=>`${R?"L":"M"}${P.toFixed(1)},${y(A).toFixed(1)}`).join(""),C=`${$}L${(s-n).toFixed(1)},${i-n}L${n},${i-n}Z`,D=[[7,e("age_now")],[365.25,Pe(365.25,this.hass?.language??"en")],[5*365.25,Pe(5*365.25,this.hass?.language??"en")],[l,Pe(l,this.hass?.language??"en")]],M=this._curveAt===null?null:f[this._curveAt],k=P=>{let A=P.currentTarget.getBoundingClientRect(),R=Math.min(1,Math.max(0,(P.clientX-A.left)/A.width));this._curveAt=Math.round(R*_)};return r`<div class="curve">
      <div class="head"><span class="sub">${e("curve")}</span>
        <span class="sub">${M?e("curve_hover",{age:Pe(M[0],this.hass?.language??"en"),n:(M[2]/v).toLocaleString(this.hass?.language,{maximumFractionDigits:2})}):""}</span>
      </div>
      <svg
        viewBox="0 0 ${s} ${i}"
        preserveAspectRatio="none"
        role="img"
        aria-label=${e("curve")}
        @pointermove=${k}
        @pointerdown=${k}
        @pointerleave=${()=>this._curveAt=null}
      >
        <path class="area" d=${C}></path>
        <path class="line" d=${$} vector-effect="non-scaling-stroke"></path>
        ${M?r`<line class="cross" x1=${M[1]} x2=${M[1]} y1=${n} y2=${i-n} vector-effect="non-scaling-stroke"></line>`:p}
      </svg>
      <div class="ticks">
        ${D.map(([P,A])=>r`<span style="left:${h(P)/s*100}%">${A}</span>`)}
      </div>
    </div>`}_renderPreview(e){let t=this._preview;if(!t)return r`<p class="sub">…</p>`;if(!t.songs)return r`<p class="sub">${e("preview_empty")}</p>`;let s=i=>Math.round(i).toLocaleString(this.hass?.language);return r`<div class="preview">
      ${t.groups.map(i=>r`<div class="line">
            <span>${e(`group_${i.group}`)} <span class="sub">· ${e("group_count",{n:s(i.songs)})}</span></span>
            <b>${St(e,i.interval_days)??""}</b>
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
    </div>`}get _playerId(){return this.player?.player_id}_set(e){this._draft={...this._draft,...e},this.player?.rotation&&(window.clearTimeout(this._applyTimer),this._applyTimer=window.setTimeout(()=>{this._applyTimer=void 0,this._apply()},Pn))}async _apply(){!this._playerId||!this._draft||!this.hass||await this._call({type:"cloudless_mixtape/rotation/start",player_id:this._playerId,...this._start(this._draft)})}async _ratingRound(){if(!this._playerId||!this._draft)return;let e={...this._draft,only_unrated:!this._draft.only_unrated};this._draft=e,window.clearTimeout(this._applyTimer),this._applyTimer=void 0;let t={type:"cloudless_mixtape/rotation/start",player_id:this._playerId,...this._start(e)};this.player?.rotation?await this._call(t):e.only_unrated&&await this._startFresh(t)}_renderTags(e,t){let s=[...this.snapshot?.tags??[]].sort(st),i=t.tags??[],n=t.tags_without??[],a=i.length+n.length,l=s.some(h=>h.shared&&(i.includes(h.id)||n.includes(h.id)));return r`<div class="tags-filter">
      <span>${e("mix_tags")}${a?r` <span class="sub">(${a})</span>`:p}</span>
      <div class="tags-body">
        ${s.length?r`<div class="chips">
                ${s.map(h=>{let _=i.includes(h.id)?"all":n.includes(h.id)?"not":"",f=_==="all"?e("mix_tag_with",{name:h.name}):_==="not"?e("mix_tag_without",{name:h.name}):h.name;return r`<button
                    class="tag-chip ${_}"
                    style="--tag:${oe(h.color)}"
                    aria-label=${f}
                    title=${f}
                    @click=${()=>this._tag(h.id)}
                  >
                    <i class="dot"></i>${h.shared?u("people","shared-ic"):p}<span>${h.name}</span>
                  </button>`})}
              </div>
              <p class="sub">${e("mix_tags_hint")}</p>
              ${i.length>=2?r`<div class="row mx-fade-in">
                    <span>${e("mix_tags_match")}</span>
                    <div class="segmented">
                      ${["any","all"].map(h=>r`<button class=${(t.tags_match??"any")===h?"on":""} @click=${()=>this._set({tags_match:h})}>
                            ${e(h==="any"?"mix_tags_any":"mix_tags_all")}
                          </button>`)}
                    </div>
                  </div>`:p}
              ${l?r`<p class="sub">${e("mix_tags_shared")}</p>`:p}`:r`<p class="sub">${e("mix_tags_none")}</p>`}
      </div>
    </div>`}_tag(e){let t=this._draft.tags??[],s=this._draft.tags_without??[];t.includes(e)?this._set({tags:t.filter(i=>i!==e),tags_without:[...s,e]}):s.includes(e)?this._set({tags_without:s.filter(i=>i!==e)}):this._set({tags:[...t,e]})}_genre(e){let t=this._draft.genres;this._set({genres:t.includes(e)?t.filter(s=>s!==e):[...t,e]})}async _choose(e){window.clearTimeout(this._applyTimer),this._applyTimer=void 0,this._draft={...e.settings},this._presetId=e.id,this._deleting=this._naming=!1,this.player?.rotation&&this._playerId&&await this._call({type:"cloudless_mixtape/rotation/start",player_id:this._playerId,preset:e.id})}async _toggle(){if(this._playerId){if(this.player?.rotation){window.clearTimeout(this._applyTimer),this._applyTimer=void 0,await this._call({type:"cloudless_mixtape/rotation/stop",player_id:this._playerId});return}await this._startFresh({type:"cloudless_mixtape/rotation/start",player_id:this._playerId,...this._start(this._draft)})}}async _startFresh(e){if(!this.hass||!this.player)return;this._busy=!0;let t=await Vt(this.hass,this.player);this._busy=!1,t?this._waiting={count:t,message:e}:await this._call(e)}async _answerWaiting(e){let t=this._waiting;this._waiting=null,t&&await this._call({...t.message,upcoming:e})}_renderWaiting(e){this._waiting&&(this._lastWaiting=this._waiting);let t=this._waiting??this._lastWaiting;return t?r`<div class="confirm" role="alertdialog">
      <span>${e("waiting_question",{n:t.count})}</span>
      <div class="chips">
        <button class="pill primary" ?disabled=${this._busy} @click=${()=>this._answerWaiting("replace")}>${e("replace")}</button>
        <button class="pill" ?disabled=${this._busy} @click=${()=>this._answerWaiting("keep")}>${e("start_after")}</button>
        <button class="pill quiet" @click=${()=>this._waiting=null}>${e("cancel")}</button>
      </div>
    </div>`:p}_start(e){let t=this.snapshot?.presets.find(s=>s.id===this._presetId);return t?JSON.stringify(t.settings)===JSON.stringify(e)?{preset:t.id}:{preset:t.id,settings:e}:{settings:e}}async _startNaming(){this._naming=!0,await this.updateComplete,this.renderRoot.querySelector('input[name="name"]')?.focus()}async _saveNew(e){e.preventDefault();let t=String(new FormData(e.target).get("name")??"").trim();if(!t)return;let s=await this._call({type:"cloudless_mixtape/presets/save",name:t,settings:this._draft});s&&s!==!0&&(this._naming=!1,this._presetId=s.preset_id,this._toast(x(this.hass)("saved")))}async _update(e){await this._call({type:"cloudless_mixtape/presets/save",name:e.name,settings:this._draft,preset_id:e.id})&&this._toast(x(this.hass)("saved"))}async _delete(e){await this._call({type:"cloudless_mixtape/presets/delete",preset_id:e.id}),this._deleting=!1,this._presetId=null}async _loadGenres(e){if(!(!e.target.open||this._genres||!this.hass))try{this._genres=await this.hass.callWS({type:"cloudless_mixtape/genres"})}catch{this._genres=[]}}async _call(e){if(this.hass){this._busy=!0;try{return await this.hass.callWS(e)??!0}catch(t){this._toast(x(this.hass)("failed",{detail:t?.message??String(t)}));return}finally{this._busy=!1}}}_toast(e){this.dispatchEvent(new CustomEvent("mx-toast",{detail:{text:e},bubbles:!0,composed:!0}))}_schedulePreview(){let e=JSON.stringify(this._draft);e!==this._previewFor&&(this._previewFor=e,window.clearTimeout(this._previewTimer),this._previewTimer=window.setTimeout(async()=>{if(this.hass)try{let t=await this.hass.callWS({type:"cloudless_mixtape/rotation/preview",settings:JSON.parse(e)});e===this._previewFor&&(this._preview=t)}catch{}},Hn))}};c([b({attribute:!1})],J.prototype,"hass",2),c([b({attribute:!1})],J.prototype,"snapshot",2),c([b({attribute:!1})],J.prototype,"player",2),c([g()],J.prototype,"_draft",2),c([g()],J.prototype,"_presetId",2),c([g()],J.prototype,"_preview",2),c([g()],J.prototype,"_genres",2),c([g()],J.prototype,"_naming",2),c([g()],J.prototype,"_deleting",2),c([g()],J.prototype,"_busy",2),c([g()],J.prototype,"_playlists",2),c([g()],J.prototype,"_curveAt",2),c([g()],J.prototype,"_waiting",2);function Si(d,o){return d.reduce((e,t)=>Math.abs(t-o)<Math.abs(e-o)?t:e)}function Ti(d,o){return o%12===0?o===12?d("year"):d("years",{n:o/12}):o===1?d("month"):d("months",{n:o})}function qn(d,o){return Ti(d,Math.max(1,Math.round(o/30.44)))}function Rn(d,o){return o===168?d("week"):o>=48?d("days",{n:o/24}):d("hours",{n:o})}customElements.get("cloudless-mixtape-mix")||customElements.define("cloudless-mixtape-mix",J);var Vn=[0,2,3,5],we=class extends E{constructor(){super(...arguments);this.snapshot=null;this._list=null;this._busy=!1;this._removing=null;this._profileStamp=null}static{this.styles=[O,W,L`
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
    `]}updated(){let e=this.snapshot?.profile?String(this.snapshot.profile.id):"";this.hass&&e!==this._profileStamp&&(this._profileStamp=e,this._load())}async _load(){try{let e=await this.hass.callWS({type:"cloudless_mixtape/follow/list"});this._list={artists:e?.artists??[],auto_min:e?.auto_min??0,checked_at:e?.checked_at??null}}catch{this._list=this._list??{artists:[],auto_min:0,checked_at:null}}}render(){let e=x(this.hass),t=this._list;if(!t)return r`<p class="sub">${e("loading")}</p>`;let s=t.checked_at?new Date(t.checked_at*1e3).toLocaleString(this.hass?.language,{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}):null;return r`
      <div class="auto">
        <span>${e("follow_auto")}</span>
        <div class="segmented">
          ${Vn.map(i=>r`<button class=${t.auto_min===i?"on":""} ?disabled=${this._busy} @click=${()=>this._setAuto(i)}>
                ${i?e("follow_auto_from",{n:i}):e("follow_off")}
              </button>`)}
        </div>
      </div>
      <p class="sub">${e("follow_auto_hint")}</p>
      <div class="artists">
        ${B(t.artists,i=>i.id,(i,n)=>this._renderArtist(e,i,n))}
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
    </div>`}async _setAuto(e){if(!this.hass||!this._list||this._list.auto_min===e)return;let t=this._list.auto_min;this._list={...this._list,auto_min:e};try{await this.hass.callWS({type:"cloudless_mixtape/follow/settings",auto_min:e}),this._load()}catch(s){this._list={...this._list,auto_min:t},this._toast(x(this.hass)("failed",{detail:s?.message??String(s)}))}}async _remove(e){if(!this.hass)return;let t=x(this.hass);this._busy=!0;try{await this.hass.callWS({type:"cloudless_mixtape/follow/remove",follow_id:e.id}),this._removing=null,this._list&&(this._list={...this._list,artists:this._list.artists.filter(s=>s.id!==e.id)}),this._toast(t("unfollowed",{name:e.name}))}catch(s){this._toast(t("failed",{detail:s?.message??String(s)}))}finally{this._busy=!1}}async _check(){if(!this.hass)return;let e=x(this.hass);this._busy=!0;try{let t=await this.hass.callWS({type:"cloudless_mixtape/follow/check"});this._toast(t?.new?e("follow_found",{n:t.new}):e("follow_nothing_new")),await this._load()}catch(t){this._toast(e("failed",{detail:t?.message??String(t)}))}finally{this._busy=!1}}_toast(e){this.dispatchEvent(new CustomEvent("mx-toast",{detail:{text:e},bubbles:!0,composed:!0}))}};c([b({attribute:!1})],we.prototype,"hass",2),c([b({attribute:!1})],we.prototype,"snapshot",2),c([g()],we.prototype,"_list",2),c([g()],we.prototype,"_busy",2),c([g()],we.prototype,"_removing",2);customElements.get("cloudless-mixtape-follow")||customElements.define("cloudless-mixtape-follow",we);var zn=50,Ei=350,In=["removed","added","rating","plays","title"],Dn=["all","removed","never"],On=[30,182,365,0],j=class extends E{constructor(){super(...arguments);this.snapshot=null;this._sort="removed";this._filter="all";this._query="";this._rated=!1;this._items=null;this._total=0;this._more=!1;this._loading=!1;this._open=null;this._deleting=null;this._linking=null;this._linkQuery="";this._found=null;this._purge=null;this._busy=!1;this._key="";this._profileStamp=null}static{this.styles=[O,W,ge,L`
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
    `]}disconnectedCallback(){super.disconnectedCallback(),window.clearTimeout(this._searchTimer),window.clearTimeout(this._linkTimer)}updated(){let e=this.snapshot?.profile,t=e?String(e.id):"";this.hass&&t!==this._profileStamp&&(this._profileStamp=t,this._reload())}get _main(){return this.snapshot?.profile?.main!==!1}_reload(){this._key="",this._page(0)}async _page(e){if(!this.hass)return;let t={sort:this._sort,filter:this._filter,search:this._query.trim()||void 0,rated:this._rated||void 0},s=JSON.stringify(t);if(e===0)this._key=s,this._open=null;else if(s!==this._key)return;this._loading=!0;try{let i=await this.hass.callWS({type:"cloudless_mixtape/former",...t,limit:zn,offset:e});if(s!==this._key)return;this._items=e?[...this._items??[],...i.items]:i.items,this._total=i.total,this._more=i.more}catch(i){s===this._key&&(this._items=this._items??[]),this._fail(i)}finally{s===this._key&&(this._loading=!1)}}render(){let e=x(this.hass),t=this._items;return r`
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
          ${Dn.map(s=>r`<button class=${this._filter===s?"on":""} aria-pressed=${this._filter===s?"true":"false"} @click=${()=>this._set({_filter:s})}>
                ${e(`former_filter_${s}`)}
              </button>`)}
        </div>
        <div class="row">
          <span>${e("former_sort")}</span>
          <select aria-label=${e("former_sort")} @change=${s=>this._set({_sort:s.target.value})}>
            ${In.map(s=>r`<option value=${s} ?selected=${this._sort===s}>${e(`former_sort_${s}`)}</option>`)}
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
                ${B(t,s=>s.song_id,(s,i)=>this._renderSong(e,s,i))}
              </div>
              ${this._more?r`<button class="pill more" ?disabled=${this._loading} @click=${()=>this._page(t.length)}>
                    <span>${e(this._loading?"loading":"load_more")}</span>
                  </button>`:p}`:r`<p class="sub mx-fade-in">${e(this._query||this._rated||this._filter!=="all"?"former_none_found":"former_none")}</p>`:r`<div class="songs" aria-busy="true">
            ${Array.from({length:4},()=>r`<div class="skeleton"><i></i><span><b></b><b></b></span></div>`)}
          </div>`}
      ${this._renderPurge(e)}
    `}_renderSong(e,t,s){let i=this._open===t.song_id,a=this.snapshot?.settings.rating_mode==="stars"&&t.rating!==null?r`<span class="mark">${u("star")}${(t.rating/20).toLocaleString(this.hass?.language)}</span>`:t.favorite?r`<span class="mark">${u("heart")}</span>`:p;return r`<div class="song mx-row-in ${i?"open":""}" style="--i:${s}">
      <button class="line" aria-expanded=${i?"true":"false"} @click=${()=>this._toggle(t)}>
        ${t.image?r`<img class="art" src=${t.image} alt="" loading="lazy" draggable="false" />`:r`<span class="art">${u("music")}</span>`}
        <span class="text">
          <span class="name">${t.title}</span>
          <span class="by">${t.artists.join(", ")}</span>
          <span class="when">${this._when(e,t)}</span>
        </span>
        ${Ne(t.tags,this.snapshot?.tags)} ${a}
      </button>
      <cloudless-mixtape-fold .open=${i} .content=${()=>this._renderActions(e,t)}></cloudless-mixtape-fold>
    </div>`}_when(e,t){let s=n=>new Date(n*1e3).toLocaleDateString(this.hass?.language,{day:"numeric",month:"short",year:"numeric"}),i=[];return t.added_at&&i.push(e("former_added",{date:s(t.added_at)})),i.push(t.removed_at?e("former_removed",{date:s(t.removed_at)}):e("former_never")),i.push(e(t.plays===1?"former_play":"former_plays",{n:t.plays.toLocaleString(this.hass?.language)})),i.join(" \xB7 ")}_renderActions(e,t){let s=this._deleting===t.song_id,i=this._linking===t.song_id;return r`<div class="actions">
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
                <span class="sub">${n.duration?Q(n.duration):""}</span>
              </button>`)}
        </div>`}
      ></cloudless-mixtape-fold>
    </div>`}_renderPurge(e){let t=this._purge;return r`<h4>${e("former_purge")}</h4>
      <p class="sub">${e("former_purge_hint")}</p>
      <div class="chips">
        ${On.map(s=>r`<button class="pill ${t?.days===s?"on":""}" ?disabled=${this._busy} @click=${()=>this._askPurge(s)}>
              <span>${e(s?`former_purge_${s}`:"former_purge_all")}</span>
            </button>`)}
      </div>
      <cloudless-mixtape-fold
        .open=${!!t}
        .content=${()=>{let s=this._purge?.count;return this._purge?r`<div class="question" role="alertdialog">
            ${s?s.songs?r`<span>${s.songs===1?e("former_purge_question_one"):e("former_purge_question",{n:s.songs.toLocaleString(this.hass?.language)})}</span>
                    <span class="sub">${e("former_purge_loses",{rated:s.rated.toLocaleString(this.hass?.language),plays:s.plays.toLocaleString(this.hass?.language)})}</span>
                    <div class="chips">
                      <button class="pill danger" ?disabled=${this._busy} @click=${()=>this._runPurge()}>${u("trash")}<span>${e("former_delete")}</span></button>
                      <button class="pill quiet" @click=${()=>this._purge=null}>${e("cancel")}</button>
                    </div>`:r`<span>${e("former_purge_nothing")}</span>
                    <div class="chips"><button class="pill quiet" @click=${()=>this._purge=null}>${e("close")}</button></div>`:r`<span>${e("loading")}</span>`}
          </div>`:p}}
      ></cloudless-mixtape-fold>`}_set(e){Object.assign(this,e),this._reload()}_search(e){this._query=e,window.clearTimeout(this._searchTimer),this._searchTimer=window.setTimeout(()=>this._reload(),Ei)}_toggle(e){this._deleting=null,this._linking=null,this._open=this._open===e.song_id?null:e.song_id}_listen(e){if(!e.uri)return;let t={media_type:"track",uri:e.uri,item_id:String(e.song_id),provider:"mixtape",title:e.title,version:"",artists:e.artists,album:e.album,duration:e.duration,year:null,owner:"",image:e.image,favorite:e.favorite,in_library:!0,song_id:e.song_id,rating:e.rating,tags:e.tags};this.dispatchEvent(new CustomEvent("mx-sheet",{detail:{kind:"item",item:t},bubbles:!0,composed:!0}))}async _restore(e){if(!this.hass)return;let t=x(this.hass);this._busy=!0;try{let s=await this.hass.callWS({type:"cloudless_mixtape/former/restore",song_ids:[e.song_id]});if(s.failed?.includes(e.song_id)||!s.restored){this._toast(t("former_restore_failed",{title:e.title}));return}this._drop(e.song_id),this._toast(t("former_restored",{title:e.title}))}catch(s){this._fail(s)}finally{this._busy=!1}}async _delete(e){if(!this.hass)return;let t=x(this.hass);this._busy=!0;try{await this.hass.callWS({type:"cloudless_mixtape/former/delete",song_ids:[e.song_id]}),this._deleting=null,this._drop(e.song_id),this._toast(t("former_deleted",{title:e.title}))}catch(s){this._fail(s)}finally{this._busy=!1}}async _askPurge(e){if(!this.hass)return;if(this._purge?.days===e){this._purge=null;return}let t={days:e,count:null};this._purge=t;try{let s=await this.hass.callWS({type:"cloudless_mixtape/former/delete",removed_days:e,preview:!0});this._purge===t&&(this._purge={days:e,count:s})}catch(s){this._purge===t&&(this._purge=null),this._fail(s)}}async _runPurge(){let e=this._purge;if(!e||!this.hass)return;let t=x(this.hass);this._busy=!0;try{let s=await this.hass.callWS({type:"cloudless_mixtape/former/delete",removed_days:e.days});this._purge=null,this._toast(t("former_purged",{n:(s?.songs??0).toLocaleString(this.hass.language)})),this._reload()}catch(s){this._fail(s)}finally{this._busy=!1}}_drop(e){this._items=(this._items??[]).filter(t=>t.song_id!==e),this._total=Math.max(0,this._total-1),this._open===e&&(this._open=null)}_startLink(e){if(this._deleting=null,this._linking===e.song_id){this._linking=null;return}this._linking=e.song_id,this._findLink(`${e.artists[0]??""} ${e.title}`.trim())}_findLink(e){if(this._linkQuery=e,window.clearTimeout(this._linkTimer),e.trim().length<2){this._found=[];return}this._linkTimer=window.setTimeout(async()=>{try{let t=await this.hass.callWS({type:"cloudless_mixtape/library/list",media_type:"track",search:e,limit:12});e===this._linkQuery&&(this._found=t.items)}catch{e===this._linkQuery&&(this._found=[])}},Ei)}async _link(e,t){let s=x(this.hass);try{await this.hass.callWS({type:"cloudless_mixtape/link",song_id:e.song_id,uri:t.uri}),this._linking=null,this._drop(e.song_id),this._toast(s("linked",{title:e.title}))}catch(i){this._fail(i)}}_fail(e){this._toast(x(this.hass)("failed",{detail:e?.message??String(e)}))}_toast(e){this.dispatchEvent(new CustomEvent("mx-toast",{detail:{text:e},bubbles:!0,composed:!0}))}};c([b({attribute:!1})],j.prototype,"hass",2),c([b({attribute:!1})],j.prototype,"snapshot",2),c([g()],j.prototype,"_sort",2),c([g()],j.prototype,"_filter",2),c([g()],j.prototype,"_query",2),c([g()],j.prototype,"_rated",2),c([g()],j.prototype,"_items",2),c([g()],j.prototype,"_total",2),c([g()],j.prototype,"_more",2),c([g()],j.prototype,"_loading",2),c([g()],j.prototype,"_open",2),c([g()],j.prototype,"_deleting",2),c([g()],j.prototype,"_linking",2),c([g()],j.prototype,"_linkQuery",2),c([g()],j.prototype,"_found",2),c([g()],j.prototype,"_purge",2),c([g()],j.prototype,"_busy",2);customElements.get("cloudless-mixtape-former")||customElements.define("cloudless-mixtape-former",j);var Nn={merge:"open_merged",apart:"open_kept_apart",later:"open_put_off",ignore:"open_ignored"},qe=class extends E{constructor(){super(...arguments);this.count=0;this._items=null;this._busy=null;this._loadedAt=null}static{this.styles=[O,W,L`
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
      .later {
        font-size: 11.5px;
        font-weight: 600;
        color: var(--mx-sub);
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
    `]}updated(){this.hass&&this._loadedAt!==this.count&&(this._loadedAt=this.count,this._load())}render(){let e=x(this.hass),t=this._items;return t?t.length?r`${B(t,s=>s.id,(s,i)=>this._renderItem(e,s,i))}`:r`<p class="sub mx-fade-in">${e("open_items_none")}</p>`:r`<p class="sub">${e("loading")}</p>`}_renderItem(e,t,s){let i=Math.round(Math.abs(t.data?.gap??0)),n=this._busy===t.id,a=!!t.song&&!!t.other;return r`<div class="item mx-row-in" style="--i:${s}">
      <div class="item-head">
        <span>${e("open_same_recording")} ${t.state==="later"?r`<span class="later">${e("open_later_mark")}</span>`:p}</span>
        <span class="sub">${i?e("open_gap",{n:i}):e("open_gap_none")}</span>
      </div>
      ${this._renderSong(e,t.song)} ${this._renderSong(e,t.other)}
      <div class="chips">
        <button class="pill primary" ?disabled=${n||!a} @click=${()=>this._answer(t,"merge")}>${u("merge")}<span>${e("open_merge")}</span></button>
        <button class="pill" ?disabled=${n||!a} @click=${()=>this._answer(t,"apart")}>${u("linkOff")}<span>${e("open_apart")}</span></button>
        ${t.state==="later"?p:r`<button class="pill quiet" ?disabled=${n} @click=${()=>this._answer(t,"later")}>${e("open_later")}</button>`}
        <button class="pill quiet" ?disabled=${n} @click=${()=>this._answer(t,"ignore")}>${e("open_ignore")}</button>
      </div>
    </div>`}_renderSong(e,t){if(!t)return r`<div class="song"><span class="art">${u("music")}</span><span class="text"><span class="by">${e("open_song_gone")}</span></span></div>`;let s=t.version?`${t.title} (${t.version})`:t.title,i=[t.artists.join(", "),t.album,t.duration?Q(t.duration):""].filter(Boolean).join(" \xB7 ");return r`<div class="song">
      ${t.image?r`<img class="art" src=${t.image} alt="" loading="lazy" draggable="false" />`:r`<span class="art">${u("music")}</span>`}
      <span class="text">
        <span class="name">${s}</span>
        <span class="by">${i}</span>
      </span>
      ${t.uri?r`<button class="icon-btn" aria-label="${e("former_listen")}: ${s}" title=${e("former_listen")} @click=${()=>this._listen(t,s)}>
            ${u("play")}
          </button>`:p}
    </div>`}_listen(e,t){let s={media_type:"track",uri:e.uri??"",item_id:"",provider:"",title:t,version:"",artists:e.artists,album:e.album,duration:e.duration,year:null,owner:"",image:e.image,favorite:!1,in_library:!0,song_id:e.song_id};this.dispatchEvent(new CustomEvent("mx-sheet",{detail:{kind:"item",item:s},bubbles:!0,composed:!0}))}async _load(){if(this.hass)try{let e=await this.hass.callWS({type:"cloudless_mixtape/open_items"});this._items=Array.isArray(e)?e:[]}catch(e){this._items=this._items??[],this._fail(e)}}async _answer(e,t){if(!this.hass||this._busy!==null)return;let s=x(this.hass);this._busy=e.id;try{await this.hass.callWS({type:"cloudless_mixtape/open_items/resolve",item_id:e.id,action:t})}catch(i){return this._busy=null,this._fail(i)}this._busy=null,this._items=t==="later"?(this._items??[]).map(i=>i.id===e.id?{...i,state:"later"}:i):(this._items??[]).filter(i=>i.id!==e.id),this._toast(s(Nn[t]))}_fail(e){this._toast(x(this.hass)("failed",{detail:e?.message??String(e)}))}_toast(e){this.dispatchEvent(new CustomEvent("mx-toast",{detail:{text:e},bubbles:!0,composed:!0}))}};c([b({attribute:!1})],qe.prototype,"hass",2),c([b({type:Number})],qe.prototype,"count",2),c([g()],qe.prototype,"_items",2),c([g()],qe.prototype,"_busy",2);customElements.get("cloudless-mixtape-open-items")||customElements.define("cloudless-mixtape-open-items",qe);var Wn=["none","edits","all"];function ds(d){return{rating_mode:d.rating_mode,favorite_threshold:d.favorite_threshold,half_stars:d.half_stars}}var K=class extends E{constructor(){super(...arguments);this.snapshot=null;this._draft=null;this._changes=null;this._busy=!1;this._prefs=se();this._profiles=null;this._users=null;this._name=null;this._copySource=null;this._deleting=null;this._signingOut=!1;this._grouping=null;this._openShown=!1;this._profilesFor=null;this._signOut=async()=>{this._busy=!0;try{await this.hass?.mixtape_app?.sign_out()}finally{this._busy=!1,this._signingOut=!1}}}static{this.styles=[O,W,L`
      :host {
        display: block;
        color: var(--mx-text);
      }
      p {
        margin: 0;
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
      .open-entry {
        width: 100%;
        padding: 6px 0;
        text-align: left;
        border-radius: 10px;
      }
      .open-entry .song-text .by {
        white-space: normal;
      }
      .open-entry .count {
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
      .open-entry > .ic:last-child {
        width: 20px;
        height: 20px;
        transition: transform 0.2s;
      }
      .open-entry > .ic.turned {
        transform: rotate(180deg);
      }
    `]}render(){let e=x(this.hass),t=this.snapshot?.settings;if(!t)return r`<p class="sub">${e("not_ready")}</p>`;let s=!!this.hass?.user?.is_admin,i=this._draft??t,n=JSON.stringify(ds(i))!==JSON.stringify(ds(t)),a=this.snapshot?.profile;return r`
      ${this._renderApp(e)} ${this._renderPrefs(e)} ${this._renderProfile(e)}
      <div class="group">
        <h3>${e("rating_mode")}</h3>
        <div class="row">
          <span>${e("rating_mode")}</span>
          <div class="segmented">
            ${["heart","stars"].map(l=>r`<button class=${i.rating_mode===l?"on":""} @click=${()=>this._set({rating_mode:l})}>
                  ${e(`mode_${l}`)}
                </button>`)}
          </div>
        </div>
        ${i.rating_mode==="stars"?r`<div class="row">
                <span>${e("threshold")}</span>
                <div class="segmented">
                  ${[80,100].map(l=>r`<button
                        class=${i.favorite_threshold===l?"on":""}
                        @click=${()=>this._set({favorite_threshold:l})}
                      >
                        ${e(`threshold_${l}`)}
                      </button>`)}
                </div>
              </div>
              <div class="row">
                <span>${e("half_stars")}</span>
                <button
                  class="switch ${i.half_stars?"on":""}"
                  role="switch"
                  aria-checked=${i.half_stars?"true":"false"}
                  aria-label=${e("half_stars")}
                  @click=${()=>this._set({half_stars:!i.half_stars})}
                ></button>
              </div>`:p}
        ${a?r`<p class="sub">${e("rating_profile_hint",{name:a.name})}</p>`:p}
        <cloudless-mixtape-fold
          .open=${n}
          .content=${()=>r`<div class="group-inner">
            <p class="sub">${this._changes===null?"\u2026":this._changes?e("changes",{n:this._changes}):e("changes_none")}</p>
            <div class="chips">
              <button class="pill primary" ?disabled=${this._busy||this._changes===null} @click=${this._apply}>${e("apply")}</button>
              <button class="pill quiet" @click=${()=>this._draft=null}>${e("cancel")}</button>
            </div>
          </div>`}
        ></cloudless-mixtape-fold>
      </div>
      ${this._renderVersions(e)}
      <div class="group">
        <h3>${e("export")}</h3>
        <p class="sub">${e("export_hint")}</p>
        <div class="chips">
          <button class="pill" ?disabled=${this._busy} @click=${()=>this._export("json")}>${u("download")}<span>JSON</span></button>
          <button class="pill" ?disabled=${this._busy} @click=${()=>this._export("csv")}>${u("download")}<span>CSV</span></button>
        </div>
      </div>
      <div class="group">
        <h3>${e("tags")}</h3>
        <p class="sub">${e("tags_hint")}</p>
        <cloudless-mixtape-tag-manager .hass=${this.hass} .tags=${this.snapshot?.tags}></cloudless-mixtape-tag-manager>
      </div>
      <div class="group">
        <h3>${e("follow_title")}</h3>
        <p class="sub">${e("follow_hint")}</p>
        <cloudless-mixtape-follow .hass=${this.hass} .snapshot=${this.snapshot}></cloudless-mixtape-follow>
      </div>
      <div class="group">
        <h3>${e("former")}</h3>
        <p class="sub">${e("former_hint")}</p>
        <cloudless-mixtape-former .hass=${this.hass} .snapshot=${this.snapshot}></cloudless-mixtape-former>
      </div>
      ${s?this._renderToken(e):p} ${s?this._renderAdmin(e):p}
    `}_renderVersions(e){let t=this.snapshot?.settings.grouping??"all",s=this._grouping??t,i=this.snapshot?.open_items??0;return r`<div class="group">
      <h3>${e("versions_heading")}</h3>
      <div class="field">
        <div class="head"><span>${e("grouping")}</span></div>
        <div class="segmented grouping" role="radiogroup" aria-label=${e("grouping")}>
          ${Wn.map(n=>r`<button role="radio" aria-checked=${s===n?"true":"false"} class=${s===n?"on":""} ?disabled=${this._busy} @click=${()=>this._setGrouping(n)}>
                ${e(`grouping_${n}`)}
              </button>`)}
        </div>
      </div>
      <p class="sub">${e(`grouping_hint_${s}`)}</p>
      <button class="entry open-entry" aria-expanded=${this._openShown?"true":"false"} @click=${()=>this._openShown=!this._openShown}>
        ${u("merge")}
        <span class="song-text">
          <span>${e("open_items")}</span>
          <span class="by">${e("open_items_hint")}</span>
        </span>
        ${i?r`<span class="count" aria-label=${String(i)}>${i.toLocaleString(this.hass?.language)}</span>`:p}
        ${u("chevron",this._openShown?"turned":"")}
      </button>
      <cloudless-mixtape-fold
        .open=${this._openShown}
        .content=${()=>r`<cloudless-mixtape-open-items .hass=${this.hass} .count=${i}></cloudless-mixtape-open-items>`}
      ></cloudless-mixtape-fold>
    </div>`}async _setGrouping(e){if(!this.hass)return;let t=x(this.hass),s=this._grouping;this._grouping=e;try{await this.hass.callWS({type:"cloudless_mixtape/settings/grouping",level:e}),this._toast(t("applied"))}catch(i){this._grouping=s,this._toast(t("failed",{detail:i?.message??String(i)}))}}_renderApp(e){let t=this.hass?.mixtape_app;return t?r`<div class="group">
      <h3>${e("app_title")}</h3>
      <div class="row"><span>${e("app_signed_in")}</span><span>${t.user??"?"}</span></div>
      <div class="row"><span>${e("app_server")}</span><span>${t.ha_url.replace(/^https?:\/\//,"")}</span></div>
      <div class="row"><span>${e("app_device")}</span><span>${t.device_name}</span></div>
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
    </div>`:p}_renderToken(e){let t=this.snapshot?.token_expires;if(!t)return p;let s=Math.floor((t-Date.now()/1e3)/86400),i=new Date(t*1e3).toLocaleDateString(this.hass?.language,{day:"numeric",month:"long",year:"numeric"}),n=s<30;return r`<div class="group">
      <h3>${e("token_title")}</h3>
      <div class="row">
        <span>${e("token_valid_until")}</span>
        <span class="token ${n?"soon":""}">${i}</span>
      </div>
      ${n?r`<p class="sub">${e(s<0?"token_expired":"token_soon",{n:Math.max(s,0)})}</p>`:p}
    </div>`}_renderProfile(e){let t=this.snapshot?.profile;if(!t)return p;let s=this._name??t.name,i=(this._profiles??[]).filter(a=>a.id!==t.id),n=this._copySource??i.find(a=>a.main)?.id??i[0]?.id??null;return r`<div class="group">
      <h3>${e("profile")}</h3>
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
      ${!t.main&&i.length?r`<h3>${e("copy_library")}</h3>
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
            </div>`:p}
    </div>`}_renderAdmin(e){let t=this._profiles,s=this._users;if(!t||!s)return p;let i=(this.snapshot?.players??[]).filter(l=>l.available||l.entity_id),n=l=>t.find(h=>h.default_players?.includes(l))?.id??null,a=t.find(l=>l.main);return r`<div class="group">
      <h3>${e("profiles_admin")}</h3>
      <h3>${e("people")}</h3>
      <p class="sub">${e("people_hint")}</p>
      ${s.map(l=>r`<div class="row">
          <span>${l.name}</span>
          <select @change=${h=>this._assign(l,h.target.value)}>
            ${l.profile===null?r`<option value="" selected>${e("not_used_yet")}</option>`:p}
            ${t.map(h=>r`<option value=${h.id} ?selected=${h.id===l.profile}>${h.name}</option>`)}
            <option value="new">${e("own_new_profile")}</option>
          </select>
        </div>`)}
      <h3>${e("profiles_list")}</h3>
      ${t.map(l=>r`<div class="entry">
          ${u("account")}
          <span class="song-text">
            <span>${l.name}</span>
            <span class="by"
              >${[l.main?e("main_badge"):"",(l.users??[]).map(h=>h.name).join(", ")||(l.main?"":e("not_used_yet"))].filter(Boolean).join(" \xB7 ")}</span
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
      ${i.length?r`<h3>${e("player_defaults")}</h3>
            <p class="sub">${e("player_defaults_hint")}</p>
            ${i.map(l=>r`<div class="row">
                <span>${l.name}</span>
                <select @change=${h=>this._playerDefault(l.player_id,h.target.value)}>
                  ${t.map(h=>r`<option value=${h.id} ?selected=${(n(l.player_id)??a?.id)===h.id}>${h.name}</option>`)}
                </select>
              </div>`)}`:p}
    </div>`}_renderPrefs(e){let t=this._prefs;return r`<div class="group">
      <h3>${e("prefs")}</h3>
      <div class="row">
        <span>${e("pref_confirm_remove")}</span>
        <button
          class="switch ${t.confirm_library_remove?"on":""}"
          role="switch"
          aria-checked=${t.confirm_library_remove?"true":"false"}
          aria-label=${e("pref_confirm_remove")}
          @click=${()=>ye("confirm_library_remove",!t.confirm_library_remove)}
        ></button>
      </div>
      <div class="row">
        <span>${e("pref_swipe_right")}</span>
        <div class="segmented">
          ${["end","next"].map(s=>r`<button class=${t.library_swipe_right===s?"on":""} @click=${()=>ye("library_swipe_right",s)}>
                ${e(s==="end"?"add_end":"play_next")}
              </button>`)}
        </div>
      </div>
      <div class="row" ?hidden=${!!this.hass?.mixtape_app}>
        <span>${e("this_device_is")}</span>
        <select @change=${s=>ye("device_player",s.target.value||null)}>
          <option value="" ?selected=${!t.device_player}>${e("this_device_auto")}</option>
          ${(this.snapshot?.players??[]).filter(s=>s.entity_id).map(s=>r`<option value=${s.entity_id} ?selected=${t.device_player===s.entity_id}>${s.name}</option>`)}
        </select>
      </div>
      <div class="row">
        <span>${e("pref_room_headings")}</span>
        <button
          class="switch ${t.room_headings?"on":""}"
          role="switch"
          aria-checked=${t.room_headings?"true":"false"}
          aria-label=${e("pref_room_headings")}
          @click=${()=>ye("room_headings",!t.room_headings)}
        ></button>
      </div>
      <p class="sub">${e("prefs_hint")}</p>
    </div>`}connectedCallback(){super.connectedCallback(),this._stopPrefs=Ht(()=>this._prefs=se())}disconnectedCallback(){super.disconnectedCallback(),this._stopPrefs?.()}willUpdate(){this._grouping&&this._grouping===this.snapshot?.settings.grouping&&(this._grouping=null)}updated(){let e=this.snapshot?.profile,t=e?`${e.id}|${e.name}`:null;this.hass&&t!==null&&t!==this._profilesFor&&(this._profilesFor=t,this._loadProfiles())}async _loadProfiles(){if(this.hass)try{this._profiles=await this.hass.callWS({type:"cloudless_mixtape/profiles"}),this._users=this.hass.user?.is_admin?await this.hass.callWS({type:"cloudless_mixtape/profiles/users"}):null}catch{this._profiles=this._profiles??[]}}async _rename(e,t){let s=x(this.hass),i=t.trim();if(i)try{await this.hass.callWS({type:"cloudless_mixtape/profiles/rename",target:e,name:i}),this._name=null,this._toast(s("profile_saved")),this._loadProfiles()}catch(n){this._toast(s("failed",{detail:n?.message??String(n)}))}}async _copy(e,t){let s=x(this.hass);this._busy=!0;try{let i=await this.hass.callWS({type:"cloudless_mixtape/profiles/copy_library",source:e,favorites_only:t});this._toast(s("copied",{n:i.songs.toLocaleString(this.hass?.language)}))}catch(i){this._toast(s("failed",{detail:i?.message??String(i)}))}finally{this._busy=!1}}async _assign(e,t){if(!t)return;let s=x(this.hass);try{this._profiles=await this.hass.callWS({type:"cloudless_mixtape/profiles/assign",user_id:e.user_id,target:t==="new"?null:Number(t)}),this._users=await this.hass.callWS({type:"cloudless_mixtape/profiles/users"}),this._toast(s("profile_saved"))}catch(i){this._toast(s("failed",{detail:i?.message??String(i)})),this._loadProfiles()}}async _delete(){let e=this._deleting;if(!e||!this.hass)return;let t=x(this.hass);this._busy=!0;try{this._profiles=await this.hass.callWS({type:"cloudless_mixtape/profiles/delete",target:e.id}),this._users=await this.hass.callWS({type:"cloudless_mixtape/profiles/users"}),this._deleting=null,this._toast(t("deleted_profile",{name:e.name}))}catch(s){this._toast(t("failed",{detail:s?.message??String(s)}))}finally{this._busy=!1}}async _playerDefault(e,t){let s=x(this.hass),i=this._profiles??[],n=Number(t);try{await this.hass.callWS({type:"cloudless_mixtape/profiles/player_default",player_id:e,target:i.find(a=>a.id===n)?.main?null:n}),this._toast(s("profile_saved")),this._loadProfiles()}catch(a){this._toast(s("failed",{detail:a?.message??String(a)}))}}async _export(e){let t=x(this.hass);this._busy=!0;try{let s=await this.hass.callWS({type:"cloudless_mixtape/export",format:e});this._toast(t("exported",{n:s.songs.toLocaleString(this.hass?.language),path:s.path}))}catch(s){this._toast(t("failed",{detail:s?.message??String(s)}))}finally{this._busy=!1}}async _set(e){let t={...this._draft??this.snapshot.settings,...e};this._draft=t,this._changes=null;try{let s=await this.hass.callWS({type:"cloudless_mixtape/settings/preview",rating_mode:t.rating_mode,favorite_threshold:t.favorite_threshold});this._draft===t&&(this._changes=s.changes)}catch{this._draft===t&&(this._changes=0)}}async _apply(){let e=this._draft;if(!e||!this.hass)return;let t=x(this.hass);this._busy=!0;try{await this.hass.callWS({type:"cloudless_mixtape/settings/set",...ds(e)}),this._draft=null,this._toast(t("applied"))}catch(s){this._toast(t("failed",{detail:s?.message??String(s)}))}finally{this._busy=!1}}_toast(e){this.dispatchEvent(new CustomEvent("mx-toast",{detail:{text:e},bubbles:!0,composed:!0}))}};c([b({attribute:!1})],K.prototype,"hass",2),c([b({attribute:!1})],K.prototype,"snapshot",2),c([g()],K.prototype,"_draft",2),c([g()],K.prototype,"_changes",2),c([g()],K.prototype,"_busy",2),c([g()],K.prototype,"_prefs",2),c([g()],K.prototype,"_profiles",2),c([g()],K.prototype,"_users",2),c([g()],K.prototype,"_name",2),c([g()],K.prototype,"_copySource",2),c([g()],K.prototype,"_deleting",2),c([g()],K.prototype,"_signingOut",2),c([g()],K.prototype,"_grouping",2),c([g()],K.prototype,"_openShown",2);customElements.get("cloudless-mixtape-settings")||customElements.define("cloudless-mixtape-settings",K);var Fe=56,Ai=16;function Li(d,o,e,t){let s=d.rows(),i=s.indexOf(o);if(i<0)return;let n=d.scroller(),a=s.map(R=>R.getBoundingClientRect()),l=n?.scrollTop??0,h=a[i],_=a.length>1?Math.max(0,a[1].top-a[0].bottom|0):4,f=h.height+_,v=N(o)>0,y=t,$=i,C=0,D=!1;ss(!0),o.classList.add("dragging-row");for(let R of s)R!==o&&R.classList.add("shifting");o.animate?.([{transform:"scale(1)"},{transform:"scale(1.03)"}],{duration:160*(v?1:0),easing:"ease-out"});let M=()=>{let R=(n?.scrollTop??0)-l,V=y-t+R;o.style.transform=`translateY(${V}px) scale(1.03)`;let Z=h.top+h.height/2+V,ee=i;for(let z=i-1;z>=0;z-=1)Z<a[z].top+a[z].height/2&&(ee=z);for(let z=i+1;z<a.length;z+=1)Z>a[z].top+a[z].height/2&&(ee=z);ee!==$&&($=ee,navigator.vibrate?.(5),d.hover?.(o,i,$),s.forEach((z,de)=>{if(z===o)return;let $e=0;$>i&&de>i&&de<=$&&($e=-f),$<i&&de<i&&de>=$&&($e=f),z.style.transform=$e?`translateY(${$e}px)`:""}))},k=()=>{if(C=0,D||!n)return;let R=n.getBoundingClientRect(),V=0;if(y<R.top+Fe?V=-Ai*Math.min(1,(R.top+Fe-y)/Fe):y>R.bottom-Fe&&(V=Ai*Math.min(1,(y-(R.bottom-Fe))/Fe)),V){let Z=n.scrollTop;n.scrollTop+=V,n.scrollTop!==Z&&M(),C=requestAnimationFrame(k)}},P=R=>{R.pointerId===e&&(R.preventDefault(),y=R.clientY,M(),C||(C=requestAnimationFrame(k)))},A=R=>{if(R.pointerId!==e||D)return;D=!0,window.removeEventListener("pointermove",P,!0),window.removeEventListener("pointerup",A,!0),window.removeEventListener("pointercancel",A,!0),C&&cancelAnimationFrame(C);let V=ee=>{ee.stopPropagation(),ee.preventDefault()};window.addEventListener("click",V,{capture:!0,once:!0}),window.setTimeout(()=>window.removeEventListener("click",V,!0),400),ss(!1),d.end?.();let Z=()=>{for(let ee of s)ee.classList.remove("shifting","dragging-row"),ee.style.transform=""};if(R.type==="pointercancel"||$===i){o.classList.remove("dragging-row"),o.classList.add("shifting"),o.style.transform="",window.setTimeout(Z,260),d.cancel?.();return}d.drop(o,i,$),Z()};window.addEventListener("pointermove",P,{capture:!0,passive:!1}),window.addEventListener("pointerup",A,!0),window.addEventListener("pointercancel",A,!0),M()}var ps=class{constructor(o){this.connection=o;this.snapshot=null;this.error=null;this.listeners=new Set;this.unsubscribe=null;this.starting=!1}subscribe(o){return this.listeners.add(o),window.clearTimeout(this.linger),this.start(),()=>{this.listeners.delete(o),this.listeners.size||(this.linger=window.setTimeout(()=>this.stop(),5e3))}}async start(){if(!(this.unsubscribe||this.starting)){this.starting=!0,window.clearTimeout(this.retry);try{let o=await this.connection.subscribeMessage(e=>{this.snapshot=e,this.error=null,this.notify()},{type:"cloudless_mixtape/subscribe"});this.listeners.size?this.unsubscribe=o:o()}catch(o){this.error=String(o?.code??o?.message??o),this.snapshot=null,this.notify(),this.listeners.size&&(this.retry=window.setTimeout(()=>this.start(),1e4))}finally{this.starting=!1}}}stop(){this.listeners.size||(window.clearTimeout(this.retry),this.unsubscribe?.(),this.unsubscribe=null)}notify(){for(let o of[...this.listeners])o()}},Hi=new WeakMap;function Pi(d){let o=Hi.get(d.connection);return o||(o=new ps(d.connection),Hi.set(d.connection,o)),o}var Ci=L`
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
`;var Fn=5e3,Mi=5e3,Bn=15e3,Gn=550,jn=60,Un=200,Kn=["off","unavailable","unknown"],Zn=[15,30,45,60,90],Qn=524288,Yn=32768,Xn=262144,qi="cloudless_mixtape_lyrics",cs=["queue","library","devices","mix","stats","settings"],Jn={queue:"queue",library:"music",devices:"speakers",mix:"tune",stats:"chart",settings:"settings"},ea=520,ta=56,sa=64,Ri=(()=>{try{return new URL(import.meta.url).searchParams.get("v")}catch{return null}})(),Vi=!1,H=class extends E{constructor(){super(...arguments);this.config={};this.dialog=!1;this.tab="queue";this._snapshot=null;this._error=null;this._tier="compact";this._stacked=!1;this._queue=null;this._ghosts=new Map;this._ghostTimers=new Map;this._aliases=new Map;this._selected=null;this._toast=null;this._volumeOpen=!1;this._accent=null;this._playOverride=null;this._songOverride=null;this._songTags=null;this._qSelecting=!1;this._qPicked=new Set;this._volumeOverride=null;this._autoFolded=!1;this._handFolded=se().stage_folded;this._goneOpen=!1;this._savingGroup=null;this._groupName="";this._groupMenu=null;this._renameText="";this._editMembers=null;this._scrollBody=null;this._ignoreScrollUntil=0;this._scrollFrame=0;this._pull=null;this._unsubscribe=null;this._observedTop=null;this._observedBottom=null;this._recentAt=0;this._recentLoading=!1;this._queueKey="";this._accentFor="";this._latched=null;this._press=null;this._swipe=null;this._volumeSentAt=0;this._dialogElement=null;this._queueLoading=!1;this._flipBefore=null;this._artNow="";this._artPrev="";this._tabDir=1;this._scrollByTab={};this._toastId=0;this._swipeCache=null;this._toastOut=!1;this._sheetOut=!1;this._wideList=!1;this._naming=!1;this._observedList=null;this._appEntity=null;this._appKey="";this._remote=null;this._sheet=null;this._sheetData=null;this._lyricsOn=re(qi)==="1";this._recent=null;this._suggestHidden=!1;this.page=!1;this._pausedAt=null;this._pauseKey="";this._libraryUsed=!1;this._addedUris=new Set;this._announced=new Set;this._sheetFollow=null;this._onBodyScroll=()=>{this._scrollFrame||(this._scrollFrame=requestAnimationFrame(()=>{this._scrollFrame=0;let e=this._scrollBody;!e||this._folded||performance.now()<this._ignoreScrollUntil||e.scrollTop>ta&&this._setFold(!0,!1)}))};this._onPullStart=e=>{let t=e.touches[0];this._pull=t&&e.touches.length===1?{x:t.clientX,y:t.clientY,top:this._scrollBody?.scrollTop??0}:null};this._onPullMove=e=>{let t=this._pull,s=e.touches[0];if(!t||!s||!this._folded||this._handFolded||t.top>0||(this._scrollBody?.scrollTop??0)>0||this.renderRoot.querySelector(".dragging-row"))return;let i=s.clientY-t.y,n=Math.abs(s.clientX-t.x);i>sa&&i>n*1.5&&(this._pull=null,this._setFold(!1,!1))};this._onPullEnd=()=>{this._pull=null};this._onWheel=e=>{!this._folded||this._handFolded||e.deltaY>-30||(this._scrollBody?.scrollTop??0)<=0&&this._setFold(!1,!1)};this._chipTimer=0;this._chipPressed=0}static{this.styles=[O,W,ge,qt,Ci]}set hass(e){let t=this._hass;this._hass=e,this._dialogElement&&(this._dialogElement.hass=e),this.isConnected&&this._connectStore(),(!t||this._relevant(t,e))&&this.requestUpdate()}get hass(){return this._hass}_relevant(e,t){if(e.language!==t.language||e.connection!==t.connection)return!0;let s=this.config.view_assist_sensor||re("view_assist_sensor");if(s&&e.states[s]!==t.states[s])return!0;let i=this._entityId;return i&&e.states[i]!==t.states[i]?!0:this._tier==="large"&&this.tab==="devices"?(this._snapshot?.players??[]).some(n=>n.entity_id&&e.states[n.entity_id]!==t.states[n.entity_id]):!1}connectedCallback(){super.connectedCallback(),this._connectStore(),this._observer=new ResizeObserver(e=>this._measure(e[0].contentRect.width)),this._observer.observe(this)}disconnectedCallback(){super.disconnectedCallback(),this._unsubscribe?.(),this._unsubscribe=null,this._observer?.disconnect(),this._partsObserver?.disconnect(),this._listObserver?.disconnect(),this._observedList=null,this._unwatchScroll(),this._observedTop=this._observedBottom=null,window.clearTimeout(this._volumeTimer),window.clearTimeout(this._toastTimer),window.clearTimeout(this._pauseTimer),window.clearTimeout(this._sheetTimer),this._closeDialog()}_connectStore(){if(this._unsubscribe||!this._hass)return;let e=Pi(this._hass),t=()=>{this._snapshot=e.snapshot,this._error=e.error;let s=this._songTags;if(s){let i=e.snapshot?.players.find(n=>n.song?.uri===s.uri)?.song?.tags;(!i||i.length===s.tags.length&&i.every(n=>s.tags.includes(n)))&&(this._songTags=null)}};this._unsubscribe=e.subscribe(t),t()}_measure(e){let t=this.dialog?"large":this.config.size??"auto",s;t!=="auto"?s=t:e<150?s="mini":e<400?s="compact":e<700?s="medium":s="large",this._tier=s,this._stacked=s==="large"&&e<700}willUpdate(e){if(this.tab==="library"&&(this._libraryUsed=!0),(e.has("config")||e.has("dialog"))&&this._measure(this.getBoundingClientRect().width),e.has("tab")){this.tab!=="queue"&&this._endQueueSelect();let t=e.get("tab");if(t){this._tabDir=cs.indexOf(this.tab)>=cs.indexOf(t)?1:-1,this._ignoreScrollUntil=performance.now()+500;let s=this.renderRoot?.querySelector(".panel-body");s&&(this._scrollByTab[t]=s.scrollTop)}}(e.has("_queue")||e.has("_ghosts"))&&!this._flipBefore&&(this._flipBefore=Oe(this.renderRoot?.querySelector(".queue, .below")))}updated(e){if(e.has("tab")&&e.get("tab")){let s=this.renderRoot.querySelector(".panel-body");s&&(s.scrollTop=this._scrollByTab[this.tab]??0)}this._flipBefore&&(Et(this.renderRoot.querySelector(".queue, .below"),this._flipBefore,this),this._flipBefore=null);let t=this._entity;this._trackPause(t),this._loadQueue(),this._loadAccent(t),this._watchParts(),this._watchList(),this._watchScroll(),this._hintUpdate(),this._announceInterruption(),this._findAppPlayer()}_findAppPlayer(){let e=this._hass?.mixtape_app;if(!e?.sendspin_id||!this._snapshot)return;let t=[e.sendspin_id,...this._snapshot.players.map(s=>`${s.player_id}=${s.entity_id}`)].join("|");t!==this._appKey&&(this._appKey=t,this._hass.callWS({type:"cloudless_mixtape/app/player",sendspin_id:e.sendspin_id}).then(s=>this._appEntity=s?.entity_id??null,s=>console.warn("Mixtape: the phone's player is not known",s)))}get _deviceEntity(){return this._hass?.mixtape_app?this._appEntity:se().device_player}_nameOf(e,t=""){return e&&this._hass?.mixtape_app&&e===this._appEntity?x(this._hass)("this_phone"):(e?this._hass?.states[e]?.attributes.friendly_name:void 0)??t}_announceInterruption(){let e=this._player,t=e?.interrupted;if(!e||!t)return;let s=`${e.player_id}|${t.at}`;if(this._announced.has(s)||(this._announced.add(s),Date.now()/1e3-t.at>30))return;let i=x(this._hass);this._showToast({text:i("rotation_interrupted_toast"),undo:t.undo?()=>void this._resumeRotation(!0):void 0})}async _resumeRotation(e){let t=this._player;if(!t||!this._hass)return;let s=x(this._hass);try{await this._hass.callWS({type:"cloudless_mixtape/rotation/resume",player_id:t.player_id,...e?{restore:!0}:{}})}catch(i){if(i?.code==="too_late"||i?.code==="nothing_to_resume"){this._showToast({text:s(i.code==="too_late"?"rotation_too_late":"rotation_nothing_to_resume")});return}this._fail(i);return}this._bumpQueue(),this._showToast({text:s(e?"rotation_restored":"rotation_resumed")})}async _dismissInterruption(){let e=this._player;e&&await this._ws({type:"cloudless_mixtape/rotation/dismiss",player_id:e.player_id})}_renderInterrupted(e,t){let s=t?.interrupted;return s?r`<span class="chip paused-rotation mx-fade-in" role="group" aria-label=${e("rotation_interrupted")} title=${e("rotation_interrupted")}>
      ${u("shuffle")}${s.undo?p:r`<span>${e("rotation_paused_short")}</span>`}
      <button class="chip-act" @click=${()=>this._resumeRotation(!1)}>${e("rotation_resume")}</button>
      ${s.undo?r`<button class="chip-act" @click=${()=>this._resumeRotation(!0)}>${e("undo")}</button>`:p}
      <button class="chip-x" aria-label=${e("rotation_dismiss")} title=${e("rotation_dismiss")} @click=${this._dismissInterruption}>${u("close")}</button>
    </span>`:p}_watchList(){let e=this.renderRoot.querySelector(".panel-body");e!==this._observedList&&(this._listObserver??=new ResizeObserver(t=>{let s=t[0].contentRect.width>=ea;s!==this._wideList&&(this._wideList=s,this._selected=null)}),this._listObserver.disconnect(),this._observedList=e,e&&this._listObserver.observe(e))}get _foldable(){return this._stacked&&this.dialog}get _folded(){return this._foldable&&(this._handFolded||this._autoFolded)}_watchScroll(){let e=this._foldable?this.renderRoot.querySelector(".panel-body"):null;e!==this._scrollBody&&(this._unwatchScroll(),this._scrollBody=e,e&&(e.addEventListener("scroll",this._onBodyScroll,{passive:!0}),e.addEventListener("touchstart",this._onPullStart,{passive:!0}),e.addEventListener("touchmove",this._onPullMove,{passive:!0}),e.addEventListener("touchend",this._onPullEnd,{passive:!0}),e.addEventListener("touchcancel",this._onPullEnd,{passive:!0}),e.addEventListener("wheel",this._onWheel,{passive:!0})))}_unwatchScroll(){let e=this._scrollBody;e&&(e.removeEventListener("scroll",this._onBodyScroll),e.removeEventListener("touchstart",this._onPullStart),e.removeEventListener("touchmove",this._onPullMove),e.removeEventListener("touchend",this._onPullEnd),e.removeEventListener("touchcancel",this._onPullEnd),e.removeEventListener("wheel",this._onWheel),this._scrollBody=null,cancelAnimationFrame(this._scrollFrame))}_setFold(e,t){this._ignoreScrollUntil=performance.now()+450,(t||!e)&&(this._handFolded=t&&e,se().stage_folded!==this._handFolded&&ye("stage_folded",this._handFolded)),this._autoFolded=e&&!t}_renderFoldBar(e,t,s,i,n,a){let l=this._folded,h=this._foldToggle(e),_=y=>y.stopPropagation(),f=i?this._currentSong(s):void 0,v=i?r`${a?r`<img class="fold-art" src=${a} alt="" draggable="false" />`:r`<span class="fold-art">${u("music")}</span>`}
          <span class="fold-text">
            <span class="fold-title">${t.attributes.media_title}</span>
            <span class="fold-sub">${t.attributes.media_artist??""}</span>
          </span>
          ${f?r`<cloudless-mixtape-rating
                class="fold-rating"
                .mode=${this._snapshot.settings.rating_mode}
                .rating=${f.rating}
                .favorite=${f.favorite}
                .halfStars=${this._snapshot.settings.half_stars}
                .label=${e(this._snapshot.settings.rating_mode==="stars"?"rate":"favorite")}
                @click=${_}
                @rate=${y=>this._rate(y.detail,f.song_id?{song_id:f.song_id}:{player_id:s.player_id},f,!0)}
              ></cloudless-mixtape-rating>`:p}
          <button
            class="btn ghost fold-btn"
            aria-label=${e(n?"pause":"play")}
            @click=${y=>{_(y),this._playPause(n)}}
          >
            ${ae(n,u(n?"pause":"play"))}
          </button>
          <button
            class="btn ghost fold-btn"
            aria-label=${e("next")}
            @click=${y=>{_(y),this._media("media_next_track")}}
          >
            ${u("next")}
          </button>`:r`<span class="fold-art">${u("music")}</span>
          <span class="fold-text">
            <span class="fold-title">${this._nameOf(t?.entity_id)}</span>
          </span>
          ${s?r`<button
                class="pill primary fold-pill"
                @click=${y=>{_(y),this._toggleRotation()}}
              >
                ${u("shuffle")}<span>${e("rotation_start")}</span>
              </button>`:p}`;return r`<div
        class="fold-bar"
        role="button"
        tabindex=${l?"0":"-1"}
        aria-hidden=${l?"false":"true"}
        aria-label=${e("stage_unfold")}
        @click=${()=>this._setFold(!1,!0)}
        @keydown=${y=>(y.key==="Enter"||y.key===" ")&&y.target===y.currentTarget&&this._setFold(!1,!0)}
      >
        ${v}${l?h:p}
      </div>`}_foldToggle(e){let t=this._folded;return r`<button
      class="btn ghost fold-toggle"
      aria-label=${e(t?"stage_unfold":"stage_fold")}
      title=${e(t?"stage_unfold":"stage_fold")}
      aria-expanded=${t?"false":"true"}
      @click=${s=>{s.stopPropagation(),this._setFold(!t,!0)}}
    >
      ${u("chevron")}
    </button>`}_hintUpdate(){let e=this._snapshot?.frontend_version;if(Vi||!e||!Ri||e===Ri||this._toast)return;Vi=!0;let t=x(this._hass);this._showToast({text:t("card_updated"),actions:[{label:t("reload"),run:()=>window.location.reload(),primary:!0},{label:t("later"),run:()=>{}}]})}_watchParts(){let e=this.renderRoot.querySelector(".stage"),t=e?.querySelector(":scope > .top")??null,s=e?.querySelector(":scope > .bottom")??null;t===this._observedTop&&s===this._observedBottom||(this._partsObserver??=new ResizeObserver(()=>{let i=this.renderRoot.querySelector(".stage");i&&(this._observedTop&&i.style.setProperty("--top-h",`${this._observedTop.offsetHeight}px`),this._observedBottom&&i.style.setProperty("--bot-h",`${this._observedBottom.offsetHeight}px`))}),this._partsObserver.disconnect(),this._observedTop=t,this._observedBottom=s,t&&this._partsObserver.observe(t),s&&this._partsObserver.observe(s))}get _entityId(){return this._remote??this._ownEntityId}get _ownEntityId(){let e=this.config.entity;if(e&&e!=="auto")return e;let t=this.config.view_assist_sensor||re("view_assist_sensor"),s=t?this._hass?.states[t]?.attributes?.musicplayer_device:null;if(s)return s;if(this.config.fallback_entity)return this.config.fallback_entity;let i=this._deviceEntity;if(i&&(this._snapshot?.players??[]).some(_=>_.entity_id===i))return i;let n=(this._snapshot?.players??[]).filter(_=>_.entity_id&&_.available),a=n.find(_=>_.entity_id===this._latched),l=n.find(_=>_.state==="playing"),h=a&&(a.state==="playing"||!l)?a:l??n[0];return this._latched=h?.entity_id??null,this._latched}get _entity(){let e=this._entityId;return e?this._hass?.states[e]:void 0}get _player(){let e=this._entityId;return e?this._snapshot?.players.find(t=>t.entity_id===e):void 0}_url(e){return e?/^(https?:|data:|blob:)/.test(e)?e:this._hass?.hassUrl?this._hass.hassUrl(e):e:""}async _loadQueue(){let e=this._player;if(!e||!this._hass||this._tier==="icon"||this._tier==="mini"||this._tier==="compact"&&this.config.show_next===!1)return;let t=[e.player_id,e.queue_revision,e.current_item_id,e.rotation?.auto_items.length].join("|");if(t!==this._queueKey){this._queueKey=t,this._queueLoading=!0;try{let s=await this._hass.callWS({type:"cloudless_mixtape/queue",player_id:e.player_id});t===this._queueKey&&(this._settleGhosts(this._queue,s),this._queue=s)}catch{t===this._queueKey&&(this._queue=null)}finally{t===this._queueKey&&(this._queueLoading=!1,this.requestUpdate())}}}async _loadAccent(e){if(this.config.accent_from_cover===!1)return;let t=this._url(e?.attributes.entity_picture_local??e?.attributes.entity_picture);if(t===this._accentFor)return;this._accentFor=t;let s=t?await Ys(t):null;t===this._accentFor&&(this._accent=s)}render(){let e=x(this._hass),t=this._tier;if(t==="icon")return r`<button class="icon-only" aria-label=${e("open_player")} @click=${()=>this._open("queue")}>${u("music")}</button>`;let s=this._entity,i=this._player,n=!!s&&!Kn.includes(s.state)&&!!s.attributes.media_title,a=this._playOverride??s?.state==="playing",l=n?this._url(s.attributes.entity_picture_local??s.attributes.entity_picture):"",h=["root",`t-${t}`,this._stacked?"stacked":"",a?"playing":"paused",n?"has-track":"idle",l?"has-art":"",this.config.effects==="lite"?"lite":"",this._lyricsOn&&n&&t!=="mini"?"lyrics-on":"",this._suggesting(s,n,a)?"overlay-on":"",this._foldable?"foldable":"",this._folded?"folded":""].join(" ");return r`<div
      class=${h}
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
      <div class="stage-box">
        <div class="stage">${this._renderStage(e,s,i,n,a,l)}</div>
        ${this._foldable?this._renderFoldBar(e,s,i,n,a,l):p}
      </div>
      ${t==="medium"?this._renderBelow(e,i):p} ${t==="large"?this._renderPanel(e,i):p}
      ${this._sheet?this._renderSheet(e,i):p}
      ${this._toast?ae(this._toastId,r`<div class="toast ${this._toastOut?"out":""} ${this._toast.actions?"question":""}" role=${this._toast.actions?"alertdialog":"status"}>
            <span>${this._toast.text}</span>
            ${this._toast.undo?r`<button @click=${this._undo}>${e("undo")}</button>`:p}
            ${this._toast.actions?.map(_=>r`<button class=${_.primary?"primary":""} @click=${()=>this._answer(_.run)}>${_.label}</button>`)}
          </div>`):p}
    </div>`}_renderStage(e,t,s,i,n,a){let l=this._tier,h=!this.dialog&&!this.page&&l!=="large",f=r`<div class="top-actions">
      ${i&&l!=="mini"?r`<button
              class="btn ghost ${this._lyricsOn?"on":""}"
              aria-label=${e("lyrics")}
              aria-pressed=${this._lyricsOn?"true":"false"}
              title=${e("lyrics")}
              @click=${this._toggleLyrics}
            >
              ${u("quote")}
            </button>
            <button class="btn ghost" aria-label=${e("more_actions")} title=${e("more_actions")} @click=${()=>this._openSheet({kind:"menu"})}>
              ${u("more")}
            </button>`:p}
      ${h?r`<button class="btn ghost" aria-label=${e("open_player")} @click=${()=>this._open("queue")}>${u("expand")}</button>`:p}
      ${this._foldable&&!this._folded?this._foldToggle(e):p}
      ${this.dialog&&!this.page?r`<button class="btn ghost" aria-label=${e("close")} @click=${this._requestClose}>${u("close")}</button>`:p}
    </div>`;if(!t||!i){let z=this._entityId?t?this._snapshot&&!this._snapshot.connected?e("not_connected"):e("nothing_playing"):e("player_missing"):this._error?e("not_ready"):e("no_player");return r`
        <div class="top"><div class="meta"><div class="artist">${this._nameOf(t?.entity_id)}</div></div>${f}</div>
        <div class="idle-box">
          ${u("music","idle-icon")}
          ${l!=="mini"?r`<div class="idle-text">${z}</div>`:p}
          ${s&&l!=="mini"&&s.interrupted?r`<button class="pill primary" @click=${()=>this._resumeRotation(!1)}>${u("shuffle")}<span>${e("rotation_resume_long")}</span></button>`:s&&l!=="mini"?r`<button class="pill primary" @click=${this._toggleRotation}>${u("shuffle")}<span>${e("rotation_start")}</span></button>`:p}
          ${s&&l!=="mini"&&this._snapshot?.presets.length?r`<div class="chips center">
                ${this._snapshot.presets.slice(0,4).map(de=>r`<button class="pill" @click=${()=>this._startPreset(de.id)}><span>${de.name}</span></button>`)}
              </div>`:p}
          ${s&&l!=="mini"?this._renderTiles(4):p}
        </div>
      `}let v=t.attributes;a!==this._artNow&&(this._artPrev=this._artNow,this._artNow=a);let y=a?r`${this._artPrev?r`<img class="art art-prev" src=${this._artPrev} alt="" draggable="false" />`:p}${ae(a,r`<img class="art art-new" src=${a} alt="" draggable="false" @load=${this._artLoaded} @error=${this._artLoaded} />`)}`:r`<div class="art-fallback mx-fade-in">${u("music")}</div>`,$=r`<button class="btn play" aria-label=${e(n?"pause":"play")} @click=${()=>this._playPause(n)}>
      ${ae(n,u(n?"pause":"play"))}
    </button>`;if(l==="mini")return r`${y}
        <div class="scrim"></div>
        <div class="mini-box">${$}</div>
        <div class="top">${r`<div class="meta"></div>`}${f}</div>`;let C=Number(v.media_duration)||0,D=Number(v.media_position)||0,M=Date.parse(v.media_position_updated_at??""),k=this._currentSong(s),P=s?.rotation,A=this._queue?.items[0],R=l==="compact"&&this.config.show_next!==!1&&A&&this._queue?.player_id===s?.player_id,V=this._volumeOverride??(Number(v.volume_level)||0),Z=this.config.show_volume!==!1&&v.volume_level!==void 0,ee=Z&&(this._volumeOpen||l==="large"&&!this._stacked);return r`
      ${y}
      <div class="scrim"></div>
      <div class="top">
        <div class="meta">
          ${ae(`${v.media_title}|${v.media_artist??""}`,r`<div class="title mx-meta-in">${v.media_title}</div>
              <div class="artist mx-meta-in">${v.media_artist??""}</div>`)}
          <div class="chips-row">
            ${P?r`<button class="chip" @click=${()=>this._open("mix")}>
                  ${u(P.settings.only_unrated?"star":"shuffle")}<span>${P.settings.only_unrated?e("rating_round"):P.preset??e("rotation")}</span>
                </button>`:p}
            ${s?.profile&&this._snapshot?.profile&&s.profile.id!==this._snapshot.profile.id&&v.media_title?r`<span class="chip" title=${e("plays_for",{name:s.profile.name})}>
                  ${u("account")}<span>${e("plays_for",{name:s.profile.name})}</span>
                </span>`:p}
            ${s?.sleep_until?r`<button class="chip" @click=${()=>this._openSheet({kind:"sleep"})}>
                  ${u("sleep")}<span><cloudless-mixtape-countdown .until=${s.sleep_until}></cloudless-mixtape-countdown></span>
                </button>`:p}
            ${P?p:this._renderInterrupted(e,s)}
            ${k?this._renderSongTags(e,k):p}
          </div>
        </div>
        ${f}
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
            .song=${k?.uri??v.media_title??""}
            .position=${D}
            .reportedAt=${M}
            .duration=${C}
            .playing=${t.state==="playing"}
            .online=${this.config.lyrics_online!==!1}
            .offset=${s.lyrics_offset??0}
          ></cloudless-mixtape-lyrics>`:p}
      ${this._suggesting(t,!0,n)?this._renderSuggestions(e):p}
      <div class="bottom">
        <div class="rate-row">
          ${k?r`<cloudless-mixtape-rating
                class="rating"
                .mode=${this._snapshot.settings.rating_mode}
                .rating=${k.rating}
                .favorite=${k.favorite}
                .halfStars=${this._snapshot.settings.half_stars}
                .label=${e(this._snapshot.settings.rating_mode==="stars"?"rate":"favorite")}
                @rate=${z=>this._rate(z.detail,k.song_id?{song_id:k.song_id}:{player_id:s.player_id},k,!0)}
              ></cloudless-mixtape-rating>`:r`<span></span>`}
          ${k&&k.in_library===!1&&k.uri&&!this._addedUris.has(k.uri)?r`<button
                class="lib-add mx-fade-in ${l==="compact"?"small":""}"
                aria-label=${e("add_library")}
                title=${e("add_library")}
                @click=${()=>this._addPlaying(k.uri,v.media_title??k.title)}
              >
                ${u("libAdd")}${l==="compact"?p:r`<span>${e("add_library_short")}</span>`}
              </button>`:p}
          ${R?r`<button class="next-up" @click=${()=>this._open("queue")}>
                ${u("queue")}<span class="next-text">${A.title}</span>${this._queue.total>1?r`<span class="count">${this._queue.total}</span>`:p}
              </button>`:p}
        </div>
        <cloudless-mixtape-fold
          .open=${!!ee}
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
                .value=${String(Math.round(V*100))}
                @input=${this._volumeInput}
                @change=${this._volumeChange}
              />
            </cloudless-mixtape-steady>
          </div>`}
        ></cloudless-mixtape-fold>
        <cloudless-mixtape-progress
          .position=${D}
          .reportedAt=${M}
          .duration=${C}
          .playing=${t.state==="playing"}
          .label=${v.media_title??""}
          @mx-seek=${z=>this._media("media_seek",{seek_position:z.detail.position})}
        ></cloudless-mixtape-progress>
        <div class="controls">
          ${s?r`<button
                class="btn side ${P?"on":""}"
                aria-label=${e(P?"rotation_stop":"rotation_start")}
                aria-pressed=${P?"true":"false"}
                @pointerdown=${this._pressStart}
                @pointerup=${this._pressEnd}
                @pointerleave=${this._pressCancel}
                @pointercancel=${this._pressCancel}
                @contextmenu=${z=>z.preventDefault()}
                @keydown=${z=>(z.key==="Enter"||z.key===" ")&&this._toggleRotation()}
              >
                ${u("shuffle")}
              </button>`:r`<span class="btn side"></span>`}
          <button class="btn skip" aria-label=${e("previous")} @click=${()=>this._media("media_previous_track")}>${u("prev")}</button>
          ${$}
          <button class="btn skip" aria-label=${e("next")} @click=${()=>this._media("media_next_track")}>${u("next")}</button>
          ${Z&&!(l==="large"&&!this._stacked)?r`<button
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
      ${B(s.slice(0,3),i=>i.item_id,(i,n)=>this._renderRow(e,i,!1,n))}
      ${this._queue.total>3?r`<button class="more" @click=${()=>this._open("queue")}>${e("queue_more",{n:this._queue.total-3})}</button>`:p}
    </div>`}_renderPanel(e,t){return r`<div class="panel">
      <div class="tabs" role="tablist">
        ${cs.map(i=>r`<button
              role="tab"
              data-tab=${i}
              aria-selected=${this.tab===i?"true":"false"}
              class=${this.tab===i?"on":""}
              @click=${()=>this.tab=i}
            >
              ${i==="settings"&&(this._snapshot?.open_items??0)>0?r`<i class="tab-dot" aria-hidden="true"></i>`:p}
              ${u(Jn[i],"tab-ic")}<span class="tab-label">${e(i)}</span><span class="tab-short">${e(i==="queue"||i==="settings"?`tab_short_${i}`:i)}</span>
            </button>`)}
      </div>
      <div class="panel-body" style="--mx-dir:${this._tabDir}">
        ${ae(this.tab,r`<div class="pane ${this.tab==="library"?"":"mx-pane-in"}">
            ${this.tab==="mix"?r`<cloudless-mixtape-mix .hass=${this._hass} .snapshot=${this._snapshot} .player=${t}></cloudless-mixtape-mix>`:this.tab==="settings"?r`<cloudless-mixtape-settings .hass=${this._hass} .snapshot=${this._snapshot}></cloudless-mixtape-settings>`:this.tab==="stats"?r`<cloudless-mixtape-insights .hass=${this._hass} .snapshot=${this._snapshot}></cloudless-mixtape-insights>`:this.tab==="library"?p:this.tab==="devices"?this._renderDevices(e,t):this._renderQueue(e,t)}
          </div>`)}
        ${this._libraryUsed?r`<cloudless-mixtape-library
              ?hidden=${this.tab!=="library"}
              .hass=${this._hass}
              .snapshot=${this._snapshot}
              .player=${t}
              .playing=${this._entity?.state==="playing"}
            ></cloudless-mixtape-library>`:p}
      </div>
    </div>`}_renderQueue(e,t){let s=this._queue?.player_id===t?.player_id?this._queue:null;if(!t)return r`<p class="sub">${e(this._error?"not_ready":"no_player")}</p>`;if(!s&&this._queueLoading)return this._renderSkeleton();let i=s?this._withGhosts(s.items):[];if(!s||!i.length)return r`<p class="sub mx-fade-in">${e("queue_empty")}</p>`;let n=s.total>s.items.length?r`<p class="sub">${e("queue_more",{n:s.total-s.items.length})}</p>`:p,a=v=>B(v,y=>this._rowKey(y),(y,$)=>this._renderRow(e,y.item,!0,$,y.ghost)),l=r`<div class="q-tools">
      <button class="pill ${this._qSelecting?"on":"quiet"}" aria-pressed=${this._qSelecting?"true":"false"} @click=${this._toggleQueueSelect}>
        ${u("select")}<span>${e("select")}</span>
      </button>
    </div>`,h=r`<cloudless-mixtape-fold class="select-fold" .open=${this._qSelecting} .content=${()=>this._renderQueueSelectBar(e)}></cloudless-mixtape-fold>`;if(!t.rotation)return r`${l}<div class="queue">${a(i)}${n}</div>${h}`;let _=i.filter(v=>!v.item.auto),f=i.filter(v=>v.item.auto);return r`${l}<div class="queue">
        ${_.length?r`<h3 class="yours">${e("queue_yours")}</h3>${a(_)}`:p}
        ${f.length?r`<h3>${e("queue_auto")}</h3>${a(f)}`:p} ${n}
      </div>
      ${h}`}_toggleQueueSelect(){this._qSelecting?this._endQueueSelect():(this._qSelecting=!0,this._selected=null)}_endQueueSelect(){!this._qSelecting&&!this._qPicked.size||(this._qSelecting=!1,this._qPicked=new Set)}_pickQueued(e){let t=new Set(this._qPicked);t.has(e.item_id)?t.delete(e.item_id):t.add(e.item_id),this._qPicked=t}_renderQueueSelectBar(e){let t=(this._queue?.items??[]).filter(l=>!this._ghosts.has(l.item_id)),s=t.filter(l=>this._qPicked.has(l.item_id)),i=[...new Set(s.map(l=>l.uri).filter(Boolean))],n=t.length>0&&s.length===t.length,a=!s.length;return r`<div class="select-bar" role="toolbar" aria-label=${e("select")}>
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
    </div>`}_withGhosts(e){if(!this._ghosts.size)return e.map(n=>({item:n}));let t=e.map(n=>({item:n,ghost:this._ghosts.get(n.item_id)})),s=new Set(t.filter(n=>n.ghost).map(n=>n.item.item_id)),i=[...this._ghosts.entries()].filter(([n])=>!s.has(n)).sort((n,a)=>n[1].index-a[1].index);for(let[,n]of i){let a=n.prev===null?-1:t.findIndex(h=>h.item.item_id===n.prev),l=a>=0||n.prev===null?a+1:Math.min(n.index,t.length);t.splice(l,0,{item:n.item,ghost:n})}return t}_rowKey(e){return this._aliases.get(e.item.item_id)??e.item.item_id}_renderDevices(e,t){let s=this._hass,i=this._deviceEntity,n=this.config.effects==="lite",a={playing:0,paused:1},l=(this._snapshot?.players??[]).filter(m=>m.entity_id&&s.states[m.entity_id]);if(!l.length)return r`<p class="sub">${e("no_devices")}</p>`;let h=new Map(l.map(m=>[m.entity_id,m])),_=m=>s.states[m.entity_id],f=m=>this._nameOf(m.entity_id,m.name),v=m=>{let w=_(m)?.state;return w?w!=="unavailable"&&w!=="unknown":m.available},y=m=>v(m)&&(m.state==="playing"||m.state==="paused"),$=t?.entity_id?s.states[t.entity_id]:void 0,C=!!$&&(($.attributes.supported_features??0)&Qn)>0,D=[],M=new Set,k=this._snapshot?.active_groups??[],P=new Map;for(let m of k){let T=[m.leader,...m.members.filter(S=>S!==m.leader)].map(S=>h.get(S)).filter(S=>!!S&&!M.has(S.entity_id));!T.length||T[0].entity_id!==m.leader||(T.forEach(S=>M.add(S.entity_id)),D.push(T),m.waiting.forEach(S=>P.set(S,m.leader)))}for(let m of l){let w=_(m).attributes.group_members;if(!Array.isArray(w)||w.length<2||M.has(w[0]))continue;let T=[...new Set(w)].map(S=>h.get(S)).filter(S=>!!S);T.length<2||T.some(S=>M.has(S.entity_id))||(T.forEach(S=>M.add(S.entity_id)),D.push(T))}let A=t?D.find(m=>m.includes(t)):void 0,R=D.filter(m=>m!==A),V=(m,w,T)=>r`<button class="btn small" aria-label=${w} title=${w} @click=${T}>${u(m)}</button>`,Z=(m,w)=>s.callService("media_player",m,w).catch(T=>this._fail(T)),ee=r`<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>`,z=m=>m.song?`${m.song.title} \xB7 ${m.song.artists.join(", ")}`:"",de=m=>{let w=_(m).attributes.entity_picture;return!n&&w?r`<img class="dev-cover" src=${w} alt="" loading="lazy" />`:p},$e=(m,w,T)=>r`<cloudless-mixtape-steady
      class="slider"
      style="--p:${m}"
    >
      <input
        type="range"
        min="0"
        max="100"
        aria-label=${w}
        .value=${String(m)}
        @input=${S=>this._showBubble(S.target)}
        @blur=${S=>this._hideBubble(S.target)}
        @change=${S=>{let F=S.target;this._hideBubble(F),T(Number(F.value)/100)}}
      />
      <output class="bubble" aria-hidden="true">${m} %</output>
    </cloudless-mixtape-steady>`,zt=m=>{let w=_(m),T=Number(w.attributes.volume_level);if(!v(m)||!Number.isFinite(T))return p;let S=!!w.attributes.is_volume_muted;return r`<div class="volume">
        <button
          class="mute"
          aria-label=${e(S?"unmute":"mute")}
          title=${e(S?"unmute":"mute")}
          aria-pressed=${S?"true":"false"}
          @click=${()=>Z("volume_mute",{entity_id:m.entity_id,is_volume_muted:!S})}
        >
          ${u(S?"volumeOff":"volume")}
        </button>
        ${$e(Math.round(T*100),`${e("volume")} ${m.name}`,F=>Z("volume_set",{entity_id:m.entity_id,volume_level:F}))}
      </div>`},us=m=>{let w=m.filter(v).map(F=>({id:F.entity_id,level:Number(_(F).attributes.volume_level)})).filter(F=>Number.isFinite(F.level));if(w.length<2)return p;let T=w.reduce((F,I)=>F+I.level,0)/w.length,S=this._keptGroup(m);return r`<div class="volume group-volume">
        ${S?r`<span class="group-label" title=${e("group_volume")}>${u("devGroup")}${S.name}</span>`:u("speakers")}
        ${$e(Math.round(T*100),e("group_volume"),F=>{for(let I of w){let G=T>.005?Math.min(1,Math.max(0,I.level*F/T)):F;Z("volume_set",{entity_id:I.id,volume_level:Math.round(G*100)/100})}})}
      </div>`},Ge=(m,w,T,S)=>{let F=m===t,I=m.entity_id===i,G=v(m),ke=y(m),pe=G&&Number.isFinite(Number(_(m).attributes.volume_level)),ys=r`<span class="device-name">${u(this._deviceIcon(m),"dev-ic")}${f(m)}</span>`,Se=p,Nt=T!=="free"?P.get(m.entity_id):void 0,Wt=T!=="free"?k.find(Ue=>Ue.members.includes(m.entity_id))?.leader:void 0;if(Nt)Se=r`${V("link",e("group_rejoin"),()=>void this._ws({type:"cloudless_mixtape/groups/rejoin",leader:Nt,member:m.entity_id}))}
        ${V("remoteTv",e("control"),()=>this._control(m))}`;else if(!G&&Wt&&Wt!==m.entity_id)Se=V("linkOff",e("ungroup"),()=>void this._ws({type:"cloudless_mixtape/groups/drop",leader:Wt,member:m.entity_id}));else if(G&&F){let Ue=A?.[0]===m;Se=A?V("linkOff",e(Ue?"dissolve_group":"leave_group"),()=>this._unjoin(m.entity_id)):p}else if(G&&T!=="free"){let Ue=T==="group"&&S===m.entity_id;Se=r`${V("linkOff",e(Ue?"dissolve_group":"ungroup"),()=>this._unjoin(m.entity_id))}
        ${V("remoteTv",e("control"),()=>this._control(m))}`}else G&&(Se=r`${ke?V(m.state==="playing"?"pause":"play",e(m.state==="playing"?"pause":"play"),()=>Z("media_play_pause",{entity_id:m.entity_id})):p}
        ${C&&t&&m.state==="playing"?V("headphones",e("listen_along"),()=>this._join(m.entity_id,t.entity_id)):p}
        ${C&&t&&m.state!=="playing"?V("link",e("group"),()=>this._join(t.entity_id,m.entity_id)):p}
        ${t&&ke?V("bringHere",e("bring_here"),()=>this._bringHere(m,t)):p}
        ${V("remoteTv",e("control"),()=>this._control(m))}`);let xs=Se!==p?r`<span class="device-actions">${Se}</span>`:r`<span></span>`;if(F)return r`<div class="device hero mx-row-in ${I?"self":""}" style="--i:${w}" data-flip=${m.entity_id} aria-current="true">
          <div class="device-text">${ys}</div>
          ${xs} ${pe?r`<div class="hero-volume">${zt(m)}</div>`:p}
        </div>`;let ws=G?Nt?e("plays_elsewhere"):T==="free"&&ke?z(m):"":e("state_off"),$s=T==="free"&&ke,ks=$s?de(m):p;return r`<div
        class="device mx-row-in ${$s?"two-lines":""} ${I?"self":""} ${G?"":"gone"}"
        style="--i:${w}"
        data-flip=${m.entity_id}
        title=${I?e("this_device"):""}
      >
        <div class="device-text ${pe?"":"wide"} ${ks===p?"":"with-cover"}">
          ${ks}
          <div class="dt">
            ${ys}
            ${ws?r`<span class="sub ${!G&&T!=="free"?"warn":""}"
                  >${!G&&T!=="free"?u("alert"):p}${G&&m.state==="playing"?ee:p}${ws}</span
                >`:p}
          </div>
        </div>
        ${pe?zt(m):p} ${xs}
      </div>`},It=(m,w,T)=>{let S=m.state==="playing",F=y(m),I=w?w.map(pe=>pe.entity_id).join(","):"",G=w?this._keptGroup(w):void 0,ke=pe=>T?this._media(pe):Z(pe,{entity_id:m.entity_id});return r`<div
          class="block-head ${!T&&m.song?"with-cover":""}"
          @contextmenu=${pe=>{w&&(pe.preventDefault(),this._savingGroup!==I&&this._startSaving(I,G))}}
        >
          ${!T&&m.song?de(m):p}
          <div class="block-title">

            <span class="block-song">${S?ee:p}${m.song?m.song.title:e("nothing_playing")}</span>
            ${m.song?r`<span class="sub">${m.song.artists.join(", ")}</span>`:p}
          </div>
          <span class="device-actions">
            ${F||m.song?r`${V(S?"pause":"play",e(S?"pause":"play"),()=>ke("media_play_pause"))}
                ${V("next",e("next"),()=>ke("media_next_track"))}`:p}
            ${w?r`<button
                  class="btn small"
                  aria-label=${e("group_options")}
                  title=${e("group_options")}
                  aria-expanded=${this._savingGroup===I?"true":"false"}
                  @click=${()=>this._startSaving(I,G)}
                >
                  ${u("more")}
                </button>`:p}
            ${T?p:V("remoteTv",e("control"),()=>this._control(m))}
          </span>
        </div>
        ${w?r`<cloudless-mixtape-fold
              .open=${this._savingGroup===I}
              .content=${()=>r`${this._renderGroupActions(e,w)}${G?this._renderGroupMenu(e,G):this._renderGroupName(e,w)}`}
            ></cloudless-mixtape-fold>`:p}`},_s=m=>{let w=m.filter(T=>!v(T));return w.length?r`<div class="group-warning" role="status">
        ${u("alert")}<span>${w.length===1?e("group_lost_one",{name:f(w[0])}):e("group_lost",{n:w.length})}</span>
      </div>`:p},ms=m=>{let w=k.find(I=>I.leader===m[0]?.entity_id);if(!w||!w.added.length&&!w.removed.length)return p;let T=(this._snapshot?.saved_groups??[]).find(I=>I.id===w.group_id);if(!T)return p;let S=I=>{let G=h.get(I);return G?f(G):this._nameOf(I,I)},F=[...w.added.map(I=>`+ ${S(I)}`),...w.removed.map(I=>`\u2212 ${S(I)}`)];return r`<div class="group-change">
        <span class="group-change-text">${e("group_changed")}: ${F.join(" \xB7 ")}</span>
        <span class="group-change-actions">
          <button class="pill quiet" @click=${()=>this._groupChange(w.leader,"adopt",T.name)}>
            <span>${e("group_adopt",{name:T.name})}</span>
          </button>
          <button class="pill quiet" @click=${()=>this._groupChange(w.leader,"reset",T.name)}><span>${e("group_reset_button")}</span></button>
        </span>
      </div>`},je=0,Ii=()=>{if(!t?.entity_id)return p;if(A){let T=[t,...A.filter(S=>S!==t)];return r`<div class="device-group here-block" role="group" aria-label=${e("group_tag")}>
          ${It(A[0],A,!0)} ${ms(A)} ${_s(A)} ${us(A)}
          ${B(T,S=>S.entity_id,S=>Ge(S,je++,"top"))}
        </div>`}let m=_(t),w=v(t);return r`<div class="device-group here-block single ${t.entity_id===i?"self":""}">
        ${It(t,null,!0)}
        <div class="block-name">
          ${u(this._deviceIcon(t),"dev-ic")}${this._nameOf(t.entity_id,t.name)}${w?p:r` · ${e("state_off")}`}
        </div>
        ${w&&Number.isFinite(Number(m?.attributes.volume_level))?r`<div class="hero-volume">${zt(t)}</div>`:p}
      </div>`},Di=m=>r`<div class="device-group other" role="group" aria-label=${e("group_tag")} data-flip=${"g:"+m[0].entity_id}>
        ${It(m[0],m,!1)} ${ms(m)} ${_s(m)} ${us(m)}
        ${B(m,w=>w.entity_id,w=>Ge(w,je++,"group",m[0].entity_id))}
      </div>`,gs=l.filter(m=>!M.has(m.entity_id)&&m!==t),Oi=gs.filter(m=>m.entity_id===i&&v(m)),fs=gs.filter(m=>m.entity_id!==i||!v(m)),Ni=fs.filter(v),Dt=fs.filter(m=>!v(m)),Ot=new Map;for(let m of Ni){let w=this._areaOf(m.entity_id);Ot.set(w??"",[...Ot.get(w??"")??[],m])}let vs=[...Ot.entries()].map(([m,w])=>({area:m,name:m?s.areas?.[m]?.name??m:e("no_room"),players:w.sort((T,S)=>(a[T.state]??2)-(a[S.state]??2)||f(T).localeCompare(f(S)))})).sort((m,w)=>+!m.area-+!w.area||m.name.localeCompare(w.name)),Wi=[A,...R].filter(m=>!!m?.length),Fi=new Set(k.map(m=>m.group_id)),Bi=m=>Fi.has(m.id)||Wi.some(w=>w.length===m.members.length&&w.every(T=>m.members.includes(T.entity_id))),bs=(this._snapshot?.saved_groups??[]).filter(m=>!Bi(m)).sort((m,w)=>(w.last_used??0)-(m.last_used??0)||m.name.localeCompare(w.name));return r`${bs.length?this._renderSavedGroups(e,bs):p}
      <div class="devices">
        ${Ii()} ${B(Oi,m=>m.entity_id,m=>Ge(m,je++,"free"))}
        ${B(R,m=>m[0].entity_id,m=>Di(m))}
        ${B(vs,m=>m.area||"-",m=>r`${se().room_headings&&(vs.length>1||m.area)?r`<h4 class="room-head">${m.name}</h4>`:p}
            ${B(m.players,w=>w.entity_id,w=>Ge(w,je++,"free"))}`)}
        ${Dt.length?r`<button class="gone-toggle" aria-expanded=${this._goneOpen?"true":"false"} @click=${()=>this._goneOpen=!this._goneOpen}>
                <span>${e("devices_gone",{n:Dt.length})}</span>${u("chevron",this._goneOpen?"turn":"")}
              </button>
              <cloudless-mixtape-fold
                .open=${this._goneOpen}
                .content=${()=>r`<div class="devices">${B(Dt,m=>m.entity_id,m=>Ge(m,je++,"free"))}</div>`}
              ></cloudless-mixtape-fold>`:p}
      </div>`}_deviceIcon(e){let t=this._hass,s=t.states[e.entity_id],i=t.entities?.[e.entity_id],n=i?.device_id?t.devices?.[i.device_id]:void 0,a=String(s?.attributes.device_class??""),l=[e.name,s?.attributes.friendly_name,n?.model,n?.manufacturer,n?.name].filter(Boolean).join(" ").toLowerCase();return a==="tv"||/\b(tv|fernseher|television|bravia|webos|oled|fire ?tv|chromecast)\b/.test(l)?"devTv":a==="receiver"||/\b(avr|receiver|denon|marantz|onkyo|heos)\b/.test(l)?"devReceiver":/\b(web|browser|firefox|chrome|safari|edge)\b/.test(l)?"devWeb":/\b(macbook|laptop|notebook|thinkpad)\b/.test(l)?"devLaptop":/\b(tablet|ipad|fire hd|tab)\b/.test(l)?"devTablet":/\b(pixel|iphone|phone|handy|galaxy)\b/.test(l)?"phone":/\b(echo|alexa|amzn|amazon|nest|google home|homepod)\b/.test(l)?"devSmart":/\b(sendspindroid|android)\b/.test(l)?"phone":/\b(hue|light|licht|lampe)\b/.test(l)?"devLights":/\b(group|gruppe|zone)\b/.test(l)?"devGroup":"devSpeaker"}_areaOf(e){let t=this._hass,s=t.entities?.[e];if(s?.area_id)return s.area_id;let i=s?.device_id?t.devices?.[s.device_id]?.area_id:null;if(i)return i;let n=String(t.states[e]?.attributes.friendly_name??"").toLocaleLowerCase(),a=null,l=0;for(let[h,_]of Object.entries(t.areas??{})){let f=_.name.toLocaleLowerCase();if(f.length<=l)continue;let v=f.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");new RegExp(`(?<![\\p{L}\\p{N}])${v}(?![\\p{L}\\p{N}])`,"u").test(n)&&(a=h,l=f.length)}return a}_showBubble(e){let t=e.parentElement;if(!t)return;window.clearTimeout(t._bubbleTimer),t.style.setProperty("--p",e.value);let s=t.querySelector("output");s&&(s.textContent=`${e.value} %`),t.classList.add("drag")}_hideBubble(e){let t=e.parentElement;t&&(window.clearTimeout(t._bubbleTimer),t._bubbleTimer=window.setTimeout(()=>t.classList.remove("drag"),600))}_startSaving(e,t){this._editMembers=null,this._savingGroup=this._savingGroup===e?null:e,this._groupName="",t&&(this._renameText=t.name)}_keptGroup(e){let t=(this._snapshot?.active_groups??[]).find(i=>i.leader===e[0]?.entity_id);if(t)return(this._snapshot?.saved_groups??[]).find(i=>i.id===t.group_id);let s=new Set(e.map(i=>i.entity_id));return(this._snapshot?.saved_groups??[]).find(i=>i.members.length===s.size&&i.members.every(n=>s.has(n)))}_renderGroupActions(e,t){let s=t[0],i=()=>{if(this._savingGroup=null,(this._snapshot?.active_groups??[]).some(l=>l.leader===s.entity_id)){this._ws({type:"cloudless_mixtape/groups/dissolve",leader:s.entity_id});return}for(let l of t.slice(1))this._unjoin(l.entity_id)},n=async()=>{let l=!!s.rotation;await this._ws(l?{type:"cloudless_mixtape/rotation/stop",player_id:s.player_id}:{type:"cloudless_mixtape/rotation/start",player_id:s.player_id,upcoming:"auto"})&&(this._savingGroup=null,this._showToast({text:e(l?"rotation_stopped":"rotation_started_on",{name:s.name})}))},a=async l=>{await this._ws({type:"cloudless_mixtape/sleep",player_id:s.player_id,minutes:l})&&this._showToast({text:l?e("sleep_set_group",{n:l}):e("sleep_cleared")})};return r`<div class="group-actions">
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
        ${B(t,i=>i.id,i=>r`<span class="saved-group ${i.id===this._groupMenu?"on":""}">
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
      ></cloudless-mixtape-fold>`}_chipDown(e,t){e.button===0&&(window.clearTimeout(this._chipTimer),this._chipTimer=window.setTimeout(()=>{Date.now()<this._chipPressed||(this._chipPressed=Date.now()+600,navigator.vibrate?.(10),this._openChipMenu(t,!0))},450))}_openChipMenu(e,t=!1){this._editMembers=null,this._groupMenu=t||this._groupMenu!==e.id?e.id:null,this._renameText=e.name}_renderGroupMenu(e,t){let s=t.members.map(_=>this._nameOf(_,_)).join(", "),i=async()=>{let _=this._renameText.trim();if(!_||_===t.name)return;await this._ws({type:"cloudless_mixtape/groups/save",group_id:t.id,name:_,members:t.members})&&(this._groupMenu=null,this._savingGroup=null)},n=async()=>{await this._ws({type:"cloudless_mixtape/groups/delete",group_id:t.id})&&(this._groupMenu=null,this._savingGroup=null,this._showToast({text:e("group_deleted",{name:t.name}),undo:()=>void this._ws({type:"cloudless_mixtape/groups/save",group_id:t.id,name:t.name,members:t.members})}))},a=this._editMembers,l=async()=>{if(!a||a.size<2)return;await this._ws({type:"cloudless_mixtape/groups/save",group_id:t.id,name:t.name,members:[...a]})&&(this._editMembers=null,this._showToast({text:e("group_saved",{name:t.name})}))},h=(this._snapshot?.players??[]).filter(_=>_.entity_id&&this._hass?.states[_.entity_id]);return r`<div class="group-menu">
      <p class="sub">${s}</p>
      ${a?r`<div class="member-pick">
            ${h.map(_=>r`<label class="member-option">
                <input
                  type="checkbox"
                  .checked=${a.has(_.entity_id)}
                  @change=${f=>{let v=new Set(a);f.target.checked?v.add(_.entity_id):v.delete(_.entity_id),this._editMembers=v}}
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
    </div>`}async _restoreGroup(e){let t=x(this._hass);await this._ws({type:"cloudless_mixtape/groups/activate",group_id:e.id})&&this._showToast({text:t("group_restored",{name:e.name})})}async _groupChange(e,t,s){let i=x(this._hass);await this._ws({type:`cloudless_mixtape/groups/${t}`,leader:e})&&this._showToast({text:i(t==="adopt"?"group_adopted":"group_reset",{name:s})})}_control(e){this._remote=e.entity_id===this._ownEntityId?null:e.entity_id,this._queue=null,this._queueKey="",this._selected=null}_join(e,t){this._hass?.callService("media_player","join",{entity_id:e,group_members:[t]}).catch(s=>this._fail(s))}_unjoin(e){this._hass?.callService("media_player","unjoin",{entity_id:e}).catch(t=>this._fail(t))}async _bringHere(e,t){await this._ws({type:"cloudless_mixtape/transfer",source_player_id:e.player_id,player_id:t.player_id})&&this._showToast({text:x(this._hass)("brought_here",{name:e.name})})}_renderRow(e,t,s,i=0,n){let a=this._snapshot?.settings,l=a?.rating_mode==="stars",h=s&&this._wideList,_=s&&!h&&this._selected===t.item_id,f=l?t.rating!==null?r`<span class="mark">${u("star")}${(t.rating/20).toLocaleString(this._hass?.language)}</span>`:p:t.favorite?r`<span class="mark">${u("heart")}</span>`:p,v=s&&this._qSelecting,y=v&&this._qPicked.has(t.item_id),$=s&&!n&&!v&&!!this._player&&Ce(t),C=r`<button
      class="q-main"
      ?disabled=${!!n}
      role=${v?"checkbox":p}
      aria-checked=${v?y?"true":"false":p}
      aria-expanded=${s&&!h&&!n&&!v?_?"true":"false":p}
      @click=${()=>{n||(s?v?this._pickQueued(t):h?this._openSheet({kind:"item",item:hs(t),queueItemId:t.item_id}):this._selected=_?null:t.item_id:this._open("queue"))}}
    >
        ${v&&!n?r`<span class="pick mx-fade-in" aria-hidden="true">${u("check")}</span>`:p}
        ${t.image?r`<img class="q-art" src=${t.image} alt="" loading="lazy" draggable="false" />`:r`<span class="q-art">${u("music")}</span>`}
        <span class="q-text">
          <span class="q-title">${t.title}</span>
          <span class="q-artist ver-line">${Mt(e,t,$?()=>this._swapVersion(t):void 0)}<span class="who">${t.artists.join(", ")}</span></span>
        </span>
        ${Ne(t.tags,this._snapshot?.tags)} ${f}
        <span class="q-time">${t.duration?Q(t.duration):""}</span>
    </button>`;if(!s)return r`<div class="q-row mx-row-in ${t.blocked?"blocked":""}" style="--i:${i}" data-flip=${t.item_id}>${C}</div>`;let D=this._queueSwipe(e),M=!!a&&!!(t.song_id||t.uri),k=!!n&&!n.restoring,P=r`<button
      class="btn small"
      aria-label=${e("more_actions")}
      title=${e("more_actions")}
      @click=${()=>this._openSheet({kind:"item",item:hs(t),queueItemId:t.item_id})}
    >
      ${u("more")}
    </button>`;return r`<cloudless-mixtape-swipe
      class="q-row mx-row-in ${_&&!v?"open":""} ${y?"picked":""} ${t.blocked?"blocked":""}"
      style="--i:${i}"
      data-flip=${this._aliases.get(t.item_id)??t.item_id}
      data-item=${t.item_id}
      ?disabled=${!!n||v}
      .removed=${k}
      .removedText=${e("removed_mark")}
      .undoText=${e("undo")}
      .undoable=${!!n?.undo}
      .longPress=${!n&&!v}
      .start=${D.start}
      .end=${D.end}
      @mx-swipe=${A=>void this._queueAction(A.detail.id,t,A.detail.row)}
      @mx-undo=${()=>void this._undoGhost(t.item_id)}
      @mx-longpress=${A=>this._dragFrom(A.detail.row,A.detail.pointerId,A.detail.y)}
    >
      <div class="q-line">
        ${C}
        ${h&&!n&&!v?r`<span class="q-inline">
              <button class="btn small" aria-label=${e("play_next")} title=${e("play_next")} @click=${()=>this._queueAction("next",t)}>
                ${u("playNext")}
              </button>
              <button class="btn small" aria-label=${e("remove")} title=${e("remove")} @click=${()=>this._queueAction("remove",t)}>${u("trash")}</button>
              ${M?this._rateButton(e,t,!0):p} ${P}
            </span>`:p}
        ${n||v?p:r`<span
              class="q-grip"
              data-noswipe
              aria-hidden="true"
              title=${e("drag_row")}
              @pointerdown=${A=>this._grip(A)}
              @click=${A=>A.stopPropagation()}
            >
              ${u("drag")}
            </span>`}
      </div>
      ${h||n||v?p:r`<cloudless-mixtape-fold
            data-noswipe
            .open=${_}
            .content=${()=>r`<div class="q-actions">
              ${M?this._rateButton(e,t,!1):r`<span></span>`}
              <span class="q-buttons">
                <button class="btn small" aria-label=${e("play_now")} title=${e("play_now")} @click=${()=>this._queueAction("play",t)}>${u("play")}</button>
                <button class="btn small" aria-label=${e("play_next")} title=${e("play_next")} @click=${()=>this._queueAction("next",t)}>
                  ${u("playNext")}
                </button>
                <button class="btn small" aria-label=${e("remove")} title=${e("remove")} @click=${()=>this._queueAction("remove",t)}>${u("trash")}</button>
                ${P}
              </span>
            </div>`}
          ></cloudless-mixtape-fold>`}
    </cloudless-mixtape-swipe>`}_rateButton(e,t,s){let i=this._snapshot?.settings.rating_mode==="stars",n=i?t.rating!==null:t.favorite,a=u(i?n?"star":"starOutline":n?"heart":"heartOutline"),l={song_id:t.song_id,uri:t.uri,title:t.title,artists:t.artists,image:t.image,rating:t.rating,favorite:t.favorite,tags:t.tags},h=e("rate_song",{title:t.title}),_=()=>this._openSheet({kind:"rate",target:l});return s?r`<button class="btn small ${n?"rated":""}" aria-label=${h} title=${e("rate")} @click=${_}>${a}</button>`:r`<button class="rate-btn ${n?"rated":""}" aria-label=${h} @click=${_}>
      ${a}<span>${i&&n?(t.rating/20).toLocaleString(this._hass?.language):e("rate")}</span>
    </button>`}_queueSwipe(e){let t=this._hass?.language??"";return this._swipeCache?.language!==t&&(this._swipeCache={language:t,start:[{id:"next",label:e("play_next"),icon:"playNext",tone:"accent"},{id:"play",label:e("play_now"),icon:"play",tone:"muted"}],end:[{id:"remove",label:e("remove"),icon:"trash",tone:"danger",leaves:!0}]}),this._swipeCache}_renderSkeleton(e=6){return r`<div class="queue" aria-busy="true">
      ${Array.from({length:e},()=>r`<div class="skeleton"><i></i><span><b></b><b></b></span></div>`)}
    </div>`}_rowOf(e){return[...this.renderRoot.querySelectorAll("cloudless-mixtape-swipe")].find(t=>t.dataset.item===e)??null}_currentSong(e){let t=e?.song;if(!t||!this._snapshot)return null;let s=this._songOverride,i=s&&s.uri===t.uri?{...t,rating:s.rating,favorite:s.favorite}:t,n=this._songTags;return n&&n.uri===t.uri?{...i,tags:n.tags}:i}_renderSongTags(e,t){let s=ns(t.tags,this._snapshot?.tags);if(!s.length)return p;let i=()=>this._openSheet({kind:"tags",title:e("tags_for",{title:t.title}),target:this._songTarget(t),known:t.tags}),n=s.slice(0,3);return r`${n.map(a=>r`<button class="chip tag-mark mx-fade-in" style="--tag:${oe(a.color)}" title=${e("tags_menu")} @click=${i}>
        <i class="dot"></i>${a.shared?u("people"):p}<span>${a.name}</span>
      </button>`)}${s.length>n.length?r`<button class="chip tag-mark" title=${s.slice(3).map(a=>a.name).join(", ")} @click=${i}><span>+${s.length-n.length}</span></button>`:p}`}_songTarget(e){return e.song_id?{song_ids:[e.song_id]}:{uris:[e.uri]}}_onTags(e){let t=new Set(e.target.uris??[]),s=new Set(e.target.song_ids??[]),i=h=>t.has(h.uri)||!!h.song_id&&s.has(h.song_id),n=h=>{let _=new Set((h??[]).filter(f=>!e.remove.includes(f)));return e.add.forEach(f=>_.add(f)),[..._]};this._queue&&(this._queue={...this._queue,items:this._queue.items.map(h=>i(h)?{...h,tags:n(h.tags)}:h)});let a=this._sheet;a?.kind==="rate"&&i(a.target)&&(this._sheet={kind:"rate",target:{...a.target,tags:n(a.target.tags)}});let l=this._currentSong(this._player);l&&i(l)&&(this._songTags={uri:l.uri,tags:n(l.tags)}),this._library()?.patchTags?.(e)}_media(e,t={}){let s=this._entityId;!s||!this._hass||this._hass.callService("media_player",e,{entity_id:s,...t}).catch(i=>this._fail(i))}_playPause(e){this._playOverride=!e,window.clearTimeout(this._playTimer),this._playTimer=window.setTimeout(()=>this._playOverride=null,2500),this._media(e?"media_pause":"media_play")}_mute(e){this._media("volume_mute",{is_volume_muted:e})}_volumeInput(e){window.clearTimeout(this._volumeTimer);let t=Number(e.target.value)/100;this._volumeOverride=t,Date.now()-this._volumeSentAt>=Un&&(this._volumeSentAt=Date.now(),this._media("volume_set",{volume_level:t}))}_volumeChange(e){let t=Number(e.target.value)/100;this._media("volume_set",{volume_level:t}),window.clearTimeout(this._volumeTimer),this._volumeTimer=window.setTimeout(()=>this._volumeOverride=null,1500)}_swipeStart(e){this._swipe={x:e.clientX,y:e.clientY}}_swipeEnd(e){let t=this._swipe;if(this._swipe=null,!t)return;let s=e.clientX-t.x,i=e.clientY-t.y;Math.abs(s)>=jn&&Math.abs(s)>Math.abs(i)*1.5?this.config.swipe!==!1&&this._media(s<0?"media_next_track":"media_previous_track"):Math.abs(s)<8&&Math.abs(i)<8&&!this.dialog&&this._tier!=="large"&&this._open("queue")}_pressStart(){this._pressCancel();let e={long:!1,timer:window.setTimeout(()=>{e.long=!0,this._open("mix")},Gn)};this._press=e}_pressEnd(){let e=this._press;this._pressCancel(),e&&!e.long&&this._toggleRotation()}_pressCancel(){this._press&&window.clearTimeout(this._press.timer),this._press=null}async _toggleRotation(){let e=this._player;e&&(e.rotation?await this._ws({type:"cloudless_mixtape/rotation/stop",player_id:e.player_id}):await this._startRotation(e,{type:"cloudless_mixtape/rotation/start",player_id:e.player_id}))}async _startPreset(e){let t=this._player;if(!t)return;let s={type:"cloudless_mixtape/rotation/start",player_id:t.player_id,preset:e};t.rotation?await this._ws(s):await this._startRotation(t,s)}async _startRotation(e,t){let s=this._hass?await Vt(this._hass,e):0;if(!s){await this._ws(t);return}let i=x(this._hass),n=a=>void this._ws({...t,upcoming:a});this._showToast({text:i("waiting_question",{n:s}),actions:[{label:i("replace"),run:()=>n("replace"),primary:!0},{label:i("start_after"),run:()=>n("keep")},{label:i("cancel"),run:()=>{}}]})}async _rate(e,t,s,i,n=!1){let a=x(this._hass),l=e.rating!==void 0,h=l?{type:"cloudless_mixtape/rate",...t,rating:e.rating}:{type:"cloudless_mixtape/favorite",...t,favorite:e.favorite},_={uri:s.uri,rating:l?e.rating:s.rating,favorite:l?s.favorite:e.favorite};i?this._songOverride=_:this._patchQueue(s.uri,_),this._patchRateSheet(s.uri,_);let f=await this._ws(h);if(i&&(this._songOverride=null),!f||f===!0){i||this._patchQueue(s.uri,s),this._patchRateSheet(s.uri,s);return}let v={rating:f.rating,favorite:!!f.favorite};if(this._patchQueue(s.uri,{...v,song_id:f.song_id}),this._patchRateSheet(s.uri,{...v,song_id:f.song_id}),this._library()?.patchSong(s.uri,{...v,song_id:f.song_id}),n)return;let y=()=>void this._rate(l?{rating:s.rating}:{favorite:s.favorite},{song_id:f.song_id},{uri:s.uri,...v},i,!0),$;l?e.rating===null?$=a("rated_none"):e.rating===20?$=a("rated_star"):$=a("rated_stars",{n:(e.rating/20).toLocaleString(this._hass?.language)}):$=a(e.favorite?"favorite_on":"favorite_off"),this._showToast({text:$,undo:y})}_patchRateSheet(e,t){let s=this._sheet;s?.kind==="rate"&&s.target.uri===e&&(this._sheet={kind:"rate",target:{...s.target,...t}})}_library(){return this.renderRoot.querySelector("cloudless-mixtape-library")}_bumpQueue(){ti(this.renderRoot.querySelector('.tabs [data-tab="queue"]')??this.renderRoot.querySelector(".next-up"))}_patchQueue(e,t){!this._queue||!e||(this._queue={...this._queue,items:this._queue.items.map(s=>s.uri===e?{...s,...t}:s)})}async _queueAction(e,t,s){if(e==="remove")return this._removeQueued(t,s);let i=this._player;if(!i)return;let n=x(this._hass);await this._ws({type:`cloudless_mixtape/queue/${e}`,player_id:i.player_id,item_id:t.item_id})&&(this._selected=null,window.setTimeout(()=>Lt(this._rowOf(t.item_id)),320*N(this)),e==="next"&&this._showToast({text:n("moved_next",{title:t.title})}))}async _removeQueued(e,t){let s=this._player;if(!s||this._ghosts.has(e.item_id))return;let i=this._queue?.items??[],n=i.findIndex(f=>f.item_id===e.item_id),a=n>0?i[n-1].item_id:null;if(t||await this._rowOf(e.item_id)?.flyOut(-1),this._selected=null,this._setGhost(e.item_id,{item:e,prev:a,index:Math.max(n,0),restoring:!1}),!await this._ws({type:"cloudless_mixtape/queue/remove",player_id:s.player_id,item_id:e.item_id})){this._dropGhost(e.item_id);return}let h=e.uri&&n>=0?async()=>!!await this._ws({type:"cloudless_mixtape/queue/add",player_id:s.player_id,uris:[e.uri],position:n}):void 0,_=this._ghosts.get(e.item_id);_&&this._setGhost(e.item_id,{..._,undo:h}),this._ghostTimers.set(e.item_id,window.setTimeout(()=>void this._vanishGhost(e.item_id),Mi))}_setGhost(e,t){let s=new Map(this._ghosts);s.set(e,t),this._ghosts=s}_dropGhost(e){if(window.clearTimeout(this._ghostTimers.get(e)),this._ghostTimers.delete(e),!this._ghosts.has(e))return;let t=new Map(this._ghosts);t.delete(e),this._ghosts=t}async _vanishGhost(e){let t=this._ghosts.get(e);if(!t||t.restoring)return;let s=this._rowOf(e);s?.isConnected&&await s.vanish(),this._dropGhost(e)}async _undoGhost(e){let t=this._ghosts.get(e);if(!t?.undo||t.restoring)return;if(window.clearTimeout(this._ghostTimers.get(e)),this._setGhost(e,{...t,restoring:!0}),!await t.undo()){let i=this._ghosts.get(e);i&&this._setGhost(e,{...i,restoring:!1}),this._ghostTimers.set(e,window.setTimeout(()=>void this._vanishGhost(e),Mi));return}this._ghostTimers.set(e,window.setTimeout(()=>this._dropGhost(e),4e3))}_settleGhosts(e,t){let s=[...this._ghosts.entries()].filter(([,a])=>a.restoring);if(!s.length)return;let i=new Set(e?.items.map(a=>a.item_id)??[]),n=t.items.filter(a=>!i.has(a.item_id));for(let[a,l]of s){let h=n.find(_=>_.uri===l.item.uri&&!this._aliases.has(_.item_id));h&&(this._aliases.set(h.item_id,this._aliases.get(a)??a),this._dropGhost(a))}}_grip(e){if(e.pointerType==="mouse"&&e.button!==0)return;let t=e.currentTarget.closest("cloudless-mixtape-swipe");t&&(e.preventDefault(),e.stopPropagation(),this._dragFrom(t,e.pointerId,e.clientY))}_queueRows(){return[...this.renderRoot.querySelectorAll(".queue cloudless-mixtape-swipe.q-row:not([removed])")]}_dragFrom(e,t,s){!this._queue||!this._player||(this._selected=null,Li({scroller:()=>this.renderRoot.querySelector(".panel-body"),rows:()=>this._queueRows(),drop:(i,n,a)=>{let l=this._queueRows().map(h=>h.dataset.item);this._moveQueued(i.dataset.item,l,n,a)},hover:(i,n,a)=>{let l=this._queue?.items.find(_=>_.item_id===i.dataset.item),h=!!this._player?.rotation&&!!l?.auto&&a<n;h?i.dataset.becomes=x(this._hass)("queue_yours"):delete i.dataset.becomes,this.renderRoot.querySelector(".queue h3.yours")?.classList.toggle("drop-target",h)},end:()=>{delete e.dataset.becomes,this.renderRoot.querySelector(".queue h3.yours")?.classList.remove("drop-target")}},e,t,s))}_moveBy(e,t){let s=this._queueRows().map(a=>a.dataset.item),i=s.indexOf(e),n=i+t;i<0||n<0||n>=s.length||this._moveQueued(e,s,i,n)}async _moveQueued(e,t,s,i){let n=this._queue,a=this._player;if(!n||!a)return;let l=[...t];l.splice(i,0,...l.splice(s,1));let h=new Map(n.items.map(k=>[k.item_id,k])),_=h.get(e);if(!_)return;let f=!!a.rotation&&_.auto&&i<s;if(f){l.splice(l.indexOf(e),1);let k=l.filter(P=>h.get(P)&&!h.get(P).auto).length;l.splice(k,0,e)}let v=f?{..._,auto:!1}:_,y=l.map(k=>k===e?v:h.get(k)).filter(k=>!!k),$=n.items.filter(k=>!l.includes(k.item_id)),C=[...y,...$],D=C.findIndex(k=>k.item_id===e);this._flipBefore=Oe(this.renderRoot.querySelector(".queue, .below")),this._queue={...n,items:C},!await this._ws({type:"cloudless_mixtape/queue/move",player_id:a.player_id,item_id:e,position:D})&&this._queue?.items===C&&(this._flipBefore=Oe(this.renderRoot.querySelector(".queue, .below")),this._queue=n)}async _ws(e){if(this._hass)try{return await this._hass.callWS(e)??!0}catch(t){this._fail(t);return}}_fail(e){this._showToast({text:x(this._hass)("failed",{detail:e?.message??String(e)})})}_onToast(e){e.stopPropagation(),this._showToast(e.detail)}_showToast(e){this._toast=e,this._toastOut=!1,this._toastId+=1,window.clearTimeout(this._toastTimer),this._toastTimer=window.setTimeout(()=>this._hideToast(),e.actions?Bn:Fn)}_answer(e){this._hideToast(),e()}_hideToast(){let e=this._toast;e&&(this._toastOut=!0,window.clearTimeout(this._toastTimer),this._toastTimer=window.setTimeout(()=>{this._toast===e&&(this._toast=null,this._toastOut=!1)},200*N(this)))}_artLoaded(e){e.target.classList.add("loaded");let t=this._artPrev;t&&window.setTimeout(()=>{this._artPrev===t&&(this._artPrev="",this.requestUpdate())},600*N(this)+20)}_undo(){let e=this._toast?.undo;this._hideToast(),e?.()}_toggleLyrics(){this._lyricsOn=!this._lyricsOn,be(qi,this._lyricsOn?"1":"0")}_trackPause(e){let t=!!e&&e.state!=="playing"&&!!e.attributes.media_title,s=`${e?.entity_id}|${e?.attributes.media_title}`;if(!t){this._pausedAt=null,this._suggestHidden=!1,window.clearTimeout(this._pauseTimer);return}(this._pausedAt===null||s!==this._pauseKey)&&(this._pausedAt=Date.now(),this._pauseKey=s,window.clearTimeout(this._pauseTimer),this._pauseTimer=window.setTimeout(()=>this.requestUpdate(),this._pauseDelay+50))}get _pauseDelay(){return Math.max(0,Number(this.config.pause_delay??3))*1e3}_suggesting(e,t,s){return!t||s||!e||this._suggestHidden||this.config.pause_view==="none"||this._tier==="mini"||this._tier==="icon"||this._lyricsOn||this._pausedAt===null||Date.now()-this._pausedAt<this._pauseDelay?!1:(this._loadRecent(),!!this._recent?.length)}_loadRecent(){if(this._recentLoading||!this._hass)return;let e=this._recent?.length?5*6e4:3e4;this._recentAt&&Date.now()-this._recentAt<e||(this._recentLoading=!0,Rt(this._hass).then(t=>{this._recent=t,this._recentAt=Date.now(),this._recentLoading=!1}))}_renderTiles(e){this._loadRecent();let t=(this._recent??[]).slice(0,e);return t.length?r`<div class="tiles">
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
    </div>`}async _playItem(e){let t=this._player;if(!t)return;this._suggestHidden=!0,await this._ws({type:"cloudless_mixtape/queue/add",player_id:t.player_id,uris:[e.uri],mode:"play"})&&this._showToast({text:x(this._hass)("playing_now",{title:e.title})})}_openSheet(e){if(e.kind==="versions"&&!e.info){this._prepareVersions(e);return}if(window.clearTimeout(this._sheetTimer),this._sheetOut=!1,this._sheet=e,this._sheetData=null,this._naming=!1,e.kind==="playlists"&&this._ws({type:"cloudless_mixtape/library/playlists"}).then(t=>{this._sheet===e&&(this._sheetData=Array.isArray(t)?t:[])}),e.kind==="item"&&e.item.media_type==="artist"&&this._hass){let t=e.item.uri;this._sheetFollow=null,this._hass.callWS({type:"cloudless_mixtape/follow/state",uri:t}).then(s=>{this._sheet===e&&(this._sheetFollow={uri:t,id:s?.following?s.follow_id??null:null})}).catch(()=>{})}}async _toggleSheetFollow(e){let t=this._sheetFollow;if(!t||!this._hass)return;let s=x(this._hass);this._closeSheet();try{t.id!==null?(await this._hass.callWS({type:"cloudless_mixtape/follow/remove",follow_id:t.id}),this._showToast({text:s("unfollowed",{name:e.title})})):(await this._hass.callWS({type:"cloudless_mixtape/follow/add",uri:e.uri,name:e.title}),this._showToast({text:s("followed",{name:e.title})}))}catch(i){i?.code==="not_an_artist"||i?.code==="no_releases_source"?this._showToast({text:s("follow_unavailable")}):this._fail(i)}}_closeSheet(){let e=this._sheet;!e||this._sheetOut||(this._sheetOut=!0,window.clearTimeout(this._sheetTimer),this._sheetTimer=window.setTimeout(()=>{this._sheet===e&&this._sheetOut&&(this._sheet=null,this._sheetData=null),this._sheetOut=!1},230*N(this)))}_renderSheet(e,t){let s=this._sheet,i="",n=p;if(s.kind==="menu")i=this._entity?.attributes.media_title??e("more_actions"),n=this._renderMenu(e,t);else if(s.kind==="sleep"){i=e("sleep_timer");let a=t?.sleep_until?Math.max(0,t.sleep_until-Date.now()/1e3):0;n=r`${a?r`<p class="sub">${e("sleep_left",{time:Q(a)})}</p>`:p}
        <div class="chips">
          ${Zn.map(l=>r`<button class="pill" @click=${()=>this._sleep(l)}><span>${e("sleep_minutes",{n:l})}</span></button>`)}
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
          ${a?a.length?a.map((l,h)=>r`<button class="sheet-item mx-row-in" style="--i:${h}" @click=${()=>this._addToPlaylist(l,s.uris)}>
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
        </div>`}else if(s.kind==="explain")i=e("why"),n=this._renderExplain(e,s.title,s.data);else if(s.kind==="radio"){i=e("radio");let a=se().radio_source;n=r`<p class="sub">${e("radio_like",{title:s.title})}</p>
        <div class="radio-source">
          <span>${e("radio_source")}</span>
          <div class="segmented">
            ${["library","catalog"].map(l=>r`<button class=${a===l?"on":""} @click=${()=>(ye("radio_source",l),this.requestUpdate())}>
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
              @rate=${h=>this._rate(h.detail,a.song_id?{song_id:a.song_id}:{uri:a.uri},a,!1)}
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
        ></cloudless-mixtape-version-chooser>`;else if(s.kind==="item"){let a=s.item,l=this._queue?.items.find(h=>h.item_id===s.queueItemId);i=a.title,n=r`<div class="sheet-list">
        ${t&&l?r`<button class="sheet-item" @click=${()=>(this._closeSheet(),this._queueAction("play",l))}>${u("play")}<span>${e("play_now")}</span></button>
              <button class="sheet-item" @click=${()=>(this._closeSheet(),this._queueAction("next",l))}>${u("playNext")}<span>${e("play_next")}</span></button>
              <button class="sheet-item" @click=${()=>(this._closeSheet(),this._queueAction("remove",l))}>${u("trash")}<span>${e("remove")}</span></button>
              ${this._renderMoveItems(e,l)}
              ${Ce(l)?r`<button class="sheet-item" @click=${()=>this._swapVersion(l)}>${u("swap")}<span>${e("swap_version")}</span></button>`:p}
              ${t.rotation&&l.auto&&l.song_id?r`<button class="sheet-item" @click=${()=>this._why(l.song_id,l.title)}>${u("help")}<span>${e("why")}</span></button>`:p}`:t?r`<button class="sheet-item" @click=${()=>this._queueUri(a,"play")}>${u("play")}<span>${e("play_now")}</span></button>
                ${a.media_type!=="track"?r`<button class="sheet-item" @click=${()=>this._queueUri(a,"play",!1,!0)}>
                      ${u("shuffle")}<span>${e("shuffle_play_long")}</span>
                    </button>`:p}
                <button class="sheet-item" @click=${()=>this._queueUri(a,"next")}>${u("playNext")}<span>${e("play_next")}</span></button>
                <button class="sheet-item" @click=${()=>this._queueUri(a,"end")}>${u("addEnd")}<span>${e("add_end")}</span></button>
                ${Ce(a)?r`<button class="sheet-item" @click=${()=>this._openSheet({kind:"versions",item:a,mode:"play",ask:!0})}>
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
        ${ae(s.kind,r`<div class="sheet-body mx-fade-in">${n}</div>`)}
      </div>
    </div>`}_renderMoveItems(e,t){let s=this._queueRows().map(n=>n.dataset.item),i=s.indexOf(t.item_id);return i<0?p:r`${i>0?r`<button class="sheet-item" @click=${()=>(this._closeSheet(),this._moveBy(t.item_id,-1))}>
          ${u("arrowUp")}<span>${e("move_up")}</span>
        </button>`:p}
    ${i<s.length-1?r`<button class="sheet-item" @click=${()=>(this._closeSheet(),this._moveBy(t.item_id,1))}>
          ${u("arrowDown")}<span>${e("move_down")}</span>
        </button>`:p}`}_renderMenu(e,t){let s=this._entity,i=this._currentSong(t),n=Number(s?.attributes.supported_features??0),a=String(s?.attributes.repeat??"off"),l=t?.sleep_until?Math.max(0,t.sleep_until-Date.now()/1e3):0,h=s?.attributes.media_title??"";return r`<div class="sheet-list">
      <button class="sheet-item ${this._lyricsOn?"on":""}" @click=${()=>(this._toggleLyrics(),this._closeSheet())}>
        ${u("quote")}<span>${e("lyrics")}</span>
      </button>
      ${t?r`<button class="sheet-item" @click=${()=>this._openSheet({kind:"sleep"})}>
            ${u("sleep")}<span>${e("sleep_timer")}</span>${l?r`<em>${Q(l)}</em>`:p}
          </button>`:p}
      ${t&&i?.uri?r`<button class="sheet-item" @click=${()=>this._radio(i.uri,h)}>${u("radio")}<span>${e("radio")}</span></button>`:p}
      ${t?.rotation&&i?.song_id?r`<button class="sheet-item" @click=${()=>this._why(i.song_id,h)}>${u("help")}<span>${e("why")}</span></button>`:p}
      ${i?.song_id?r`<button class="sheet-item" @click=${()=>this._openSheet({kind:"title",song_id:i.song_id,title:h})}>${u("info")}<span>${e("title_info")}</span></button>`:p}
      ${i&&!i.in_library&&i.uri?r`<button class="sheet-item" @click=${()=>this._addToLibrary(i.uri,h)}>${u("libAdd")}<span>${e("add_library")}</span></button>`:p}
      ${i?.uri?r`<button class="sheet-item" @click=${()=>this._openSheet({kind:"playlists",uris:[i.uri],title:h})}>
              ${u("queue")}<span>${e("add_playlist")}</span>
            </button>
            <button
              class="sheet-item"
              @click=${()=>this._openSheet({kind:"tags",title:e("tags_for",{title:h}),target:this._songTarget(i),known:i.tags})}
            >
              ${u("tag")}<span>${e("tags_menu")}</span>
            </button>`:p}
      ${n&Yn&&!t?.rotation?r`<button
            class="sheet-item ${s?.attributes.shuffle?"on":""}"
            @click=${()=>this._media("shuffle_set",{shuffle:!s?.attributes.shuffle})}
          >
            ${u("shuffle")}<span>${e("ma_shuffle")}</span>
          </button>`:p}
      ${n&Xn?r`<button
            class="sheet-item ${a!=="off"?"on":""}"
            @click=${()=>this._media("repeat_set",{repeat:a==="off"?"all":a==="all"?"one":"off"})}
          >
            ${u(a==="one"?"repeatOnce":"repeat")}<span>${e(`repeat_${a==="one"?"one":a==="all"?"all":"off"}`)}</span>
          </button>`:p}
      ${!this.dialog&&!this.page&&this._tier!=="large"?r`<button class="sheet-item" @click=${()=>(this._closeSheet(),this._open("queue"))}>${u("expand")}<span>${e("open_player")}</span></button>`:p}
    </div>`}_renderExplain(e,t,s){if(!s)return r`<p class="sub">${e("loading")}</p>`;if(s.excluded||!s.share)return r`<p class="sub">${t}</p><p>${e("why_excluded")}</p>`;let i=this._hass?.language??"en",n=(_,f=2)=>_.toLocaleString(i,{maximumFractionDigits:f}),a=St(e,s.interval_days),h=this._snapshot?.settings.rating_mode==="stars"?s.rating===null||s.rating===void 0?"\u2013":`${n((s.rating??0)/20,1)} \u2605`:s.favorite?"\u2665":"\u2013";return r`<p class="sub">${t}</p>
      <div class="why">
        ${a?r`<b class="why-big">${e("why_interval",{when:a})}</b>`:p}
        <span>${e("why_relative",{n:n(s.relative??1,1)})}</span>
        <span class="sub">${e("why_rank",{rank:(s.rank??0).toLocaleString(i),songs:s.songs.toLocaleString(i)})}</span>
        <div class="why-factors">
          <span>${e("why_rating")}</span><span>${h}</span><b>${e("why_factor",{n:n(s.rating_factor??1)})}</b>
          <span>${e("why_age")}</span><span>${e("why_age_days",{n:Pe(s.age_days??0,i)})}</span><b>${e("why_factor",{n:n(s.age_factor??1)})}</b>
          ${s.skip_factor!==null&&s.skip_factor!==void 0?r`<span>${e("why_skips")}</span><span>${s.skipped_plays??0}</span><b>${e("why_factor",{n:n(s.skip_factor)})}</b>`:p}
        </div>
        <span class="sub">${e("why_plays",{done:s.completed_plays??0,skipped:s.skipped_plays??0})}</span>
      </div>`}async _why(e,t){let s=this._player;if(!s)return;let i={kind:"explain",title:t,data:null};this._openSheet(i);let n=await this._ws({type:"cloudless_mixtape/rotation/explain",song_id:e,player_id:s.player_id});this._sheet===i&&n&&n!==!0?this._sheet={...i,data:n}:this._sheet===i&&this._closeSheet()}async _sleep(e){let t=this._player;if(!t)return;let s=x(this._hass);await this._ws({type:"cloudless_mixtape/sleep",player_id:t.player_id,minutes:e})&&(this._closeSheet(),this._showToast({text:e?s("sleep_set",{n:e}):s("sleep_cleared")}))}_radio(e,t){this._player&&this._openSheet({kind:"radio",uri:e,title:t})}async _startRadio(e,t,s){let i=this._player;if(!i)return;let n=x(this._hass);this._closeSheet();let a=se().radio_source,l=await this._ws({type:"cloudless_mixtape/radio",player_id:i.player_id,uri:e,mode:s,source:a});if(!l)return;let h=l===!0?void 0:l.added,_=l===!0?[]:l.item_ids??[];if(h===0){this._showToast({text:n("radio_none")});return}this._bumpQueue();let f=_.length?async()=>{for(let y of _)if(!await this._ws({type:"cloudless_mixtape/queue/remove",player_id:i.player_id,item_id:y}))return;this._showToast({text:n("radio_removed")})}:void 0,v=h??_.length;this._showToast({text:v?n(s==="play"?"radio_playing":"radio_queued",{n:v}):n("radio_started",{title:t}),undo:f})}async _queueUri(e,t,s=!1,i=!1){let n=this._player;if(!n)return;let a=x(this._hass);this._closeSheet();let l=Ce(e);if(l&&t==="play"){this._prepareVersions({kind:"versions",item:e,mode:"play"});return}if(t==="play"&&!s&&this._entity?.state==="playing"){this._showToast({text:a("replace_question"),actions:[{label:a("replace"),run:()=>void this._queueUri(e,"play",!0,i),primary:!0},{label:a("rather_next"),run:()=>void this._queueUri(e,"next",!1,i)},{label:a("cancel"),run:()=>{}}]});return}let h=l?await this._chosenUri(e.song_id)??e.uri:e.uri;await this._enqueue(n,h,e.title,t,"",i)}async _chosenUri(e){try{return(await this._hass.callWS({type:"cloudless_mixtape/title/choose",song_id:e}))?.uri??null}catch{return null}}async _prepareVersions(e){let t=e.item.song_id;if(!t)return;let s=await this._ws({type:"cloudless_mixtape/title",song_id:t});if(!(!s||s===!0)){if(e.mode==="play"&&!e.ask&&s.always_preferred){let i=s.versions.find(n=>n.song_id===s.preferred_song&&as(n));if(i)return this._queueUri(nt(x(this._hass),i),"play")}this._openSheet({...e,info:s})}}_swapVersion(e){this._openSheet({kind:"versions",item:hs(e),mode:"swap",ask:!0,queueItemId:e.item_id})}async _onVersionChosen(e){let t=this._sheet;if(t?.kind!=="versions")return;let s=x(this._hass),i=e.version,n=nt(s,i);if(this._closeSheet(),e.always&&!await this._ws({type:"cloudless_mixtape/title/change",action:"prefer",song_id:i.song_id,always:!0}))return;if(e.mode!=="swap")return this._queueUri(n,e.mode);let a=this._player;if(!a||!t.queueItemId||i.song_id===t.item.song_id){e.always&&this._showToast({text:s("prefer_always_done",{title:n.title})});return}await this._ws({type:"cloudless_mixtape/queue/swap",player_id:a.player_id,item_id:t.queueItemId,song_id:i.song_id})&&(this._showToast({text:s("version_swapped",{title:n.title})}),this._queueKey="",this._loadQueue())}_onTitleChanged(e){let t=e.filter(i=>Object.keys(i.change).length);if(!t.length)return;let s=new Map(t.map(i=>[i.song_id,i.change]));this._queue&&(this._queue={...this._queue,items:this._queue.items.map(i=>{let n=i.song_id?s.get(i.song_id):void 0;return n?{...i,...n,rating:n.rating??null,favorite:n.favorite??i.favorite}:i})}),this._library()?.patchSongs(t)}async _enqueue(e,t,s,i,n="",a=!1){let l=x(this._hass),h=await this._ws({type:"cloudless_mixtape/queue/add",player_id:e.player_id,uris:[t],mode:i,...a?{shuffle:!0}:{}});if(!h)return;e.player_id===this._player?.player_id&&this._bumpQueue();let _=h===!0?[]:h.item_ids??[],f=i!=="play"&&_.length?async()=>{for(let y of _)if(!await this._ws({type:"cloudless_mixtape/queue/remove",player_id:e.player_id,item_id:y}))return;this._showToast({text:l("removed",{title:s})})}:void 0,v=l(a?"shuffle_playing":i==="play"?"playing_now":i==="next"?"moved_next":"added_end",{title:s});this._showToast({text:n?`${n}: ${v}`:v,undo:f})}async _addPlaying(e,t){if(this._addedUris=new Set([...this._addedUris,e]),await this._addToLibrary(e,t))return;let s=new Set(this._addedUris);s.delete(e),this._addedUris=s}async _addToLibrary(e,t){let s=x(this._hass),i=await this._ws({type:"cloudless_mixtape/library/add",uri:e});if(this._closeSheet(),!i)return!1;let n=i===!0?void 0:i.uri;this._library()?.markInLibrary(e,n);let a=n?async()=>{await this._ws({type:"cloudless_mixtape/library/remove",uri:n})&&(this._library()?.patchSong(n,{in_library:!1,uri:e}),this._showToast({text:s("removed_library",{title:t})}))}:void 0;return this._showToast({text:s("added_library",{title:t}),undo:a}),!0}async _addToPlaylist(e,t){let s=x(this._hass),i=await this._ws({type:"cloudless_mixtape/library/add_to_playlist",playlist_id:e.item_id,name:e.title,uris:t});this._closeSheet(),i&&this._showToast({text:s("added_playlist",{name:e.title}),undo:()=>void this._takeFromPlaylist(e,t)})}async _takeFromPlaylist(e,t){await this._ws({type:"cloudless_mixtape/library/remove_from_playlist",playlist_id:e.item_id,uris:t})&&this._showToast({text:x(this._hass)("removed",{title:e.title})})}async _createPlaylist(e,t,s){e.preventDefault();let i=e.target,n=String(new FormData(i).get("name")??"").trim();if(!n)return;let a=x(this._hass),l=await this._ws({type:"cloudless_mixtape/library/create_playlist",name:n});if(!l||l===!0)return;let h=await this._ws({type:"cloudless_mixtape/library/add_to_playlist",playlist_id:l.item_id,name:l.title,uris:t});this._closeSheet(),h&&this._showToast({text:a("added_new_playlist",{title:s,name:l.title||n}),undo:()=>void this._takeFromPlaylist(l,t)})}async _playOn(e,t,s,i){this._closeSheet(),await this._enqueue(e,t,s,i,e.name)}_open(e){if(this.dialog||this._tier==="large"){this.tab=e;return}this._closeDialog();let t=document.createElement("cloudless-mixtape-dialog");t.hass=this._hass,t.config={...this.config,size:"large",entity:this._entityId??this.config.entity},t.tab=e,t.addEventListener("mx-closed",()=>{this._dialogElement===t&&(this._dialogElement=null)}),document.body.appendChild(t),this._dialogElement=t}_closeDialog(){this._dialogElement?.remove(),this._dialogElement=null}_requestClose(){this.dispatchEvent(new CustomEvent("mx-close",{bubbles:!0,composed:!0}))}};c([b({attribute:!1})],H.prototype,"config",2),c([b({type:Boolean,reflect:!0})],H.prototype,"dialog",2),c([b()],H.prototype,"tab",2),c([g()],H.prototype,"_snapshot",2),c([g()],H.prototype,"_error",2),c([g()],H.prototype,"_tier",2),c([g()],H.prototype,"_stacked",2),c([g()],H.prototype,"_queue",2),c([g()],H.prototype,"_ghosts",2),c([g()],H.prototype,"_selected",2),c([g()],H.prototype,"_toast",2),c([g()],H.prototype,"_volumeOpen",2),c([g()],H.prototype,"_accent",2),c([g()],H.prototype,"_playOverride",2),c([g()],H.prototype,"_songOverride",2),c([g()],H.prototype,"_songTags",2),c([g()],H.prototype,"_qSelecting",2),c([g()],H.prototype,"_qPicked",2),c([g()],H.prototype,"_volumeOverride",2),c([g()],H.prototype,"_autoFolded",2),c([g()],H.prototype,"_handFolded",2),c([g()],H.prototype,"_goneOpen",2),c([g()],H.prototype,"_savingGroup",2),c([g()],H.prototype,"_groupName",2),c([g()],H.prototype,"_groupMenu",2),c([g()],H.prototype,"_renameText",2),c([g()],H.prototype,"_editMembers",2),c([g()],H.prototype,"_toastOut",2),c([g()],H.prototype,"_sheetOut",2),c([g()],H.prototype,"_wideList",2),c([g()],H.prototype,"_naming",2),c([g()],H.prototype,"_appEntity",2),c([g()],H.prototype,"_remote",2),c([g()],H.prototype,"_sheet",2),c([g()],H.prototype,"_sheetData",2),c([g()],H.prototype,"_lyricsOn",2),c([g()],H.prototype,"_recent",2),c([g()],H.prototype,"_suggestHidden",2),c([b({type:Boolean})],H.prototype,"page",2),c([g()],H.prototype,"_addedUris",2),c([g()],H.prototype,"_sheetFollow",2);function hs(d){return{media_type:"track",uri:d.uri,item_id:d.item_id,provider:"",title:d.title,version:"",artists:d.artists,album:d.album,duration:d.duration,year:null,owner:"",image:d.image,favorite:d.favorite,in_library:d.in_library,song_id:d.song_id,rating:d.rating,tags:d.tags,title_id:d.title_id,version_kind:d.version_kind,version_label:d.version_label,versions:d.versions,title_rating:d.title_rating,blocked:d.blocked}}customElements.get("cloudless-mixtape-player")||customElements.define("cloudless-mixtape-player",H);var Be=class extends E{constructor(){super(...arguments);this.config={};this.tab="queue";this._previousFocus=null;this._onKey=e=>{e.key==="Escape"&&this.close()}}static{this.styles=L`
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
  `}connectedCallback(){super.connectedCallback(),this._previousFocus=document.activeElement,window.addEventListener("keydown",this._onKey),this.setAttribute("role","dialog"),this.toggleAttribute("lite",this.config.effects==="lite"),this.setAttribute("aria-modal","true")}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey),this.dispatchEvent(new CustomEvent("mx-closed")),this._previousFocus instanceof HTMLElement&&this._previousFocus.focus?.()}close(){if(this.hasAttribute("closing"))return;if(this.config.effects==="lite"||window.matchMedia?.("(prefers-reduced-motion: reduce)").matches){this.remove();return}this.setAttribute("closing",""),window.setTimeout(()=>this.remove(),200)}render(){return r`<div class="frame" @click=${e=>e.stopPropagation()} @mx-close=${this.close}>
      <cloudless-mixtape-player dialog .hass=${this.hass} .config=${this.config} .tab=${this.tab}></cloudless-mixtape-player>
    </div>`}firstUpdated(){this.addEventListener("click",()=>this.close())}};c([b({attribute:!1})],Be.prototype,"hass",2),c([b({attribute:!1})],Be.prototype,"config",2),c([b()],Be.prototype,"tab",2);customElements.get("cloudless-mixtape-dialog")||customElements.define("cloudless-mixtape-dialog",Be);var ia=["auto","icon","mini","compact","medium","large"],lt=class extends E{constructor(){super(...arguments);this._config={}}static{this.styles=L`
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
  `}setConfig(e){if(!e||typeof e!="object")throw new Error("Invalid configuration");if(e.size&&!ia.includes(e.size))throw new Error(`Unknown size: ${e.size}`);this._config={...e}}getCardSize(){let e=this._config.size??"auto";return e==="icon"?1:e==="mini"?2:e==="large"?9:7}getGridOptions(){let e=this._config.size??"auto";return e==="icon"||e==="mini"?{columns:3,min_columns:2,rows:"auto"}:e==="large"?{columns:"full",min_columns:9,rows:"auto"}:{columns:6,min_columns:3,rows:"auto"}}static getConfigElement(){return document.createElement("cloudless-mixtape-card-editor")}static getStubConfig(){return{size:"auto"}}render(){return r`<ha-card class=${this._config.size==="icon"?"icon":""}>
      <cloudless-mixtape-player .hass=${this.hass} .config=${this._config}></cloudless-mixtape-player>
    </ha-card>`}};c([b({attribute:!1})],lt.prototype,"hass",2),c([g()],lt.prototype,"_config",2);customElements.get("cloudless-mixtape-card")||customElements.define("cloudless-mixtape-card",lt);var na=["auto","icon","mini","compact","medium","large"],zi={size:"auto",show_next:!0,show_volume:!0,swipe:!0,accent_from_cover:!0,lyrics_online:!0,pause_view:"overlay",effects:"full"},dt=class extends E{constructor(){super(...arguments);this._config={}}setConfig(e){this._config={...e}}render(){if(!this.hass)return p;let e=x(this.hass),t={entity:{filter:{domain:"media_player",integration:"music_assistant"}}},s=[{name:"entity",selector:t},{name:"size",selector:{select:{mode:"dropdown",options:na.map(i=>({value:i,label:e(`ed_size_${i}`)}))}}},{type:"grid",name:"",schema:[{name:"show_next",selector:{boolean:{}}},{name:"show_volume",selector:{boolean:{}}},{name:"swipe",selector:{boolean:{}}},{name:"accent_from_cover",selector:{boolean:{}}},{name:"lyrics_online",selector:{boolean:{}}}]},{name:"pause_view",selector:{select:{mode:"dropdown",options:["overlay","none"].map(i=>({value:i,label:e(`ed_pause_${i}`)}))}}},{name:"effects",selector:{select:{mode:"dropdown",options:["full","lite"].map(i=>({value:i,label:e(`ed_effects_${i}`)}))}}},{name:"view_assist_sensor",selector:{entity:{filter:{domain:"sensor"}}}},{name:"fallback_entity",selector:t}];return r`<ha-form
      .hass=${this.hass}
      .data=${{...zi,...this._config}}
      .schema=${s}
      .computeLabel=${i=>e(`ed_${i.name}`)}
      .computeHelper=${i=>i.name==="entity"?e("ed_entity_help"):void 0}
      @value-changed=${this._changed}
    ></ha-form>`}_changed(e){e.stopPropagation();let t={...this._config,...e.detail.value};for(let[s,i]of Object.entries(t))(i===""||i===null||i===void 0||zi[s]===i)&&delete t[s];this._config.type&&(t.type=this._config.type),this._config=t,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:t},bubbles:!0,composed:!0}))}};c([b({attribute:!1})],dt.prototype,"hass",2),c([g()],dt.prototype,"_config",2);customElements.get("cloudless-mixtape-card-editor")||customElements.define("cloudless-mixtape-card-editor",dt);var aa={size:"large"},pt=class extends E{constructor(){super(...arguments);this.narrow=!1}static{this.styles=L`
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
  `}render(){return r`<div class="page">
      ${this.narrow?r`<div class="bar"><ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button><span>Mixtape</span></div>`:r`<span></span>`}
      <cloudless-mixtape-player dialog page .hass=${this.hass} .config=${aa}></cloudless-mixtape-player>
    </div>`}};c([b({attribute:!1})],pt.prototype,"hass",2),c([b({type:Boolean})],pt.prototype,"narrow",2);customElements.get("cloudless-mixtape-panel")||customElements.define("cloudless-mixtape-panel",pt);window.customCards=window.customCards??[];window.customCards.some(d=>d.type==="cloudless-mixtape-card")||window.customCards.push({type:"cloudless-mixtape-card",name:"Cloudless Mixtape",description:"Player for Music Assistant with ratings and Rotation",preview:!0,documentationURL:"https://github.com/MadisonMedia/cloudless-mixtape"});
