'use client';
import { useState, useRef, useCallback } from 'react';
import { Upload, X, Image, Loader } from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

interface Props {
  value: string;           // current image URL
  onChange: (url: string) => void;
  label?: string;
}

export default function ImageUploader({ value, onChange, label = 'Product Image' }: Props) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [urlInput, setUrlInput] = useState(value.startsWith('http') ? value : '');
  const [mode, setMode] = useState<'upload' | 'url'>(value && !value.startsWith('blob') ? 'upload' : 'upload');
  const inputRef = useRef<HTMLInputElement>(null);

  const uploadFile = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5 MB');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const { data } = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onChange(data.url);
      toast.success('Image uploaded');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  }, [onChange]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) uploadFile(file);
  }, [uploadFile]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) uploadFile(file);
  };

  const applyUrl = () => {
    if (!urlInput.trim()) { toast.error('Enter a valid URL'); return; }
    onChange(urlInput.trim());
    toast.success('Image URL applied');
  };

  const lbl: React.CSSProperties = {
    fontSize: '0.6rem', letterSpacing: '0.15em', textTransform: 'uppercase',
    color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '6px', display: 'block',
  };

  return (
    <div>
      <label style={lbl}>{label}</label>

      {/* Tab switcher */}
      <div style={{ display: 'flex', marginBottom: '10px', border: '1px solid #E8DDD0', overflow: 'hidden' }}>
        {(['upload', 'url'] as const).map(m => (
          <button key={m} type="button" onClick={() => setMode(m)}
            style={{ flex: 1, padding: '7px', background: mode === m ? '#4A3728' : '#FAF7F2', color: mode === m ? '#FAF7F2' : '#8B7355', border: 'none', cursor: 'pointer', fontSize: '0.68rem', letterSpacing: '0.1em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif', transition: 'all 0.15s' }}>
            {m === 'upload' ? '⬆ Upload File' : '🔗 Image URL'}
          </button>
        ))}
      </div>

      {/* Upload mode */}
      {mode === 'upload' && (
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => !uploading && inputRef.current?.click()}
          style={{
            border: `2px dashed ${dragging ? '#4A3728' : '#E8DDD0'}`,
            background: dragging ? '#F0E8DC' : '#FAF7F2',
            padding: '24px',
            textAlign: 'center',
            cursor: uploading ? 'wait' : 'pointer',
            transition: 'all 0.2s',
            position: 'relative',
            minHeight: '120px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            gap: '8px',
          }}>
          <input ref={inputRef} type="file" accept="image/*" onChange={handleFileChange} style={{ display: 'none' }} />

          {uploading ? (
            <>
              <Loader size={24} style={{ color: '#C9A96E', animation: 'spin 1s linear infinite' }} />
              <p style={{ fontSize: '0.78rem', color: '#8B7355', fontFamily: 'Jost, sans-serif', margin: 0 }}>Uploading…</p>
            </>
          ) : value && (value.startsWith('http') || value.startsWith('blob')) ? (
            <div style={{ position: 'relative', width: '100%' }}>
              <img src={value} alt="Preview" style={{ maxHeight: '160px', maxWidth: '100%', objectFit: 'contain', display: 'block', margin: '0 auto' }} />
              <button type="button" onClick={e => { e.stopPropagation(); onChange(''); }}
                style={{ position: 'absolute', top: '-8px', right: '-8px', width: '22px', height: '22px', background: '#c0392b', border: 'none', cursor: 'pointer', color: '#fff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={12} />
              </button>
              <p style={{ fontSize: '0.68rem', color: '#C4B5A5', fontFamily: 'Jost, sans-serif', marginTop: '8px', marginBottom: 0 }}>Click to replace</p>
            </div>
          ) : (
            <>
              <Upload size={22} style={{ color: '#C4B5A5' }} />
              <p style={{ fontSize: '0.8rem', color: '#5C4A38', fontFamily: 'Jost, sans-serif', margin: 0 }}>Drag & drop or click to upload</p>
              <p style={{ fontSize: '0.68rem', color: '#C4B5A5', fontFamily: 'Jost, sans-serif', margin: 0 }}>JPG, PNG, WebP — max 5 MB</p>
            </>
          )}
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}

      {/* URL mode */}
      {mode === 'url' && (
        <div>
          <div style={{ display: 'flex', gap: '0' }}>
            <input
              type="url"
              value={urlInput}
              onChange={e => setUrlInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && applyUrl()}
              placeholder="https://example.com/image.jpg"
              style={{ flex: 1, padding: '10px 14px', border: '1px solid #E8DDD0', borderRight: 'none', background: '#FAF7F2', outline: 'none', fontSize: '0.8rem', fontFamily: 'Jost, sans-serif', color: '#2C2416' }}
            />
            <button type="button" onClick={applyUrl}
              style={{ padding: '10px 16px', background: '#4A3728', color: '#FAF7F2', border: 'none', cursor: 'pointer', fontSize: '0.7rem', letterSpacing: '0.1em', fontFamily: 'Jost, sans-serif' }}>
              Apply
            </button>
          </div>
          {value && value.startsWith('http') && (
            <div style={{ marginTop: '10px', position: 'relative', display: 'inline-block' }}>
              <img src={value} alt="Preview" style={{ height: '80px', width: '80px', objectFit: 'cover', border: '1px solid #E8DDD0', display: 'block' }}
                onError={e => (e.currentTarget.style.display = 'none')} />
              <button type="button" onClick={() => { onChange(''); setUrlInput(''); }}
                style={{ position: 'absolute', top: '-6px', right: '-6px', width: '18px', height: '18px', background: '#c0392b', border: 'none', cursor: 'pointer', color: '#fff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={10} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
