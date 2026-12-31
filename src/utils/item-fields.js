import { html } from "lit";
import { secondsChange } from "./seconds-field.js";
import { SmartEditorBase } from "./smart-editor.js";
import { t } from "./i18n.js";

/**
 * The page of an item in a list, with the same fields as the editor of a card.
 * `fields(form, page)` gives the fields.
 */
class MateriaItemFields extends SmartEditorBase {
  static properties = {
    item: { attribute: false },
    fields: { attribute: false },
    toForm: { attribute: false },
    fromForm: { attribute: false },
  };

  willUpdate(changed) {
    super.willUpdate?.(changed);
    if (changed.has("item")) this.setConfig(this.item ?? {});
  }

  _formData() {
    return this.toForm ? this.toForm(this._config, this) : this._config;
  }

  get _sections() {
    return [{ title: "e_content", fields: this.fields(this._formData(), this).map((field) => ({ ...field, top: true })) }];
  }

  _setField(name, value) {
    if (!this.fromForm) return super._setField(...(secondsChange(name, value) ?? [name, value]));
    this._commit(this.fromForm(this._config, { ...this._formData(), [name]: value }, this));
  }
}

customElements.define("materia-item-fields", MateriaItemFields);

/** The `itemBody` of a list. `toForm` and `fromForm` also get the page. */
export const itemFields = (editor, { fields, toForm, fromForm }) => (item, update) => html`<materia-item-fields
  .hass=${editor.hass}
  .lovelace=${editor.lovelace}
  .item=${item}
  .fields=${fields}
  .toForm=${toForm}
  .fromForm=${fromForm}
  @config-changed=${(e) => {
    e.stopPropagation();
    update(e.detail.config);
  }}
></materia-item-fields>`;

/** A line of help below a field that does not show its own. */
export const noteField = (editor, text) => ({ name: text, render: () => html`<div class="field-helper" style="margin-top:0">${t(text, editor.hass)}</div>` });
