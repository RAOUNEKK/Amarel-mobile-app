import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, Switch, View } from 'react-native';
import Text from '../components/Text';
import * as ImagePicker from 'expo-image-picker';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Button from '../components/Button';
import ScreenHeader from '../components/ScreenHeader';
import TextField from '../components/TextField';
import { Chip } from '../components/ui';
import { useCatalog } from '../context/CatalogContext';
import { CATEGORIES } from '../config';
import { SAMPLE_PHOTO_PATHS, LOCAL_PHOTOS } from '../data/productImages';
import { createProduct, updateProduct } from '../services/productService';
import { uploadProductPhoto } from '../services/imageService';
import { ApiError } from '../services/api';
import { fonts, radius } from '../theme';
import { useSettings } from '../context/SettingsContext';
import { photoSource } from '../utils/images';

// Create or edit a product, like the owner dashboard form on the website.
export default function ProductFormScreen({ route, navigation }) {
  const { colors, t } = useSettings();
  const editing = route.params?.product ?? null;
  const insets = useSafeAreaInsets();
  const { refresh: refreshCatalog } = useCatalog();
  const [form, setForm] = useState(() => ({
    id: editing?.id,
    name: editing?.name ?? '',
    category: editing?.category ?? 'Furniture',
    price: editing ? String(editing.price) : '',
    stock: editing ? String(editing.stock) : '0',
    badge: editing?.badge ?? '',
    description: editing?.description ?? '',
    image: editing?.image ?? '',
    bestseller: !!editing?.bestseller,
  }));
  const [showSamples, setShowSamples] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const preview = photoSource(form.image);

  const pickPhoto = async () => {
    setError('');
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return setError(t('Allow access to your photos in the phone settings to add a picture.'));

    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1, allowsEditing: false });
    if (result.canceled || !result.assets?.length) return undefined;

    const asset = result.assets[0];
    setUploading(true);
    try {
      set({ image: await uploadProductPhoto(asset.uri, { width: asset.width, height: asset.height }) });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t('The photo could not be uploaded. Please try another one.'));
    } finally {
      setUploading(false);
    }
    return undefined;
  };

  const validate = () => {
    if (!form.name.trim()) return t('Please enter a name.');
    if (!form.description.trim()) return t('Please write a short description.');
    if (!form.image) return t('Please choose a photo.');
    const price = Number(form.price);
    if (form.price.trim() === '' || !Number.isFinite(price) || price < 0) return t('The price must be a number, 0 or more.');
    const stock = Number(form.stock);
    if (!Number.isInteger(stock) || stock < 0) return t('The stock must be a whole number, 0 or more.');
    return '';
  };

  const save = async () => {
    if (busy || uploading) return;
    const problem = validate();
    if (problem) return setError(problem);

    setError('');
    setBusy(true);
    const payload = {
      id: form.id,
      name: form.name.trim(),
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      badge: form.badge.trim(),
      description: form.description.trim(),
      image: form.image,
      bestseller: form.bestseller,
    };
    try {
      if (editing) await updateProduct(payload);
      else await createProduct(payload);
      await refreshCatalog();
      navigation.goBack();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t('The product could not be saved.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScreenHeader
        eyebrow={t('Owner dashboard')}
        title={editing ? t('Edit product') : t('New product')}
        onBack={() => navigation.goBack()}
        backLabel={t('Cancel')}
      />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 28, gap: 16 }}>
        {/* photo */}
        <View style={{ gap: 12 }}>
          <View style={{ width: '100%', aspectRatio: 1, maxHeight: 280, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.secondary, alignItems: 'center', justifyContent: 'center' }}>
            {preview ? <Image source={preview} style={{ width: '100%', height: '100%' }} resizeMode="cover" /> : <Feather name="image" size={30} color={colors.mutedForeground} />}
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button title={uploading ? t('Uploading…') : t('From my phone')} small icon="upload" loading={uploading} onPress={pickPhoto} style={{ flex: 1 }} />
            <Button title={showSamples ? t('Hide samples') : t('Sample photos')} small variant="ghost" icon="grid" onPress={() => setShowSamples((v) => !v)} style={{ flex: 1 }} />
          </View>
          {showSamples ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {SAMPLE_PHOTO_PATHS.map((path) => (
                <Pressable
                  key={path}
                  onPress={() => set({ image: path })}
                  accessibilityRole="button"
                  accessibilityLabel={t('Use sample photo {name}', { name: path.split('/').pop() })}
                  accessibilityState={{ selected: form.image === path }}
                  style={{ width: 66, height: 66, borderRadius: 14, overflow: 'hidden', borderWidth: form.image === path ? 2 : 0, borderColor: colors.foreground }}
                >
                  <Image source={LOCAL_PHOTOS[path]} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                </Pressable>
              ))}
            </ScrollView>
          ) : null}
        </View>

        <TextField label={t('Name')} placeholder={t('Product name')} value={form.name} onChangeText={(v) => set({ name: v })} />

        <View style={{ gap: 8 }}>
          <Text style={{ marginLeft: 6, fontFamily: fonts.medium, fontSize: 12, color: colors.mutedForeground }}>{t('Category')}</Text>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            {CATEGORIES.map((c) => (
              <Chip key={c} label={t(c)} active={form.category === c} onPress={() => set({ category: c })} />
            ))}
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 12 }}>
          <TextField label={t('Price (DA)')} placeholder="0" value={form.price} onChangeText={(v) => set({ price: v.replace(/[^0-9.]/g, '') })} keyboardType="decimal-pad" style={{ flex: 1 }} />
          <TextField label={t('Stock')} placeholder="0" value={form.stock} onChangeText={(v) => set({ stock: v.replace(/[^0-9]/g, '') })} keyboardType="number-pad" style={{ flex: 1 }} />
        </View>

        <TextField label={t('Badge (optional)')} placeholder={t('e.g. New arrival')} value={form.badge} onChangeText={(v) => set({ badge: v })} maxLength={30} />
        <TextField label={t('Description')} placeholder={t('A short description')} value={form.description} onChangeText={(v) => set({ description: v })} multiline maxLength={1000} />

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 6 }}>
          <Text style={{ fontFamily: fonts.medium, fontSize: 14 }}>{t('Bestseller')}</Text>
          <Switch
            value={form.bestseller}
            onValueChange={(v) => set({ bestseller: v })}
            trackColor={{ false: colors.input, true: colors.foreground }}
            thumbColor={colors.background}
            accessibilityLabel={t('Bestseller')}
          />
        </View>

        {error ? <Text accessibilityLiveRegion="assertive" style={{ fontFamily: fonts.medium, fontSize: 13, color: colors.destructive }}>{error}</Text> : null}

        <Button title={editing ? t('Save changes') : t('Create product')} onPress={save} loading={busy} disabled={uploading} />
        <Button title={t('Cancel')} variant="ghost" onPress={() => navigation.goBack()} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
