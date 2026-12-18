'use client';

import { useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react';
import { useFieldArray, type UseFormReturn } from 'react-hook-form';
import { v4 as uuidv4 } from 'uuid';
import styles from '@/styles/app/admin/management/Admin.module.scss';
import { parseListText } from '@/utils/parseListText';
import type { JobFormValues } from './JobPostingsManagement';

type ListFieldName = 'responsibilities' | 'requirements';

interface BulkListFieldProps {
  form: UseFormReturn<JobFormValues>;
  name: ListFieldName;
  label: string;
  /** Singular label used for placeholders, buttons and validation, e.g. "Responsibility". */
  itemLabel: string;
}

const toItems = (values: string[]) => values.map((value) => ({ id: uuidv4(), value }));

/**
 * A list of text inputs for responsibilities or requirements that also supports:
 *  - pasting a list (one per line) into any input, which adds one item per line
 *  - Enter to add a new item below, Backspace in an empty item to remove it
 *  - a "Paste multiple" panel to add many items at once
 */
const BulkListField = ({ form, name, label, itemLabel }: BulkListFieldProps) => {
  const { control, register, getValues, setValue } = form;
  const { fields, append, insert, remove, replace } = useFieldArray({ control, name });

  const listRef = useRef<HTMLDivElement>(null);
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState('');

  const bulkItems = parseListText(bulkText);

  const focusItem = (index: number) => {
    // Wait for React to re-render the list after a remove before focusing.
    requestAnimationFrame(() => {
      const inputs = listRef.current?.querySelectorAll<HTMLInputElement>('input');
      const input = inputs?.[index];
      if (!input) return;
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    });
  };

  const handlePaste = (index: number) => (e: ClipboardEvent<HTMLInputElement>) => {
    const items = parseListText(e.clipboardData.getData('text/plain'));
    // A single line is pasted normally, at the cursor.
    if (items.length <= 1) return;

    e.preventDefault();
    const currentValue = getValues(`${name}.${index}.value`).trim();
    const lastIndex = currentValue === '' ? index + items.length - 1 : index + items.length;

    if (currentValue === '') {
      // Fill the empty input with the first line and add the rest below it.
      setValue(`${name}.${index}.value`, items[0], { shouldDirty: true });
      insert(index + 1, toItems(items.slice(1)), { focusName: `${name}.${lastIndex}.value` });
    } else {
      // Keep what's already typed and add every pasted line below it.
      insert(index + 1, toItems(items), { focusName: `${name}.${lastIndex}.value` });
    }
  };

  const handleKeyDown = (index: number) => (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    const value = e.currentTarget.value;

    if (e.key === 'Enter') {
      // Stop Enter from submitting the form; add a new item below instead.
      e.preventDefault();
      if (value.trim() === '') return;
      insert(index + 1, { id: uuidv4(), value: '' });
      return;
    }

    if (e.key === 'Backspace' && value === '' && fields.length > 1) {
      e.preventDefault();
      remove(index);
      focusItem(Math.max(index - 1, 0));
    }
  };

  const handleBulkAdd = () => {
    if (bulkItems.length === 0) return;
    // Drop empty inputs, keep the filled ones, then add the new items after them.
    const existing = getValues(name)
      .map((item) => item.value.trim())
      .filter((value) => value !== '');
    replace(toItems([...existing, ...bulkItems]));
    setBulkText('');
    setIsBulkOpen(false);
  };

  const closeBulk = () => {
    setBulkText('');
    setIsBulkOpen(false);
  };

  return (
    <div className={styles.formGroup}>
      <label>{label}:</label>
      <p className={styles.listHint}>
        Tip: paste a list (one item per line) into any box to add them all at once. Bullets and
        numbering are removed automatically. Press Enter to add another item.
      </p>

      <div ref={listRef}>
        {fields.map((field, index) => (
          <div key={field.id} className={styles.dynamicField}>
            <input
              type="text"
              {...register(`${name}.${index}.value` as const, {
                required: `${itemLabel} is required`,
              })}
              placeholder={
                index === 0 && fields.length === 1
                  ? `${itemLabel} 1, or paste a list`
                  : `${itemLabel} ${index + 1}`
              }
              onPaste={handlePaste(index)}
              onKeyDown={handleKeyDown(index)}
              required
            />
            <button type="button" onClick={() => remove(index)} className={styles.removeButton}>
              Remove
            </button>
          </div>
        ))}
      </div>

      {isBulkOpen && (
        <div className={styles.bulkPanel}>
          <textarea
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            placeholder={`Paste or type one ${itemLabel.toLowerCase()} per line`}
            rows={6}
            autoFocus
          />
          <div className={styles.bulkActions}>
            <span className={styles.listHint}>
              {bulkItems.length === 0
                ? 'No items yet'
                : `${bulkItems.length} item${bulkItems.length === 1 ? '' : 's'} will be added`}
            </span>
            <button type="button" onClick={closeBulk} className={styles.secondaryButton}>
              Cancel
            </button>
            <button
              type="button"
              onClick={handleBulkAdd}
              className={styles.addButton}
              disabled={bulkItems.length === 0}
            >
              Add all
            </button>
          </div>
        </div>
      )}

      <div className={styles.listActions}>
        <button
          type="button"
          onClick={() => append({ id: uuidv4(), value: '' })}
          className={styles.addButton}
        >
          Add {itemLabel}
        </button>
        {!isBulkOpen && (
          <button
            type="button"
            onClick={() => setIsBulkOpen(true)}
            className={styles.secondaryButton}
          >
            Paste multiple
          </button>
        )}
      </div>
    </div>
  );
};

export default BulkListField;
