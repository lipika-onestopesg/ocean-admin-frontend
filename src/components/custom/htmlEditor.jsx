import { Typography } from "@mui/material";
import ReactQuill,{ Quill } from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import ImageResize from 'quill-image-resize-module-react';
Quill.register('modules/imageResize', ImageResize);

const modules = {
  toolbar: [
    [{ header: [1, 2, 3, 4, 5, 6, false] }],
    [{ size: [] }],
    ['bold', 'italic', 'underline', 'strike', 'blockquote'],
    [{ 'list': 'ordered'}, { 'list': 'bullet' }, { 'list': 'check' }],
  [{ 'script': 'sub'}, { 'script': 'super' }],      // superscript/subscript
  [{ 'indent': '-1'}, { 'indent': '+1' }],          // outdent/indent
  [{ 'direction': 'rtl' }],                         // text direction
    ['link', 'image', 'video', 'formula'],
    ['clean']
  ],
  clipboard: {
    // toggle to add extra line breaks when pasting HTML:
    matchVisual: false
  },
  imageResize: {
    parchment: Quill.import('parchment'),
    modules: ['Resize', 'DisplaySize']
  }
};

const formats = [
  'header',
  'font',
  'size',
  'bold',
  'italic',
  'underline',
  'strike',
  'blockquote',
  'list',
  'bullet',
  'indent',
  'link',
  'image',
  'video'
];
// JoditEditor Component
// eslint-disable-next-line react/display-name, react/prop-types
const HtmlEditor = ({ value, onChange }) => {

  return (
    <div style={{ border: "1px solid #ccc", padding: "10px", height:"500px", borderRadius: "5px" }}>
      <ReactQuill style={{ height:"400px" }} theme="snow" value={value} onChange={onChange} modules={modules}
        formats={formats} />
    </div>
  );
};

// eslint-disable-next-line react/prop-types
const ParentComponent = ({ label, value, onChange }) => {

  return (
    <div style={{ padding: "20px 0 0 0", maxWidth: "1300px", margin: "0 auto" }}>
      <Typography variant="h6">{label}</Typography>
      {/* Editor Component */}
      <HtmlEditor value={value} onChange={onChange} />

    </div>
  );
};

export default ParentComponent;
