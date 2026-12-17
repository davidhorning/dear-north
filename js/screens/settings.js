import { h, backButton, modal } from "../ui.js";
import { VERSION } from "../state.js";

export function mount(ctx, arg) {
  const { state } = ctx;
  const from = (arg && arg.from) || "title";
  const el = h("section", { class: "screen settings", "data-screen": "settings" });
  const row = (label, key) => {
    const b = h("button", { class: "toggle", type: "button", role: "switch", "data-setting": key, onClick: () => { ctx.setSetting(key, !state.settings[key]); sync(); } });
    const sync = () => { b.setAttribute("aria-checked", String(!!state.settings[key])); b.textContent = state.settings[key] ? "On" : "Off"; b.classList.toggle("on", !!state.settings[key]); };
    sync();
    return h("div", { class: "row" }, h("span", {}, label), b);
  };
  const reset = () => modal({
    title: "Reset progress?", text: "All days and scrapbook letters will be erased.",
    buttons: [{ label: "Cancel" }, { label: "Continue", primary: true, onClick: () => { modal({
      title: "Really reset?", text: "This cannot be undone.",
      buttons: [{ label: "Cancel" }, { label: "Erase everything", primary: true, onClick: () => { ctx.resetAll(); } }],
    }); } }],
  });
  el.append(
    h("div", { class: "topline" }, backButton("Back", () => ctx.go(from === "calendar" ? "calendar" : "title")), h("h2", {}, "Settings")),
    h("div", { class: "card settings-card" },
      row("Sound", "sound"), row("Music", "music"), row("Reduce motion", "reduceMotion"),
      h("button", { class: "btn danger", type: "button", "data-action": "reset", onClick: reset }, "Reset progress"),
      h("p", { class: "version" }, "Dear North v" + VERSION)));
  return { el };
}
