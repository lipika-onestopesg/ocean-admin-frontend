// components/LocalTinyMCE.js
import { useRef } from 'react';
import { Editor } from '@tinymce/tinymce-react';
import { storage } from '../../firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { v4 as uuidv4 } from 'uuid';
import { Box, Typography } from '@mui/material';

// Import TinyMCE core and required plugins directly
import 'tinymce/tinymce';
import 'tinymce/icons/default';
import 'tinymce/themes/silver';
import 'tinymce/skins/ui/oxide/skin.min.css';

// Import plugins
import 'tinymce/plugins/advlist';
import 'tinymce/plugins/autolink';
import 'tinymce/plugins/lists';
import 'tinymce/plugins/link';
import 'tinymce/plugins/image';
import 'tinymce/plugins/charmap';
import 'tinymce/plugins/preview';
import 'tinymce/plugins/anchor';
import 'tinymce/plugins/searchreplace';
import 'tinymce/plugins/visualblocks';
import 'tinymce/plugins/code';
import 'tinymce/plugins/fullscreen';
import 'tinymce/plugins/insertdatetime';
import 'tinymce/plugins/media';
import 'tinymce/plugins/table';
import 'tinymce/plugins/wordcount';

export function LocalTinyMCE({ value, onChange }) {
  const editorRef = useRef(null);

  const handleImageUpload = async (blobInfo, progress) => {
    try {
      const file = new File([blobInfo.blob()], blobInfo.filename(), {
        type: blobInfo.blob().type
      });

      const storageRef = ref(storage, `post-images/${uuidv4()}-${file.name}`);
      await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(storageRef);
      return downloadURL;
    } catch (error) {
      console.error('Image upload failed:', error);
      throw error;
    }
  };

  return (
    <div style={{ margin: '20px 0' }}>
      <Editor
       tinymceScriptSrc='/tinymce/tinymce.min.js' // Important: Set to null for local loading
        onInit={(evt, editor) => {
          console.log('Editor is ready');
          editorRef.current = editor;
        }}
        init={{
          base_url: '/tinymce', // force correct path resolution
          suffix: '.min',
          skin: false,
          content_css: false,
          height: 500,
          menubar: true,
          plugins: [
            'advlist autolink lists link image charmap preview anchor',
            'searchreplace visualblocks code fullscreen',
            'insertdatetime media table wordcount'
          ].join(' '),
          toolbar:
            'undo redo | blocks | ' +
            'bold italic underline strikethrough blockquote | alignleft aligncenter ' +
            'alignright alignjustify | bullist numlist outdent indent | ' +
            'link image media table | removeformat code',
          images_upload_handler: handleImageUpload,
          image_title: true,
          automatic_uploads: true,
          image_caption: true,
          image_advtab: true,
          image_resize: true,
          file_picker_types: 'image',
          images_file_types: 'jpg,jpeg,png,gif,webp',
          image_dimensions: false,
          image_class_list: [
            { title: 'Responsive', value: 'img-responsive' },
            { title: 'Left Align', value: 'img-left' },
            { title: 'Right Align', value: 'img-right' }
          ],
          content_style: `
            img { max-width: 100%; height: auto }
            img.img-left { float: left; margin-right: 1em }
            img.img-right { float: right; margin-left: 1em }
          `
        }}
        value={value}
        onEditorChange={onChange}
      />
    </div>
  );
}

export default function EditorComponent({ label, value, onChange }) {
  return (
    <Box sx={{ py: 2, maxWidth: '1300px', mx: 'auto' }}>
      <Typography variant="h6" gutterBottom>
        {label}
      </Typography>
      <LocalTinyMCE value={value} onChange={onChange} />
    </Box>
  );
}