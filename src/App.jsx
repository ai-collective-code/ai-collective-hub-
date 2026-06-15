import React, { useState, useMemo } from 'react';
import {
  Receipt,
  BellRing,
  UserCheck,
  Briefcase,
  Mic,
  LineChart,
  RefreshCcw,
  ArrowRight,
  Sparkles,
  Search,
  Layers,
  Zap,
  Users,
  SearchX,
  Globe,
  ArrowLeft,
  UploadCloud,
  FileImage,
  FileText,
  Trash2,
  Download,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import './index.css';

/* ───────────────────────────────────────────────── Project Data ───── */
const PROJECTS = [
  {
    id: 'finance',
    name: 'Partner Invoice Platform',
    description: 'Vendor payment tracking, automated GST calculation, and multi-tier approval workflow with AI-powered OCR.',
    icon: <Receipt size={28} strokeWidth={1.5} />,
    color: '#6366f1',
    glow: 'rgba(99, 102, 241, 0.35)',
    status: 'Live',
    statusClass: 'live',
    category: 'Finance',
    // Local dev: http://localhost:3001 | Production: Render
    url: 'https://ai-collective-finance-1.onrender.com/'
  },
  {
    id: 'linkedin-content',
    name: 'LinkedIn Content Reminder',
    description: 'Automated scheduling and smart reminders for LinkedIn posts with AI-driven content suggestions.',
    icon: <BellRing size={28} strokeWidth={1.5} />,
    color: '#0a66c2',
    glow: 'rgba(10, 102, 194, 0.35)',
    status: 'Live',
    statusClass: 'live',
    category: 'Content',
    url: 'https://silly-kitten-442683.netlify.app/'
  },
  {
    id: 'linkedin-profile',
    name: 'LinkedIn Profile Optimiser',
    description: 'AI-driven analysis and optimization engine for professional LinkedIn profiles and personal branding.',
    icon: <UserCheck size={28} strokeWidth={1.5} />,
    color: '#0ea5e9',
    glow: 'rgba(14, 165, 233, 0.35)',
    status: 'Live',
    statusClass: 'live',
    category: 'Growth',
    url: 'https://aesthetic-shortbread-114337.netlify.app/'
  },
  {
    id: 'brand-briefing',
    name: 'Brand Briefing',
    description: 'Centralized repository for brand guidelines, client briefs, visual identity assets, and tone-of-voice docs.',
    icon: <Briefcase size={28} strokeWidth={1.5} />,
    color: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.35)',
    status: 'Live',
    statusClass: 'live',
    category: 'Strategy',
    url: 'https://moonlit-chebakia-67860e.netlify.app/'
  },
  {
    id: 'brand-voice',
    name: 'Brand Briefing Voice',
    description: 'Voiceover and audio identity management linked to brand briefs with AI narration capabilities.',
    icon: <Mic size={28} strokeWidth={1.5} />,
    color: '#ec4899',
    glow: 'rgba(236, 72, 153, 0.35)',
    status: 'Planned',
    statusClass: 'planned',
    category: 'Media',
    url: '#'
  },
  {
    id: 'price-chart',
    name: 'Production Rate Card',
    description: 'Interactive cost calculator and dynamic pricing dashboard for client services.',
    icon: <LineChart size={28} strokeWidth={1.5} />,
    color: '#10b981',
    glow: 'rgba(16, 185, 129, 0.35)',
    status: 'Live',
    statusClass: 'live',
    category: 'Analytics',
    url: 'https://pricechartaicollective.netlify.app/'
  },
  {
    id: 'file-converter',
    name: 'Universal File Converter',
    description: 'Drag-and-drop bulk converter for images and PDFs — supports PNG, JPG, WEBP, BMP, TIFF, GIF, ICO with local system batch processing.',
    icon: <RefreshCcw size={28} strokeWidth={1.5} />,
    color: '#8b5cf6',
    glow: 'rgba(139, 92, 246, 0.35)',
    status: 'Live Locally',
    statusClass: 'local',
    category: 'Tools',
    url: '#'
  },
  {
    id: 'production-spec-sheet',
    name: 'Production Spec Sheet',
    description: 'Dynamic spec sheet and brief builder for production projects.',
    icon: <FileText size={28} strokeWidth={1.5} />,
    color: '#f43f5e',
    glow: 'rgba(244, 63, 94, 0.35)',
    status: 'Live',
    statusClass: 'live',
    category: 'Strategy',
    url: 'https://aicollectiveform.netlify.app/'
  }
];

const CATEGORIES = ['All', ...new Set(PROJECTS.map(p => p.category))];

/* ───────────────────────────────────────────────── Helpers ────────── */
function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/* ───────────────────────────────────────────────── App ────────────── */
function App() {
  const [view, setView] = useState('dashboard'); // 'dashboard' or 'converter'
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  
  // File Queue State
  const [files, setFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [globalFormat, setGlobalFormat] = useState('png');
  const [isConverting, setIsConverting] = useState(false);

  const filteredProjects = useMemo(() => {
    return PROJECTS.filter(p => {
      const matchesSearch = search.trim() === '' ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.description.toLowerCase().includes(search.toLowerCase()) ||
        p.category.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [search, activeCategory]);

  const liveCount = PROJECTS.filter(p => p.status === 'Live' || p.status === 'Live Locally').length;

  // Drag & Drop Handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
  };

  const handleFiles = (fileList) => {
    const newFiles = Array.from(fileList).map(file => {
      const ext = file.name.split('.').pop().toLowerCase();
      const isPdf = ext === 'pdf';
      return {
        id: Math.random().toString(36).substring(2, 9),
        file: file,
        name: file.name,
        size: (file.size / 1024).toFixed(1), // KB
        type: isPdf ? 'pdf' : 'image',
        status: 'pending', // pending, converting, success, failed
        progress: 0,
        targetFormat: isPdf ? 'png' : globalFormat,
        error: null,
        resultUrl: null,
        resultName: null
      };
    });
    setFiles(prev => [...prev, ...newFiles]);
  };

  const handleFormatChange = (id, format) => {
    setFiles(prev => prev.map(f => f.id === id ? { ...f, targetFormat: format } : f));
  };

  const handleGlobalFormatChange = (format) => {
    setGlobalFormat(format);
    setFiles(prev => prev.map(f => f.type === 'image' ? { ...f, targetFormat: format } : f));
  };

  const removeFile = (id) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const clearQueue = () => {
    setFiles([]);
  };

  // Canvas Image Conversion Logic
  const convertImageFile = (fileObj) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          try {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);

            let mimeType = `image/${fileObj.targetFormat}`;
            if (fileObj.targetFormat === 'jpg' || fileObj.targetFormat === 'jpeg') {
              mimeType = 'image/jpeg';
            }

            const dataUrl = canvas.toDataURL(mimeType, 0.95);
            resolve({
              url: dataUrl,
              name: `${fileObj.name.substring(0, fileObj.name.lastIndexOf('.'))}.${fileObj.targetFormat}`
            });
          } catch (err) {
            reject(err);
          }
        };
        img.onerror = () => reject(new Error("Failed to load image element"));
        img.src = event.target.result;
      };
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsDataURL(fileObj.file);
    });
  };

  // jsPDF Conversion Logic
  const convertImageToPdf = (fileObj) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          try {
            const pdf = new jsPDF({
              orientation: img.width > img.height ? 'l' : 'p',
              unit: 'px',
              format: [img.width, img.height]
            });
            pdf.addImage(event.target.result, 'JPEG', 0, 0, img.width, img.height);
            const pdfBlob = pdf.output('blob');
            const pdfUrl = URL.createObjectURL(pdfBlob);
            resolve({
              url: pdfUrl,
              name: `${fileObj.name.substring(0, fileObj.name.lastIndexOf('.'))}.pdf`
            });
          } catch (err) {
            reject(err);
          }
        };
        img.onerror = () => reject(new Error("Failed to load image for PDF conversion"));
        img.src = event.target.result;
      };
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsDataURL(fileObj.file);
    });
  };

  const convertFile = async (fileObj) => {
    setFiles(prev => prev.map(f => f.id === fileObj.id ? { ...f, status: 'converting', progress: 20 } : f));
    
    try {
      // Simulate steps for progress bar polish
      await new Promise(r => setTimeout(r, 400));
      setFiles(prev => prev.map(f => f.id === fileObj.id ? { ...f, progress: 60 } : f));

      let result;
      if (fileObj.type === 'image') {
        if (fileObj.targetFormat === 'pdf') {
          result = await convertImageToPdf(fileObj);
        } else {
          result = await convertImageFile(fileObj);
        }
      } else {
        // PDF to Image stub (needs pdfjs, so we mock or warn)
        throw new Error("PDF extraction requires backend tools. Please upload images to convert to PDF/images.");
      }

      await new Promise(r => setTimeout(r, 300));
      setFiles(prev => prev.map(f => f.id === fileObj.id ? { 
        ...f, 
        status: 'success', 
        progress: 100, 
        resultUrl: result.url,
        resultName: result.name
      } : f));
    } catch (err) {
      setFiles(prev => prev.map(f => f.id === fileObj.id ? { 
        ...f, 
        status: 'failed', 
        progress: 0, 
        error: err.message 
      } : f));
    }
  };

  const convertAll = async () => {
    const pendingFiles = files.filter(f => f.status === 'pending' || f.status === 'failed');
    if (pendingFiles.length === 0) return;

    setIsConverting(true);
    for (const fileObj of pendingFiles) {
      await convertFile(fileObj);
    }
    setIsConverting(false);
  };

  const triggerDownload = (fileObj) => {
    if (!fileObj.resultUrl) return;
    const link = document.createElement('a');
    link.href = fileObj.resultUrl;
    link.download = fileObj.resultName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadAll = () => {
    const successFiles = files.filter(f => f.status === 'success');
    successFiles.forEach(f => triggerDownload(f));
  };

  if (view === 'converter') {
    return (
      <>
        {/* Floating ambient orbs */}
        <div className="floating-orbs" aria-hidden="true">
          <div className="orb orb-1" />
          <div className="orb orb-2" />
          <div className="orb orb-3" />
        </div>

        <div className="app-container">
          <header className="hub-header">
            <div className="hub-logo" onClick={() => setView('dashboard')} style={{ cursor: 'pointer' }}>
              <div className="logo-icon">
                <Sparkles size={22} />
              </div>
              <div className="logo-text">
                <h1>Ai Collective</h1>
                <p>Platform Hub</p>
              </div>
            </div>
            <button className="back-btn" onClick={() => setView('dashboard')}>
              <ArrowLeft size={16} />
              Back to Hub
            </button>
          </header>

          <div className="converter-container">
            <div className="converter-header">
              <div className="converter-title-group">
                <h2>Universal File Converter</h2>
                <p>Batch convert PNG, JPG, WEBP, BMP, GIF, ICO images and export directly to other formats or PDF.</p>
              </div>
            </div>

            {/* Drag and Drop Zone */}
            <div 
              className={`dropzone glass-panel ${dragActive ? 'drag-active' : ''}`}
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => document.getElementById('file-upload').click()}
            >
              <input 
                id="file-upload" 
                type="file" 
                multiple 
                accept="image/*,application/pdf" 
                style={{ display: 'none' }} 
                onChange={handleFileChange}
              />
              <div className="dropzone-icon">
                <UploadCloud size={32} />
              </div>
              <div className="dropzone-text">
                <h3>Drag & Drop files here</h3>
                <p>Or click to <span className="file-input-label">browse from your computer</span></p>
                <p style={{ marginTop: '0.5rem', fontSize: '0.75rem', opacity: 0.6 }}>Supports PNG, JPG, WEBP, BMP, GIF, ICO up to 20MB</p>
              </div>
              <div style={{ marginTop: '1.5rem', zIndex: 10 }}>
                <button 
                  className="btn-secondary" 
                  style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', position: 'relative' }}
                  onClick={(e) => {
                    e.stopPropagation();
                    const canvas = document.createElement('canvas');
                    canvas.width = 150;
                    canvas.height = 150;
                    const ctx = canvas.getContext('2d');
                    const grad = ctx.createLinearGradient(0, 0, 150, 150);
                    grad.addColorStop(0, '#6366f1');
                    grad.addColorStop(1, '#06b6d4');
                    ctx.fillStyle = grad;
                    ctx.fillRect(0, 0, 150, 150);
                    ctx.fillStyle = '#ffffff';
                    ctx.font = 'bold 16px Inter';
                    ctx.fillText('Self Test', 40, 80);
                    
                    canvas.toBlob((blob) => {
                      if (blob) {
                        const mockFile = new File([blob], "self-test-gradient.png", { type: "image/png" });
                        handleFiles([mockFile]);
                      }
                    }, 'image/png');
                  }}
                >
                  Generate Test File
                </button>
              </div>
            </div>

            {/* File Queue Workspace */}
            {files.length > 0 && (
              <div className="converter-workspace glass-panel workspace-card">
                <div className="workspace-header">
                  <h3>Conversion Queue ({files.length} files)</h3>
                  <div className="workspace-actions">
                    <button className="btn-secondary" onClick={clearQueue} disabled={isConverting}>
                      Clear Queue
                    </button>
                  </div>
                </div>

                <div className="files-table-wrapper">
                  <table className="files-table">
                    <thead>
                      <tr>
                        <th>File Name</th>
                        <th>Size</th>
                        <th>Type</th>
                        <th>Target Format</th>
                        <th>Status</th>
                        <th>Progress</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {files.map(f => (
                        <tr key={f.id}>
                          <td>
                            <div className="file-name-cell" title={f.name}>
                              {f.type === 'pdf' ? (
                                <FileText size={18} className="file-icon" />
                              ) : (
                                <FileImage size={18} className="file-icon" style={{ color: 'var(--accent-indigo)' }} />
                              )}
                              <span>{f.name}</span>
                            </div>
                          </td>
                          <td className="file-size-cell">{f.size} KB</td>
                          <td>
                            <span style={{ textTransform: 'capitalize' }}>{f.type}</span>
                          </td>
                          <td>
                            {f.status === 'pending' || f.status === 'failed' ? (
                              <div className="select-wrapper">
                                <select 
                                  className="format-select"
                                  value={f.targetFormat}
                                  onChange={(e) => handleFormatChange(f.id, e.target.value)}
                                  disabled={isConverting}
                                >
                                  <option value="png">PNG</option>
                                  <option value="jpg">JPG</option>
                                  <option value="webp">WEBP</option>
                                  <option value="bmp">BMP</option>
                                  <option value="gif">GIF</option>
                                  <option value="ico">ICO</option>
                                  <option value="pdf">PDF</option>
                                </select>
                              </div>
                            ) : (
                              <span style={{ fontWeight: 600, textTransform: 'uppercase' }}>{f.targetFormat}</span>
                            )}
                          </td>
                          <td>
                            <span className={`badge ${f.status}`}>
                              {f.status === 'success' && <CheckCircle2 size={12} />}
                              {f.status === 'failed' && <XCircle size={12} />}
                              {f.status}
                            </span>
                          </td>
                          <td className="progress-cell">
                            <div className="progress-bar-bg">
                              <div className="progress-bar-fill" style={{ width: `${f.progress}%` }} />
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                              {f.status === 'success' && (
                                <button className="download-btn" onClick={() => triggerDownload(f)}>
                                  <Download size={12} />
                                  Download
                                </button>
                              )}
                              <button 
                                className="remove-btn" 
                                onClick={() => removeFile(f.id)}
                                disabled={isConverting}
                                title="Remove from queue"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Control Panel Footer */}
                <div className="converter-controls">
                  <div className="global-format-selector">
                    <span className="global-format-label">Convert all images to:</span>
                    <div className="select-wrapper">
                      <select 
                        className="format-select"
                        value={globalFormat}
                        onChange={(e) => handleGlobalFormatChange(e.target.value)}
                        disabled={isConverting}
                      >
                        <option value="png">PNG</option>
                        <option value="jpg">JPG</option>
                        <option value="webp">WEBP</option>
                        <option value="bmp">BMP</option>
                        <option value="gif">GIF</option>
                        <option value="ico">ICO</option>
                        <option value="pdf">PDF</option>
                      </select>
                    </div>
                  </div>

                  <div className="action-buttons">
                    {files.some(f => f.status === 'success') && (
                      <button className="btn-secondary" onClick={downloadAll}>
                        Download All Converted
                      </button>
                    )}
                    <button 
                      className="btn-primary" 
                      onClick={convertAll} 
                      disabled={isConverting || !files.some(f => f.status === 'pending' || f.status === 'failed')}
                    >
                      {isConverting ? (
                        <>
                          <RefreshCcw size={16} className="spinner" />
                          Converting...
                        </>
                      ) : (
                        <>
                          <Zap size={16} />
                          Convert All
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <footer className="hub-footer">
            <div className="footer-brand">
              <Sparkles size={16} className="footer-brand-icon" />
              <span>Ai Collective</span>
            </div>
            <p className="footer-tagline">
              Building the future, one project at a time. &copy; {new Date().getFullYear()}
            </p>
          </footer>
        </div>
      </>
    );
  }

  return (
    <>
      {/* Floating ambient orbs */}
      <div className="floating-orbs" aria-hidden="true">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>

      <div className="app-container">
        {/* ─── Header ─────────────────────────────────────────────── */}
        <header className="hub-header">
          <div className="hub-logo">
            <div className="logo-icon">
              <Sparkles size={22} />
            </div>
            <div className="logo-text">
              <h1>Ai Collective</h1>
              <p>Platform Hub</p>
            </div>
          </div>
          <div className="header-right">
            <span className="greeting-text">
              {getGreeting()}, <strong>Team</strong>
            </span>
            <div className="avatar">AC</div>
          </div>
        </header>

        {/* ─── Welcome / Hero ─────────────────────────────────────── */}
        <section className="welcome-section">
          <h2>
            One Platform.<br />
            <span className="text-gradient">Infinite Possibilities.</span>
          </h2>
          <p className="subtitle">
            Select a workspace to begin. Each project operates independently,
            unified by a single vision.
          </p>
        </section>

        {/* ─── Stats Bar ──────────────────────────────────────────── */}
        <div className="stats-bar">
          <div className="stat-item">
            <span className="stat-icon"><Layers size={16} /></span>
            <span className="stat-value">{PROJECTS.length}</span>
            <span className="stat-label">Projects</span>
          </div>
          <div className="stat-item">
            <span className="stat-icon"><Zap size={16} /></span>
            <span className="stat-value">{liveCount}</span>
            <span className="stat-label">Live</span>
          </div>
          <div className="stat-item">
            <span className="stat-icon"><Users size={16} /></span>
            <span className="stat-value">6+</span>
            <span className="stat-label">Members</span>
          </div>
        </div>

        {/* ─── Search ─────────────────────────────────────────────── */}
        <div className="search-container">
          <div className="search-wrapper">
            <span className="search-icon">
              <Search size={18} />
            </span>
            <input
              id="hub-search"
              type="text"
              className="search-input"
              placeholder="Search projects..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              autoComplete="off"
            />
          </div>
        </div>

        {/* ─── Category Filters ───────────────────────────────────── */}
        <div className="filter-chips">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              className={`filter-chip${activeCategory === cat ? ' active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* ─── Project Grid ───────────────────────────────────────── */}
        <section className="project-grid">
          {filteredProjects.length === 0 ? (
            <div className="no-results">
              <SearchX size={48} className="no-results-icon" />
              <h3>No projects found</h3>
              <p>Try a different search term or category filter.</p>
            </div>
          ) : (
            filteredProjects.map(project => {
              const isDisabled = project.url === '#' && project.id !== 'file-converter';
              const isConverterCard = project.id === 'file-converter';
              return (
                <a
                  key={project.id}
                  href={isDisabled ? undefined : project.url}
                  className={`project-card glass-panel${isDisabled ? ' disabled' : ''}`}
                  style={{
                    '--card-color': project.color,
                    '--card-glow': project.glow
                  }}
                  target={(project.url.startsWith('http') && !isConverterCard) ? '_blank' : undefined}
                  rel={(project.url.startsWith('http') && !isConverterCard) ? 'noopener noreferrer' : undefined}
                  onClick={e => {
                    if (isConverterCard) {
                      e.preventDefault();
                      setView('converter');
                    } else if (isDisabled) {
                      e.preventDefault();
                    }
                  }}
                  aria-label={`Open ${project.name}`}
                >
                  <div className="card-header">
                    <div className="card-icon-wrapper">
                      {project.icon}
                    </div>
                    <span className="category-tag">{project.category}</span>
                  </div>

                  <div className="card-content">
                    <h3>{project.name}</h3>
                    <p>{project.description}</p>
                  </div>

                  <div className="card-footer">
                    <div className={`status-badge ${project.statusClass}`}>
                      <div className="status-dot" />
                      {project.status}
                    </div>
                    <div className="enter-button">
                      {isDisabled ? 'Coming Soon' : 'Open App'}
                      {!isDisabled && <ArrowRight size={14} className="arrow-icon" />}
                    </div>
                  </div>
                </a>
              );
            })
          )}
        </section>

        {/* ─── Footer ─────────────────────────────────────────────── */}
        <footer className="hub-footer">
          <div className="footer-brand">
            <Sparkles size={16} className="footer-brand-icon" />
            <span>Ai Collective</span>
          </div>
          <p className="footer-tagline">
            Building the future, one project at a time. &copy; {new Date().getFullYear()}
          </p>
        </footer>
      </div>
    </>
  );
}

export default App;
