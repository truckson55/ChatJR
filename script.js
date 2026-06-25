/* ======================
   CHAT JR V4 FIXED CORE
====================== */

const chat = document.getElementById("chat");
const input = document.getElementById("msg");

/* ================= MENU ================= */

function startChat(){
    document.getElementById("menu").style.display="none";
    document.getElementById("app").classList.remove("hidden");
}

/* ================= MEMORY ================= */

let brain = JSON.parse(localStorage.getItem("brain")) || {
    "hello":["Hi!","Hello there!","Hey 👋"],
    "hi":["Hey!","Hi 😄"],
    "how are you":["I'm doing great!","All good here!"],
    "what is your name":["I'm Chat JR V4"],
    "thanks":["You're welcome!","No problem!"]
};

/* ================= CONTEXT ================= */

let context = JSON.parse(localStorage.getItem("context")) || [];
let lastSubject = null;

/* ================= SAVE ================= */

function save(){
    localStorage.setItem("brain",JSON.stringify(brain));
    localStorage.setItem("context",JSON.stringify(context.slice(-20)));
}

/* ================= UTIL ================= */

function scroll(){
    chat.scrollTop = chat.scrollHeight;
}

function getTime(){
    return new Date().toLocaleTimeString([],{
        hour:"2-digit",
        minute:"2-digit"
    });
}

/* ================= UI ================= */

function add(text,cls){
    let d=document.createElement("div");
    d.className=cls;
    d.innerHTML=text + `<div style="font-size:10px;opacity:0.6">${getTime()}</div>`;
    chat.appendChild(d);
    scroll();
    return d;
}

/* ================= SUBJECT TRACKING ================= */

function trackSubject(text){
    let cleaned=text
        .replace("what is ","")
        .replace("tell me about ","")
        .replace("who is ","")
        .trim();

    if(cleaned.length>0){
        lastSubject=cleaned;
    }
}

/* ================= INTENT DETECTION FIX ================= */

function isPureGreeting(msg){
    let g=["hello","hi","hey","yo","good morning","good evening"];
    return g.some(x => msg === x || msg.startsWith(x + " "));
}

function isStatusCheck(msg){
    let s=[
        "how are you",
        "how's it going",
        "how are things",
        "what's up",
        "sup"
    ];
    return s.some(x => msg.includes(x));
}

/* ================= CORE THINK ENGINE ================= */

function think(msg){

    msg = msg.toLowerCase();

    /* FOLLOW-UP MEMORY (it/that/they) */
    if(msg.includes("it") || msg.includes("that") || msg.includes("they")){
        if(lastSubject){
            return `You're referring to ${lastSubject}`;
        }
    }

    /* GREETING (ONLY PURE) */
    if(isPureGreeting(msg)){
        let replies=[
            "Hello! 👋",
            "Hi there!",
            "Hey! How can I help?",
            "Yo 😄",
            "Good to see you!"
        ];
        return replies[Math.floor(Math.random()*replies.length)];
    }

    /* STATUS CHECKS */
    if(isStatusCheck(msg)){
        let replies=[
            "I'm doing well — ready to help.",
            "All good here 👍 How about you?",
            "I'm running fine. What’s up?",
            "Doing great! What can I do for you?"
        ];
        return replies[Math.floor(Math.random()*replies.length)];
    }

    /* MEMORY */
    for(let k in brain){
        if(msg.includes(k)){
            let arr=brain[k];
            return arr[Math.floor(Math.random()*arr.length)];
        }
    }

    /* MATH */
    if(/^[0-9+\-*/(). ]+$/.test(msg)){
        try{return String(eval(msg));}catch{}
    }

    return null;
}

/* ================= WEB SEARCH ================= */

async function wiki(q){
    try{
        let r=await fetch("https://en.wikipedia.org/api/rest_v1/page/summary/"+encodeURIComponent(q));
        let d=await r.json();
        return d.extract||null;
    }catch{return null;}
}

async function ddg(q){
    try{
        let r=await fetch("https://api.duckduckgo.com/?q="+encodeURIComponent(q)+"&format=json");
        let d=await r.json();
        return d.AbstractText||null;
    }catch{return null;}
}

/* SMART FUSION SEARCH */

async function smartSearch(q){

    let w=await wiki(q);
    let d=await ddg(q);

    if(w && d){
        return w + "\n\nExtra info:\n" + d;
    }

    return w || d || null;
}

/* ================= MAIN CHAT ================= */

async function talk(){

    let text=input.value.trim();
    if(!text) return;

    input.value="";

    trackSubject(text);

    add(text,"user");

    context.push("User: "+text);

    let thinking=add("Thinking...","ai");

    await new Promise(r=>setTimeout(r,400));

    thinking.remove();

    let response=think(text);

    if(!response){
        response=await smartSearch(text);
    }

    if(!response){
        response="I don't know that yet.";
    }

    let bubble=add("", "ai");
    bubble.innerText=response;

    context.push("AI:"+response);

    save();
}

/* ================= ENTER KEY ================= */

input.addEventListener("keydown",e=>{
    if(e.key==="Enter") talk();
});

/* ================= SETTINGS ================= */

function toggleSettings(){
    let s=document.getElementById("settings");
    s.style.display=s.style.display==="block"?"none":"block";
}

/* ================= MEMORY SYSTEM ================= */

function saveMemory(){
    let k=document.getElementById("memKey").value.toLowerCase();
    let v=document.getElementById("memValues").value;
    if(!k||!v) return;

    brain[k]=v.split("|");
    save();
    refreshMemoryList();
}

function refreshMemoryList(){
    let d=document.getElementById("memoryList");
    d.innerHTML="";
    for(let k in brain){
        d.innerHTML+=`<div><b>${k}</b><br>${brain[k].join(" | ")}</div><br>`;
    }
}

function clearMemory(){
    brain={};
    localStorage.removeItem("brain");
    refreshMemoryList();
}

refreshMemoryList();