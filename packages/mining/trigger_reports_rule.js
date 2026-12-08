// A dashed rule: PROSPECT REPORTS, MINE LIST, WAREHOUSE LIST and RIFT COMMODITIES each use
// one to open their rows and one to end them. Only while one is being read.
if (client.loom && client.loom.mining) {
  var miR = client.loom.mining;
  if (miR.rep) miR.repRule();
  else if (miR.mlist) miR.listRule();
  else if (miR.wlist) miR.whRule();
  else if (miR.rreading && Object.keys(miR.rreading.got).length) miR.riftEnd();
}
