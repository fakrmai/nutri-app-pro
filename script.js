// 🔥 IMPORTS FIREBASE
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";

import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  where,
  deleteDoc,
  doc
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";


// 🔥 CONFIG
const firebaseConfig = {
  apiKey: "AIzaSyBGVF3wrlAh-jF6DjsxvH5zHobq07CKwu0",
  authDomain: "nutri-app-krmai.firebaseapp.com",
  projectId: "nutri-app-krmai",
  storageBucket: "nutri-app-krmai.firebasestorage.app",
  messagingSenderId: "739633091709",
  appId: "1:739633091709:web:ee308bca02572f4980cd14"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth();
const db = getFirestore();

let usuarioActual = null;
let ultimoResultado = "";


// 🔐 LOGIN
window.login = async function () {
  let email = document.getElementById("user").value;
  let pass = document.getElementById("pass").value;

  try {
    await signInWithEmailAndPassword(auth, email, pass);
  } catch (e) {
    alert(e.message);
  }
};

// 📝 REGISTRO
window.registrar = async function () {
  let email = document.getElementById("user").value;
  let pass = document.getElementById("pass").value;

  try {
    await createUserWithEmailAndPassword(auth, email, pass);
    alert("Usuario creado");
  } catch (e) {
    alert(e.message);
  }
};


// 🔥 AUTO LOGIN
onAuthStateChanged(auth, (user) => {
  if (user) {
    usuarioActual = user.uid;
    iniciarApp();
  }
});

function iniciarApp() {
  document.getElementById("login").style.display = "none";
  document.getElementById("app").style.display = "block";

  document.getElementById("usuarioTexto").innerText =
    "Sesión: " + auth.currentUser.email;

  cargarPacientes();
}


// 🔓 LOGOUT
window.logout = function () {
  signOut(auth);
  location.reload();
};


// 🧠 CALCULAR COMPLETO
window.calcular = function () {
  let nombre = document.getElementById("nombre").value;
  let peso = document.getElementById("peso").value;
  let altura = document.getElementById("altura").value;
  let edad = document.getElementById("edad").value;
  let sexo = document.getElementById("sexo").value;

  let s = sexo === "hombre" ? 5 : -161;

  let tmb = (10 * peso) + (6.25 * altura) - (5 * edad) + s;
  let objetivo = document.getElementById("objetivo").value;

let calorias = tmb * 1.5;

if (objetivo === "bajar" || objetivo === "deficit") {
  calorias *= 0.8; // déficit
}

if (objetivo === "subir" || objetivo === "masa") {
  calorias *= 1.2; // superávit
}

  let proteinas = (calorias * 0.30) / 4;
  let carbs = (calorias * 0.40) / 4;
  let grasas = (calorias * 0.30) / 9;

  let verduras = Math.round(carbs / 20);
  let frutas = Math.round(carbs / 25);
  let cereales = Math.round(carbs / 15);
  let leguminosas = Math.round(proteinas / 8);
  let proteinaAnimal = Math.round(proteinas / 7);
  let grasasEq = Math.round(grasas / 5);

  let enfermedades = Array.from(document.querySelectorAll('input[type=checkbox]:checked'))
  .map(cb => cb.value);

let dieta = generarDieta(proteinas, carbs, grasas, enfermedades, objetivo);

  let texto =
    "Paciente: " + nombre + "\n\n" +
    "Calorías: " + Math.round(calorias) + " kcal\n" +
    "Proteínas: " + Math.round(proteinas) + " g\n" +
    "Carbohidratos: " + Math.round(carbs) + " g\n" +
    "Grasas: " + Math.round(grasas) + " g\n\n" +

    "CUADRO DIETOSINTÉTICO:\n" +
    "Verduras: " + verduras + "\n" +
    "Frutas: " + frutas + "\n" +
    "Cereales: " + cereales + "\n" +
    "Leguminosas: " + leguminosas + "\n" +
    "Proteína animal: " + proteinaAnimal + "\n" +
    "Grasas: " + grasasEq + "\n\n" +

    "DIETA:\n" + dieta;

  document.getElementById("resultado").innerText = texto;
  ultimoResultado = texto;

  return texto;
};


// 🍽️ DIETA
function generarDieta(proteinas, carbs, grasas, condiciones = [], objetivo = "mantener") {

  // 🔥 AJUSTES
  if (condiciones.includes("diabetes")) {
    carbs *= 0.75;
  }

  if (objetivo === "bajar") {
    carbs *= 0.85;
    grasas *= 0.9;
  }

  if (objetivo === "deficit") {
    carbs *= 0.7;
    grasas *= 0.8;
  }

  if (objetivo === "masa") {
    proteinas *= 1.2;
  }

  // 🔥 TIPO DIETA
  let tipoDieta = "normal";

  if (objetivo === "bajar" || objetivo === "deficit") {
    tipoDieta = "definicion";
  }

  if (objetivo === "subir" || objetivo === "masa") {
    tipoDieta = "volumen";
  }

  // 🔥 FACTOR PORCIÓN
  let factor = 1;
  if (tipoDieta === "definicion") factor = 0.8;
  if (tipoDieta === "volumen") factor = 1.3;

  // 🔥 LISTAS
  let proteDesayuno = [];
  let proteComida = [];
  let proteCena = [];

  let carbsDesayuno = [];
  let carbsComida = [];
  let carbsCena = [];

  // 🔻 DEFINICIÓN (DIFERENCIA REAL)
  if (tipoDieta === "definicion") {

    if (objetivo === "deficit") {
      proteDesayuno = ["claras de huevo"];
      proteComida = ["pollo (150g)", "atún"];
      proteCena = ["atún"];

      carbsDesayuno = ["avena"];
      carbsComida = ["arroz"];
      carbsCena = ["tortillas"];
    } else {
      // bajar peso normal
      proteDesayuno = ["huevo", "claras de huevo"];
      proteComida = ["pollo (150g)", "atún"];
      proteCena = ["atún", "huevo"];

      carbsDesayuno = ["avena", "tortillas"];
      carbsComida = ["arroz", "tortillas"];
      carbsCena = ["tortillas", "pan"];
    }
  }

  // 🔺 VOLUMEN
  if (tipoDieta === "volumen") {
    proteDesayuno = ["huevo entero", "yogurt griego"];
    proteComida = ["pollo (200g)", "carne"];
    proteCena = ["atún", "huevo"];

    carbsDesayuno = ["avena", "pan"];
    carbsComida = ["arroz (1 taza)", "pasta", "papas"];
    carbsCena = ["arroz", "pan"];
  }

  // ⚖️ NORMAL
  if (tipoDieta === "normal") {
    proteDesayuno = ["huevo", "yogurt griego"];
    proteComida = ["pollo (150g)", "atún"];
    proteCena = ["huevo", "atún"];

    carbsDesayuno = ["avena", "pan"];
    carbsComida = ["arroz", "tortillas"];
    carbsCena = ["tortillas", "pan"];
  }

  function random(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  // 🔥 PORCIONES
  let huevos = Math.min(4, Math.round((proteinas / 40) * factor));

  // 🔥 GRASAS EXTRA
  let extra = "";
  if (tipoDieta === "volumen") {
    extra = "- aguacate o nueces\n";
  }

  // 🔥 DESAYUNO
  let proteD = random(proteDesayuno);

  if (!proteD) proteD = "huevo";

  // evitar repetición tonta en definición
  if (proteD === "huevo" && tipoDieta === "definicion") {
    proteD = "claras de huevo";
  }

  if (tipoDieta === "volumen" && !proteD.includes("huevo")) {
    proteD = "huevo entero";
  }

  if (proteD.includes("huevo")) {
    proteD += ` (${huevos} piezas)`;
  }

  let desayuno = `
- ${proteD}
- ${random(carbsDesayuno)}
- ${condiciones.includes("lactosa") ? "leche vegetal" : "leche normal"}
`;

  // 🔥 COMIDA
  let proteC = random(proteComida);

  if (tipoDieta === "volumen") {
    proteC += " + extra proteína";
  }

  let comida = `
- ${proteC}
- ${random(carbsComida)}
${extra}- verduras
`;

  // 🔥 CENA
  let cena = `
- ${random(proteCena)}
- ${random(carbsCena)}
${tipoDieta === "volumen" ? "- aguacate o nueces\n" : ""}- ensalada
`;

  return `
DESAYUNO:
${desayuno}

COMIDA:
${comida}

CENA:
${cena}
`;
}


// 📄 PDF
window.descargarPDF = function () {
  if (!ultimoResultado) {
    alert("Primero calcula");
    return;
  }

  const { jsPDF } = window.jspdf;
  let doc = new jsPDF();

  let texto = doc.splitTextToSize(ultimoResultado, 180);
  doc.text(texto, 10, 10);

  doc.save("dieta.pdf");
};


// 💾 GUARDAR PACIENTE
window.guardarPaciente = async function () {
  let nombre = document.getElementById("nombre").value;
  let resultado = calcular();

  let peso = document.getElementById("peso").value;
let altura = document.getElementById("altura").value;
let edad = document.getElementById("edad").value;
let notas = document.getElementById("notas").value;

await addDoc(collection(db, "pacientes"), {
  nombre,
  resultado,
  peso,
  altura,
  edad,
  notas,
  user: usuarioActual,
  fecha: new Date().toLocaleDateString()
});

  cargarPacientes();
};


// 📥 CARGAR PACIENTES
let historialGlobal = [];

async function cargarPacientes() {
  let contenedor = document.getElementById("listaPacientes");
  contenedor.innerHTML = "";

  historialGlobal = [];

  let q = query(
    collection(db, "pacientes"),
    where("user", "==", usuarioActual)
  );

  let snapshot = await getDocs(q);

  snapshot.forEach(docu => {
    let data = docu.data();
    historialGlobal.push(data);

    contenedor.innerHTML += `
      <div class="paciente">
        <strong>${data.nombre}</strong><br>
        <small>${data.fecha || "Sin fecha"}</small><br>

        <button onclick='verPacienteCompleto(${JSON.stringify(data)})'>
          Ver
        </button>

        <button onclick='verGrafica("${data.nombre}")'>
          Ver progreso
        </button>

        <button onclick='eliminarPaciente("${docu.id}")' style="background:red;">
          Eliminar
        </button>
      </div>
    `;
  });

  actualizarDashboard(historialGlobal);
}

// 👁️ VER PACIENTE
window.verPaciente = function(resultado) {
  document.getElementById("resultado").innerText = resultado;
};


// ❌ ELIMINAR PACIENTE
window.eliminarPaciente = async function(id) {
  if (confirm("¿Eliminar paciente?")) {
    await deleteDoc(doc(db, "pacientes", id));
    cargarPacientes();
  }
};
function actualizarDashboard(pacientes) {
  let total = pacientes.length;

  let hoy = new Date().toLocaleDateString();
  let hoyCount = 0;

  let sumaCalorias = 0;
  let contadorCalorias = 0;

  pacientes.forEach(p => {
    if (p.fecha === hoy) hoyCount++;

    let match = p.resultado.match(/Calorías: (\d+)/);
    if (match) {
      sumaCalorias += parseInt(match[1]);
      contadorCalorias++;
    }
  });

  let promedio = contadorCalorias
    ? Math.round(sumaCalorias / contadorCalorias)
    : 0;

  document.getElementById("totalPacientes").innerText = total;
  document.getElementById("pacientesHoy").innerText = hoyCount;
  document.getElementById("promedioCalorias").innerText = promedio;
}
window.verPacienteCompleto = function(data) {
  let texto =
    "PACIENTE: " + data.nombre + "\n\n" +
    "Edad: " + data.edad + "\n" +
    "Peso: " + data.peso + " kg\n" +
    "Altura: " + data.altura + " cm\n\n" +
    "NOTAS:\n" + (data.notas || "Ninguna") + "\n\n\n" +
    data.resultado;

  document.getElementById("resultado").innerText = texto;
};
let chart = null;

window.verGrafica = function(nombrePaciente) {

  let datosPaciente = historialGlobal.filter(p => p.nombre === nombrePaciente);

  let fechas = datosPaciente.map(p => p.fecha);
  let pesos = datosPaciente.map(p => parseFloat(p.peso));

  let ctx = document.getElementById("graficaPeso").getContext("2d");

  if (chart) {
    chart.destroy();
  }

  chart = new Chart(ctx, {
    type: "line",
    data: {
      labels: fechas,
      datasets: [{
        label: "Peso (kg)",
        data: pesos,
        borderWidth: 2,
        tension: 0.3
      }]
    }
  });
};