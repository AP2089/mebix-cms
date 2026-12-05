export function useProductHeaderActions() {
  const active = useState('product-header-actions-active', () => false)
  const saving = useState('product-header-actions-saving', () => false)
  const disabled = useState('product-header-actions-disabled', () => true)
  const label = useState('product-header-actions-label', () => 'Сохранить')

  function activate(opts?: { label?: string }) {
    active.value = true
    if (opts?.label) label.value = opts.label
  }

  function deactivate() {
    active.value = false
    saving.value = false
    disabled.value = true
  }

  return { active, saving, disabled, label, activate, deactivate }
}
