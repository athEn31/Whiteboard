// Diagram library component with category browsing and search

import React, { useState, useEffect, useMemo } from 'react';
import type { DiagramMetadata, DiagramCategory, ConvertedDiagram } from '../lib/diagramTypes';
import { ExcalidrawConverter } from '../lib/excalidrawConverter';

interface DiagramLibraryProps {
  onInsert: (diagram: ConvertedDiagram) => void;
  onClose: () => void;
}

const CATEGORIES: DiagramCategory[] = ['Physics', 'Chemistry', 'Math', 'Biology', 'Engineering'];

// Cache for converted diagrams
const diagramCache = new Map<string, ConvertedDiagram>();

export const DiagramLibrary: React.FC<DiagramLibraryProps> = ({ onInsert, onClose }) => {
  const [selectedCategory, setSelectedCategory] = useState<DiagramCategory>('Physics');
  const [searchQuery, setSearchQuery] = useState('');
  const [diagrams, setDiagrams] = useState<DiagramMetadata[]>([]);
  const [selectedDiagram, setSelectedDiagram] = useState<DiagramMetadata | null>(null);
  const [previewDiagram, setPreviewDiagram] = useState<ConvertedDiagram | null>(null);
  const [loading, setLoading] = useState(false);
  const [showUserLibrary, setShowUserLibrary] = useState(false);
  const [userDiagrams, setUserDiagrams] = useState<DiagramMetadata[]>([]);

  // Load diagrams for selected category
  useEffect(() => {
    const loadDiagrams = async () => {
      try {
        if (showUserLibrary) {
          loadUserLibrary();
        } else {
          const response = await fetch(`/diagrams/${selectedCategory}/metadata.json`);
          const data: DiagramMetadata[] = await response.json();
          setDiagrams(data);
        }
      } catch (error) {
        console.error('Failed to load diagrams:', error);
        setDiagrams([]);
      }
    };

    loadDiagrams();
  }, [selectedCategory, showUserLibrary]);

  // Load user library from localStorage
  const loadUserLibrary = () => {
    try {
      const saved = localStorage.getItem('userDiagrams');
      const data = saved ? JSON.parse(saved) : [];
      setUserDiagrams(data);
      setDiagrams(data);
    } catch (error) {
      console.error('Failed to load user library:', error);
      setUserDiagrams([]);
      setDiagrams([]);
    }
  };

  // Filter diagrams based on search query
  const filteredDiagrams = useMemo(() => {
    if (!searchQuery) return diagrams;

    const query = searchQuery.toLowerCase();
    return diagrams.filter(
      (diagram) =>
        diagram.title.toLowerCase().includes(query) ||
        diagram.description.toLowerCase().includes(query) ||
        diagram.tags.some((tag) => tag.toLowerCase().includes(query))
    );
  }, [diagrams, searchQuery]);

  // Load and convert diagram for preview
  const handleDiagramSelect = async (diagram: DiagramMetadata) => {
    setSelectedDiagram(diagram);
    setLoading(true);

    try {
      // Check cache first
      if (diagramCache.has(diagram.id)) {
        setPreviewDiagram(diagramCache.get(diagram.id)!);
        setLoading(false);
        return;
      }

      // Load and convert
      const converted = await ExcalidrawConverter.loadAndConvert(diagram.excalidrawPath);
      diagramCache.set(diagram.id, converted);
      setPreviewDiagram(converted);
    } catch (error) {
      console.error('Failed to load diagram:', error);
      setPreviewDiagram(null);
    } finally {
      setLoading(false);
    }
  };

  // Insert selected diagram
  const handleInsert = () => {
    if (previewDiagram) {
      onInsert(previewDiagram);
      onClose();
    }
  };

  // Save current canvas as user diagram (placeholder for future implementation)
  // const handleSaveToLibrary = () => {
  //   alert('Save to library feature coming soon!');
  // };

  // Delete user diagram
  const handleDeleteUserDiagram = (id: string) => {
    const updated = userDiagrams.filter((d) => d.id !== id);
    setUserDiagrams(updated);
    localStorage.setItem('userDiagrams', JSON.stringify(updated));
    loadUserLibrary();
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          width: '90%',
          maxWidth: '1200px',
          height: '80%',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid #e0e0e0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 600 }}>Diagram Library</h2>
          <button
            onClick={onClose}
            style={{
              border: 'none',
              background: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              padding: '0 8px',
            }}
          >
            ×
          </button>
        </div>

        {/* Search Bar */}
        <div style={{ padding: '12px 20px', borderBottom: '1px solid #e0e0e0' }}>
          <input
            type="text"
            placeholder="Search diagrams..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 12px',
              border: '1px solid #d0d0d0',
              borderRadius: '4px',
              fontSize: '14px',
            }}
          />
        </div>

        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          {/* Sidebar - Categories */}
          <div
            style={{
              width: '200px',
              borderRight: '1px solid #e0e0e0',
              overflowY: 'auto',
              padding: '12px 0',
            }}
          >
            <div style={{ padding: '0 16px', marginBottom: '8px' }}>
              <button
                onClick={() => setShowUserLibrary(!showUserLibrary)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: showUserLibrary ? '2px solid #0066cc' : '1px solid #d0d0d0',
                  borderRadius: '4px',
                  backgroundColor: showUserLibrary ? '#e6f2ff' : 'white',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: showUserLibrary ? 600 : 400,
                  marginBottom: '12px',
                }}
              >
                📚 My Library ({userDiagrams.length})
              </button>
            </div>

            <div style={{ padding: '0 16px' }}>
              <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px', fontWeight: 600 }}>
                CATEGORIES
              </div>
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  onClick={() => {
                    setSelectedCategory(category);
                    setShowUserLibrary(false);
                  }}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: selectedCategory === category && !showUserLibrary ? 'none' : 'none',
                    borderRadius: '4px',
                    backgroundColor:
                      selectedCategory === category && !showUserLibrary ? '#e6f2ff' : 'transparent',
                    cursor: 'pointer',
                    fontSize: '14px',
                    textAlign: 'left',
                    fontWeight: selectedCategory === category && !showUserLibrary ? 600 : 400,
                    color: selectedCategory === category && !showUserLibrary ? '#0066cc' : '#333',
                    marginBottom: '4px',
                  }}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* Main Content - Diagram Grid */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div
              style={{
                flex: 1,
                overflowY: 'auto',
                padding: '20px',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                gap: '16px',
                alignContent: 'start',
              }}
            >
              {filteredDiagrams.length === 0 ? (
                <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: '#666' }}>
                  {searchQuery ? 'No diagrams found matching your search.' : 'No diagrams available.'}
                </div>
              ) : (
                filteredDiagrams.map((diagram) => (
                  <div
                    key={diagram.id}
                    onClick={() => handleDiagramSelect(diagram)}
                    style={{
                      border: selectedDiagram?.id === diagram.id ? '2px solid #0066cc' : '1px solid #e0e0e0',
                      borderRadius: '8px',
                      padding: '12px',
                      cursor: 'pointer',
                      backgroundColor: selectedDiagram?.id === diagram.id ? '#f8fbff' : 'white',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      if (selectedDiagram?.id !== diagram.id) {
                        e.currentTarget.style.borderColor = '#b0b0b0';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (selectedDiagram?.id !== diagram.id) {
                        e.currentTarget.style.borderColor = '#e0e0e0';
                      }
                    }}
                  >
                    {/* Thumbnail placeholder */}
                    <div
                      style={{
                        width: '100%',
                        height: '120px',
                        backgroundColor: '#f5f5f5',
                        borderRadius: '4px',
                        marginBottom: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '32px',
                      }}
                    >
                      📊
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: '4px' }}>
                      {diagram.title}
                    </div>
                    <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>
                      {diagram.description.substring(0, 60)}
                      {diagram.description.length > 60 ? '...' : ''}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                      {diagram.tags.slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          style={{
                            fontSize: '10px',
                            padding: '2px 6px',
                            backgroundColor: '#e6f2ff',
                            color: '#0066cc',
                            borderRadius: '4px',
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    {showUserLibrary && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteUserDiagram(diagram.id);
                        }}
                        style={{
                          marginTop: '8px',
                          width: '100%',
                          padding: '4px',
                          border: '1px solid #e03131',
                          borderRadius: '4px',
                          backgroundColor: 'white',
                          color: '#e03131',
                          cursor: 'pointer',
                          fontSize: '12px',
                        }}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right Panel - Preview */}
          <div
            style={{
              width: '320px',
              borderLeft: '1px solid #e0e0e0',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            <div style={{ padding: '16px', borderBottom: '1px solid #e0e0e0' }}>
              <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: 600 }}>Preview</h3>
            </div>

            {loading ? (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ color: '#666' }}>Loading...</div>
              </div>
            ) : selectedDiagram && previewDiagram ? (
              <>
                <div
                  style={{
                    flex: 1,
                    padding: '16px',
                    overflowY: 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  {/* SVG Preview */}
                  <div
                    style={{
                      width: '100%',
                      height: '200px',
                      backgroundColor: '#f5f5f5',
                      borderRadius: '4px',
                      marginBottom: '16px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '1px solid #e0e0e0',
                    }}
                  >
                    <div style={{ fontSize: '48px' }}>📊</div>
                  </div>

                  <div style={{ fontSize: '16px', fontWeight: 600, marginBottom: '8px' }}>
                    {selectedDiagram.title}
                  </div>
                  <div style={{ fontSize: '13px', color: '#666', marginBottom: '12px' }}>
                    {selectedDiagram.description}
                  </div>

                  <div style={{ marginBottom: '12px' }}>
                    <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px', fontWeight: 600 }}>
                      TAGS
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                      {selectedDiagram.tags.map((tag) => (
                        <span
                          key={tag}
                          style={{
                            fontSize: '11px',
                            padding: '4px 8px',
                            backgroundColor: '#e6f2ff',
                            color: '#0066cc',
                            borderRadius: '4px',
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div style={{ fontSize: '12px', color: '#888', marginTop: 'auto' }}>
                    <div>Elements: {previewDiagram.elements.length}</div>
                    <div>
                      Size: {Math.round(previewDiagram.width)} × {Math.round(previewDiagram.height)}
                    </div>
                  </div>
                </div>

                <div style={{ padding: '16px', borderTop: '1px solid #e0e0e0' }}>
                  <button
                    onClick={handleInsert}
                    style={{
                      width: '100%',
                      padding: '10px',
                      border: 'none',
                      borderRadius: '4px',
                      backgroundColor: '#0066cc',
                      color: 'white',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: 600,
                    }}
                  >
                    Insert Diagram
                  </button>
                </div>
              </>
            ) : (
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#999',
                  textAlign: 'center',
                  padding: '20px',
                }}
              >
                Select a diagram to preview
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
