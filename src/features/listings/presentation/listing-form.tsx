import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/shared/presentation/components/app-button';
import { AppText } from '@/shared/presentation/components/app-text';
import { Highlight } from '@/shared/presentation/components/highlight';
import { ChoiceChips } from '@/shared/presentation/components/choice-chips';
import { KeyboardAwareForm } from '@/shared/presentation/components/keyboard-aware-form';
import { TextField } from '@/shared/presentation/components/text-field';
import { colors, screenPadding, spacing } from '@/shared/presentation/theme';

import type { PhotoInput } from '../application/ports';
import { CATEGORIES, CONDITIONS, UNITS } from '../domain/catalog';
import { InvalidListingError, type ListingDraft, type ListingIssues, type PhotoCountIssue } from '../domain/listing';
import { CATEGORY_LABELS, CONDITION_LABELS, LISTING_ISSUE_MESSAGES, PHOTO_ISSUE_MESSAGES, UNIT_LABELS } from './labels';
import { toListingDraft, type ListingFormValues } from './listing-form-values';
import { listingErrorMessage } from './listing-messages';
import { PhotoPickerField, type FormPhoto } from './photo-picker-field';

const CATEGORY_CHOICES = CATEGORIES.map((value) => ({ value, label: CATEGORY_LABELS[value] }));
const UNIT_CHOICES = UNITS.map((value) => ({ value, label: UNIT_LABELS[value] }));
const CONDITION_CHOICES = CONDITIONS.map((value) => ({ value, label: CONDITION_LABELS[value] }));

type ListingFormProps = {
  initialValues: ListingFormValues;
  initialPhotos: FormPhoto[];
  submitTitle: string;
  onSubmit: (draft: ListingDraft, photos: PhotoInput[]) => Promise<void>;
};

/** Shared by "new" and "edit": collects the values; the use case decides if they are valid. */
export function ListingForm({ initialValues, initialPhotos, submitTitle, onSubmit }: ListingFormProps) {
  const insets = useSafeAreaInsets();
  const [values, setValues] = useState(initialValues);
  const [photos, setPhotos] = useState(initialPhotos);
  const [issues, setIssues] = useState<ListingIssues>({});
  const [photoIssue, setPhotoIssue] = useState<PhotoCountIssue | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const setField = <Field extends keyof ListingFormValues>(field: Field) => (value: ListingFormValues[Field]) =>
    setValues((current) => ({ ...current, [field]: value }));
  const issueMessage = (field: keyof ListingIssues) => {
    const issue = issues[field];
    return issue ? LISTING_ISSUE_MESSAGES[issue] : undefined;
  };

  async function submit() {
    setIsSubmitting(true);
    setIssues({});
    setPhotoIssue(null);
    setError(null);
    try {
      await onSubmit(toListingDraft(values), photos.map(toPhotoInput));
    } catch (caught) {
      if (caught instanceof InvalidListingError) {
        setIssues(caught.issues);
        setPhotoIssue(caught.photoIssue);
        setError('Revisa los campos marcados.');
      } else {
        setError(listingErrorMessage(caught));
      }
      setIsSubmitting(false);
    }
  }

  const footer = (
    <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.sm }]}>
      {error ? <AppText variant="error">{error}</AppText> : null}
      <AppButton title={submitTitle} onPress={submit} isLoading={isSubmitting} />
    </View>
  );

  return (
    <KeyboardAwareForm footer={footer}>
      <Section title="Fotos" hint="Hasta 2. La primera es la que verán en el catálogo.">
        <PhotoPickerField photos={photos} onChange={setPhotos} error={photoIssue ? PHOTO_ISSUE_MESSAGES[photoIssue] : undefined} />
      </Section>

      <Section title="Material">
        <TextField label="Título" placeholder="Porcelanato 60x60 gris mate" value={values.title} onChangeText={setField('title')} error={issueMessage('title')} />
        <ChoiceChips label="Categoría" choices={CATEGORY_CHOICES} selected={values.category} onSelect={setField('category')} error={issueMessage('category')} wrap />
        <ChoiceChips label="Condición" choices={CONDITION_CHOICES} selected={values.condition} onSelect={setField('condition')} error={issueMessage('condition')} wrap />
        <TextField
          label="Descripción"
          placeholder="Marca, medidas, por qué sobró…"
          value={values.description}
          onChangeText={setField('description')}
          multiline
          style={styles.multiline}
          error={issueMessage('description')}
        />
      </Section>

      <Section title="Cantidad y precio">
        <View style={styles.pair}>
          <View style={styles.flex}>
            <TextField label="Cantidad" placeholder="8" value={values.quantity} onChangeText={setField('quantity')} keyboardType="decimal-pad" error={issueMessage('quantity')} />
          </View>
          <View style={styles.flex}>
            <TextField label="Precio (US$)" placeholder="120" value={values.priceUsd} onChangeText={setField('priceUsd')} keyboardType="decimal-pad" error={issueMessage('priceUsd')} />
          </View>
        </View>
        <ChoiceChips label="Unidad" choices={UNIT_CHOICES} selected={values.unit} onSelect={setField('unit')} error={issueMessage('unit')} wrap />
      </Section>

      <Section title="Dónde recogerlo">
        <TextField label="Ubicación" placeholder="Distrito, ciudad" value={values.location} onChangeText={setField('location')} error={issueMessage('location')} />
      </Section>
    </KeyboardAwareForm>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Highlight variant="heading" accessibilityRole="header">
          {title}
        </Highlight>
        {hint ? <AppText variant="caption">{hint}</AppText> : null}
      </View>
      {children}
    </View>
  );
}

function toPhotoInput(photo: FormPhoto): PhotoInput {
  return photo.kind === 'stored' ? { kind: 'stored', path: photo.path } : { kind: 'local', uri: photo.uri };
}

const styles = StyleSheet.create({
  section: { gap: spacing.md + 2 },
  sectionHeader: { gap: spacing.xs },
  pair: { flexDirection: 'row', gap: spacing.md },
  flex: { flex: 1 },
  multiline: { minHeight: 88, textAlignVertical: 'top' },
  footer: {
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.dark,
    paddingHorizontal: screenPadding,
    paddingTop: spacing.sm,
    gap: spacing.xs,
  },
});
