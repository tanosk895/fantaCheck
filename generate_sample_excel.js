const fs = require('fs');
const path = require('path');
const XLSX = require('./lib/xlsx.full.min.js');

const samplePlayers = [
  // Portieri
  { Nome: "Sommer Yann", Ruolo: "P", Squadra: "Inter", Quotazione: 18 },
  { Nome: "Maignan Mike", Ruolo: "P", Squadra: "Milan", Quotazione: 17 },
  { Nome: "Di Gregorio Michele", Ruolo: "P", Squadra: "Juventus", Quotazione: 16 },
  { Nome: "Svilar Mile", Ruolo: "P", Squadra: "Roma", Quotazione: 15 },
  { Nome: "Meret Alex", Ruolo: "P", Squadra: "Napoli", Quotazione: 14 },
  { Nome: "Carnesecchi Marco", Ruolo: "P", Squadra: "Atalanta", Quotazione: 13 },

  // Difensori
  { Nome: "Dimarco Federico", Ruolo: "D", Squadra: "Inter", Quotazione: 22 },
  { Nome: "Theo Hernandez", Ruolo: "D", Squadra: "Milan", Quotazione: 21 },
  { Nome: "Bremer Gleison", Ruolo: "D", Squadra: "Juventus", Quotazione: 20 },
  { Nome: "Bastoni Alessandro", Ruolo: "D", Squadra: "Inter", Quotazione: 19 },
  { Nome: "Dumfries Denzel", Ruolo: "D", Squadra: "Inter", Quotazione: 16 },
  { Nome: "Bellanova Raoul", Ruolo: "D", Squadra: "Atalanta", Quotazione: 15 },
  { Nome: "Buongiorno Alessandro", Ruolo: "D", Squadra: "Napoli", Quotazione: 16 },
  { Nome: "Rrahmani Amir", Ruolo: "D", Squadra: "Napoli", Quotazione: 14 },
  { Nome: "Mancini Gianluca", Ruolo: "D", Squadra: "Roma", Quotazione: 13 },
  { Nome: "Gatti Federico", Ruolo: "D", Squadra: "Juventus", Quotazione: 12 },

  // Centrocampisti
  { Nome: "Barella Nicolo", Ruolo: "C", Squadra: "Inter", Quotazione: 24 },
  { Nome: "Pulisic Christian", Ruolo: "C", Squadra: "Milan", Quotazione: 28 },
  { Nome: "Koopmeiners Teun", Ruolo: "C", Squadra: "Juventus", Quotazione: 27 },
  { Nome: "Calhanoglu Hakan", Ruolo: "C", Squadra: "Inter", Quotazione: 26 },
  { Nome: "Zaccagni Mattia", Ruolo: "C", Squadra: "Lazio", Quotazione: 25 },
  { Nome: "Orsolini Riccardo", Ruolo: "C", Squadra: "Bologna", Quotazione: 23 },
  { Nome: "McTominay Scott", Ruolo: "C", Squadra: "Napoli", Quotazione: 22 },
  { Nome: "Conceicao Francisco", Ruolo: "C", Squadra: "Juventus", Quotazione: 20 },
  { Nome: "Pellegrini Lorenzo", Ruolo: "C", Squadra: "Roma", Quotazione: 19 },
  { Nome: "Frattesi Davide", Ruolo: "C", Squadra: "Inter", Quotazione: 18 },

  // Attaccanti
  { Nome: "Lautaro Martinez", Ruolo: "A", Squadra: "Inter", Quotazione: 38 },
  { Nome: "Vlahovic Dusan", Ruolo: "A", Squadra: "Juventus", Quotazione: 36 },
  { Nome: "Kvaratskhelia Khvicha", Ruolo: "A", Squadra: "Napoli", Quotazione: 35 },
  { Nome: "Thuram Marcus", Ruolo: "A", Squadra: "Inter", Quotazione: 34 },
  { Nome: "Retegui Mateo", Ruolo: "A", Squadra: "Atalanta", Quotazione: 33 },
  { Nome: "Lukaku Romelu", Ruolo: "A", Squadra: "Napoli", Quotazione: 35 },
  { Nome: "Dybala Paulo", Ruolo: "A", Squadra: "Roma", Quotazione: 30 },
  { Nome: "Leao Rafael", Ruolo: "A", Squadra: "Milan", Quotazione: 32 },
  { Nome: "Castellanos Valentin", Ruolo: "A", Squadra: "Lazio", Quotazione: 26 },
  { Nome: "Kean Moise", Ruolo: "A", Squadra: "Fiorentina", Quotazione: 25 },
  { Nome: "Dovbyk Artem", Ruolo: "A", Squadra: "Roma", Quotazione: 29 },
  { Nome: "Gimenez Santiago", Ruolo: "A", Squadra: "Milan", Quotazione: 27 }
];

const worksheet = XLSX.utils.json_to_sheet(samplePlayers);
const workbook = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(workbook, worksheet, "Listone Fantacalcio");

const buf = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
const outputPath = path.join(__dirname, "listone_fantacalcio_esempio.xlsx");
fs.writeFileSync(outputPath, buf);
console.log("File Excel di esempio creato in:", outputPath);
