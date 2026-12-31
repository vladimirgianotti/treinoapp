// Backup semanal do app Meu Treino no Google Drive.
// Troque a SENHA abaixo por uma palavra sua e use a mesma no app.
const SENHA = 'troque-esta-senha';
const PASTA = 'TreinoApp Backups';
const GUARDAR = 12; // quantos backups guardar por perfil

function doPost(e) {
  const b = JSON.parse(e.postData.contents);
  if (b.senha !== SENHA) return resp({ ok: false, erro: 'senha' });
  const perfil = nomePerfil(b.perfil);
  const dia = Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'yyyy-MM-dd');
  const nome = 'treinoapp-' + perfil + '-' + dia + '.json';
  const p = pasta();
  const ig = p.getFilesByName(nome);
  while (ig.hasNext()) ig.next().setTrashed(true);
  p.createFile(nome, JSON.stringify(b.dados), 'application/json');
  arquivos(p, perfil).slice(GUARDAR).forEach(f => f.setTrashed(true));
  return resp({ ok: true, arquivo: nome });
}

function doGet(e) {
  if ((e.parameter.senha || '') !== SENHA) return resp({ ok: false, erro: 'senha' });
  const fs = arquivos(pasta(), nomePerfil(e.parameter.perfil));
  if (!fs.length) return resp({ ok: false, erro: 'vazio' });
  return resp({ ok: true, arquivo: fs[0].getName(), dados: JSON.parse(fs[0].getBlob().getDataAsString()) });
}

function nomePerfil(s) {
  return String(s || 'perfil').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'perfil';
}
function pasta() {
  const it = DriveApp.getFoldersByName(PASTA);
  return it.hasNext() ? it.next() : DriveApp.createFolder(PASTA);
}
function arquivos(p, perfil) {
  const pre = 'treinoapp-' + perfil + '-', fs = [], it = p.getFiles();
  while (it.hasNext()) { const f = it.next(); if (f.getName().indexOf(pre) === 0) fs.push(f); }
  return fs.sort((a, b) => b.getName().localeCompare(a.getName()));
}
function resp(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
