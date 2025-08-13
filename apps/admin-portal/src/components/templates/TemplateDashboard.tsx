'use client';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Paper,
  Pagination
} from '@mui/material';
import { AddOutlined } from '@mui/icons-material';
import { useRouter } from 'next/navigation';
import TemplateTable from './TemplateTable';
import TemplatePreviewModal from './TemplatePreviewModal';

interface TemplateRecord {
  id: string;
  templateName: string;
  templateDescription: string;
  status: 'In Progress' | 'Completed';
  createdAt?: string;
}

const ITEMS_PER_PAGE = 5;

const TemplateDashboard = () => {
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [sortFilter, setSortFilter] = useState('Most Recent');
  const [templates, setTemplates] = useState<TemplateRecord[]>([]);
  const [previewTemplate, setPreviewTemplate] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const router = useRouter();

  const loadTemplates = () => {
    if (typeof window === 'undefined') return;

    const drafts = JSON.parse(localStorage.getItem('templateDrafts') || '[]');
    const completed = JSON.parse(localStorage.getItem('completedTemplates') || '[]');

    const allTemplates = [...drafts, ...completed].map((template: any) => ({
      id: template.id,
      templateName: template.name,
      templateDescription: template.description,
      status: template.status || (template.isDraft ? 'In Progress' : 'Completed'),
      createdAt: template.createdAt || new Date().toISOString()

    }));

    setTemplates(allTemplates);
  };

  useEffect(() => {
    loadTemplates();
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleFocus = () => loadTemplates();
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  const handleEdit = (id: string) => {
    router.push(`/questionnaire-builder?mode=edit&templateId=${id}`);
  };

  const handleNewTemplate = () => {
    router.push('/questionnaire-builder?mode=new');
  };

  const handleDelete = (id: string) => {
    const template = templates.find((t) => t.id === id);
    if (!template) return;

    if (!confirm(`Are you sure you want to delete "${template.templateName}"?`)) return;

    try {
      const existingDrafts = JSON.parse(localStorage.getItem('templateDrafts') || '[]');
      const updatedDrafts = existingDrafts.filter((draft: any) => draft.id !== id);
      localStorage.setItem('templateDrafts', JSON.stringify(updatedDrafts));
      loadTemplates();
      alert(`Template "${template.templateName}" deleted successfully!`);
    } catch (error: any) {
      console.error('❌ Error deleting template:', error);
      alert('Failed to delete template: ' + error.message);
    }
  };

  const handleView = (id: string) => {
    const drafts = JSON.parse(localStorage.getItem('templateDrafts') || '[]');
    const template = drafts.find((d: any) => d.id === id);
    if (!template) {
      alert('Template not found!');
      return;
    }
    setPreviewTemplate(template);
  };

  const filteredTemplates = templates.filter((template) => {
    return statusFilter === 'All Statuses' || template.status === statusFilter;
  });

  const totalPages = Math.ceil(filteredTemplates.length / ITEMS_PER_PAGE);
  const paginatedTemplates = filteredTemplates.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h5" fontWeight={600} fontFamily={'var(--font-inter), sans-serif'}>
            Templates
          </Typography>
          <Typography variant="subtitle1" color="#6c757d" fontFamily={'var(--font-inter), sans-serif'}>
            View and manage all templates for City General Hospital
          </Typography>
        </Box>
        <Button
          onClick={handleNewTemplate}
          variant="contained"
          size="large"
          sx={{
            background: 'linear-gradient(90deg, #408bff 0%, #3a7de6 100%)',
            textTransform: 'none',
            letterSpacing: '0.5px',
            fontWeight: 500,
            fontFamily: 'var(--font-inter), sans-serif',
            borderRadius: '4px',
            padding: '8px 24px',
            boxShadow: '0 2px 8px rgba(64, 139, 255, 0.25)',
            '&:hover': {
              background: 'linear-gradient(90deg, #3a7de6 0%, #3670cc 100%)',
              boxShadow: '0 4px 12px rgba(64, 139, 255, 0.3)'
            }
          }}
        >
          <AddOutlined /> &nbsp; New Template
        </Button>
      </Box>

      {/* Filter + Table Section */}
      <Paper sx={{ borderRadius: '10px', padding: 3, backgroundColor: '#fff' }}>
        {/* Filters */}
        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid item>
            <FormControl sx={{ minWidth: 230 }}>
              <InputLabel>Status</InputLabel>
              <Select
                value={statusFilter}
                label="Status"
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                sx={{ borderRadius: '12px', height: '50px' }}
              >
                <MenuItem value="All Statuses">All Statuses</MenuItem>
                <MenuItem value="In Progress">In Progress</MenuItem>
                <MenuItem value="Completed">Completed</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item>
            <FormControl sx={{ minWidth: 230 }}>
              <InputLabel>Sort By</InputLabel>
              <Select
                value={sortFilter}
                label="Sort By"
                onChange={(e) => setSortFilter(e.target.value)}
                sx={{ borderRadius: '12px', height: '50px' }}
              >
                <MenuItem value="Most Recent">Most Recent</MenuItem>
                <MenuItem value="Oldest">Oldest</MenuItem>
                <MenuItem value="Name A-Z">Name A-Z</MenuItem>
                <MenuItem value="Name Z-A">Name Z-A</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>

        {/* Table */}
        <TemplateTable
          templates={paginatedTemplates}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={handleDelete}
          showHeader
        />

        {/* Pagination */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 3 }}>
          <Typography variant="body2" color="#6c757d">
            Showing {paginatedTemplates.length} of {filteredTemplates.length} templates
          </Typography>
          <Pagination
            count={totalPages}
            page={currentPage}
            onChange={(event, value) => setCurrentPage(value)}
            color="primary"
            shape="rounded"
            sx={{ '& .MuiPaginationItem-root': { borderRadius: '8px' } }}
          />
        </Box>
      </Paper>

      {/* Preview Modal */}
      {previewTemplate && (
        <TemplatePreviewModal template={previewTemplate} onClose={() => setPreviewTemplate(null)} />
      )}
    </Box>
  );
};

export default TemplateDashboard;
