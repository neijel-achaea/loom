// onGMCP: the prompt (Char.Vitals): its health at once, the rest after the
// packet's own lines; Char.Status for the class and race you wade as.
if (args.gmcp_method == "Char.Vitals") {
  if (!client.loom || !client.loom.ripples || !client.loom.ripples.prompt) run_function("ripples_setup", [], "ripples");
  var rgV = (args.gmcp_args && typeof args.gmcp_args == "object") ? args.gmcp_args : {};
  if (client.loom.ripples.run) client.loom.ripples.vitals(rgV);
  setTimeout(client.loom.ripples.prompt, 0);
}
if (args.gmcp_method == "Char.Status") {
  if (!client.loom || !client.loom.ripples || !client.loom.ripples.status) run_function("ripples_setup", [], "ripples");
  var rgS = args.gmcp_args;
  if (typeof rgS === "string") { try { rgS = JSON.parse(rgS); } catch (e) { rgS = null; } }
  if (rgS && typeof rgS == "object") client.loom.ripples.status(rgS);
}
