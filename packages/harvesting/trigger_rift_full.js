// INR of a plant whose rift slot is full: nothing was stored, so the
// next store line isn't this plant's.
if (client.loom && client.loom.harvesting) client.loom.harvesting.inrFor = null;
