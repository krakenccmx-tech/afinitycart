import { createClient } from './client';
import { MediaItem } from '@/types';

const BUCKET_NAME = 'tenant_assets';

export async function uploadTenantMedia(
  file: File,
  businessId: string,
  altText: string = ''
): Promise<{ data: MediaItem | null; error: Error | null }> {
  try {
    const supabase = createClient();
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
    const filePath = `${businessId}/${fileName}`;

    // 1. Subir archivo a Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      throw uploadError;
    }

    // 2. Registrar metadatos en la tabla media_library
    const { data: mediaRecord, error: dbError } = await supabase
      .from('media_library')
      .insert({
        business_id: businessId,
        file_path: filePath,
        file_name: file.name,
        file_type: file.type,
        file_size: file.size,
        alt_text: altText,
      })
      .select()
      .single();

    if (dbError) {
      throw dbError;
    }

    const publicUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${BUCKET_NAME}/${filePath}`;

    return {
      data: {
        ...mediaRecord,
        public_url: publicUrl,
      },
      error: null,
    };
  } catch (error: unknown) {
    console.error('Error al subir medios:', error);
    return { data: null, error: error as Error };
  }
}

export async function deleteTenantMedia(
  mediaId: string,
  filePath: string
): Promise<{ success: boolean; error: Error | null }> {
  try {
    const supabase = createClient();

    // 1. Eliminar de Storage
    const { error: storageError } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([filePath]);

    if (storageError) {
      console.warn('Advertencia al eliminar de storage:', storageError);
    }

    // 2. Eliminar registro de la DB
    const { error: dbError } = await supabase
      .from('media_library')
      .delete()
      .eq('id', mediaId);

    if (dbError) {
      throw dbError;
    }

    return { success: true, error: null };
  } catch (error: unknown) {
    return { success: false, error: error as Error };
  }
}
