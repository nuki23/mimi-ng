// Solo la API pública: MimiSelectOutlet es interno (se queda en './select'). La lista es la de
// option-list (MimiOptionList).
export {
  type MimiOption,
  type MimiOptionGroup,
  MimiSelect,
  type MimiSelectFilter,
  MimiSelectHighlight,
  MimiSelectImports,
  MimiSelectOption,
  type MimiSelectOptionContext,
} from './select';
export * from './select-texts';
