(() => {
  const form = document.getElementById("movement-form");
  const data = JSON.parse(document.getElementById("movement-metadata").textContent);
  const field = name => form.elements.namedItem(name);
  const byKind = {intake:["sowing","target","moisture","ticket"],transfer:["source","target"],dispatch:["source","contract","customer","ticket"],consumption:["source","recipient"],opening:["target","commodity"]};
  const number = kg => (kg/1000).toLocaleString("cs-CZ",{minimumFractionDigits:3,maximumFractionDigits:3});
  const searches = {};
  ["sowing","source","target","contract"].forEach(name => {
    const select=field(name), search=document.createElement("input");
    search.type="search";search.className="select-search";
    search.placeholder=name==="sowing"?"Hledat místní název nebo ID DPB":name==="contract"?"Hledat kontrakt":"Hledat halu nebo hromadu";
    search.setAttribute("aria-label",search.placeholder);select.before(search);searches[name]=search;
    search.addEventListener("input",update);
    search.addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();select.focus();}});
  });
  function filterOptions(name,predicate) {
    const select=field(name),query=(searches[name]?.value||"").toLocaleLowerCase("cs");
    let selectedAllowed=true;
    Array.from(select.options).forEach(option=>{
      const allowed=!option.value||predicate(option.value);
      option.disabled=!allowed;option.hidden=!allowed||(!!query&&!!option.value&&!option.text.toLocaleLowerCase("cs").includes(query)&&!option.selected);
      if(option.selected&&!allowed)selectedAllowed=false;
    });
    if(!selectedAllowed)select.value="";
  }
  function update() {
    const kind=field("kind").value;
    const relevant=[...(byKind[kind]||[]),"kind","happened_at","weight","note"];
    if(field("replaces").value)relevant.push("reason");
    document.querySelectorAll("[data-field]").forEach(wrapper=>{
      const show=relevant.includes(wrapper.dataset.field);wrapper.hidden=!show;
      wrapper.querySelectorAll("input,select,textarea").forEach(control=>{control.disabled=!show;});
    });
    const source=data.piles[field("source").value];
    const crop=kind==="intake"?data.sowings[field("sowing").value]:kind==="opening"?field("commodity").value:source?.commodity;
    filterOptions("sowing",()=>true);filterOptions("source",()=>true);
    filterOptions("target",id=>(kind!=="transfer"||id!==field("source").value)&&(!data.piles[id]?.kg||!crop||String(data.piles[id].commodity)===String(crop)));
    filterOptions("contract",id=>!crop||String(data.contracts[id]?.commodity)===String(crop));
    const contract=kind==="dispatch"?data.contracts[field("contract").value]:null;
    if(contract)field("customer").value=String(contract.customer);
    let info=crop?`Komodita: ${data.commodities[crop]||"—"}`:"Vyberte osev nebo zdrojovou hromadu.";
    if(source&&["transfer","dispatch","consumption"].includes(kind))info+=` · Aktuální stav: ${number(source.kg)} t`;
    if(contract){info+=` · Na kontrakt zbývá ${number(contract.left)} t`;if(Number(field("weight").value.replace(/\s/g,"").replace(",","."))*1000>contract.left)info+=" · Pozor: expedice překročí sjednané množství.";}
    document.getElementById("stock-info").textContent=info;
    document.querySelectorAll("[data-intake]").forEach(button=>{button.hidden=kind!=="intake"||!!field("replaces").value;});
  }
  form.addEventListener("change",update);field("weight").addEventListener("input",update);
  form.addEventListener("submit",()=>{setTimeout(()=>form.querySelectorAll("button[type=submit]").forEach(button=>{button.disabled=true;}),0);});
  window.addEventListener("pageshow",()=>form.querySelectorAll("button[type=submit]").forEach(button=>{button.disabled=false;}));
  update();if(form.dataset.repeat)field("weight").focus();
})();
