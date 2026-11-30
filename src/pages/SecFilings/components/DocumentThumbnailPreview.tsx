import { useMemo } from 'react';
import { ZENATECH_LOGO_DATA_URL } from '../../../data/zenatechLogoAsset';
import { secFilingService } from '../../../services/secFilingService';
import { docStoreInternals, getDocumentPreviewBlocks } from '../../../services/secFiling/secFilingStore';
import type { SecBlock, SecDocumentSummary } from '../../../types/secFiling';
import { paginateBlocks } from '../../../utils/secFilingPagination';

function ThumbnailBlock({ block }: { block: SecBlock }) {
  if (block.type === 'heading') {
    const alignClass = block.alignment === 'center' ? 'text-center' : block.alignment === 'right' ? 'text-right' : 'text-left';
    if (block.level === 1) {
      return (
        <div className={`font-bold text-[7px] text-[#0E2841] dark:text-blue-300 leading-tight ${alignClass}`}>
          {block.text}
        </div>
      );
    }
    if (block.level === 2) {
      return (
        <div className={`font-semibold text-[6px] text-slate-700 dark:text-zinc-300 leading-tight ${alignClass}`}>
          {block.text}
        </div>
      );
    }
    return (
      <div className={`font-medium text-[5.2px] text-slate-600 dark:text-zinc-400 ${alignClass}`}>
        {block.text}
      </div>
    );
  }
  if (block.type === 'image') {
    return (
      <div className="flex justify-center my-0.5">
        <img src={block.url || ZENATECH_LOGO_DATA_URL} alt="" className="h-4 max-w-[80px] object-contain" />
      </div>
    );
  }
  if (block.type === 'paragraph') {
    const alignClass = block.alignment === 'center' ? 'text-center' : block.alignment === 'right' ? 'text-right' : 'text-left';
    return (
      <p className={`text-[4.8px] leading-[6.5px] text-slate-600 dark:text-zinc-400 line-clamp-2 ${alignClass} ${block.italic ? 'italic' : ''} ${block.bold ? 'font-bold' : ''}`}>
        {block.text}
      </p>
    );
  }
  if (block.type === 'callout') {
    return (
      <div className="p-1 rounded-2xs border border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/30 my-0.5">
        {block.title && <div className="font-bold text-[5px] text-blue-900 dark:text-blue-200">{block.title}</div>}
        <div className="text-[4.5px] text-slate-600 dark:text-zinc-400 line-clamp-2">{block.content}</div>
      </div>
    );
  }
  if (block.type === 'metadata') {
    return (
      <div className="p-1 rounded-2xs border border-slate-200 dark:border-zinc-700 bg-slate-50/50 dark:bg-zinc-800/30 my-0.5 space-y-0.2">
        <div className="font-bold text-[5px] text-slate-900 dark:text-zinc-100">{block.companyName} • {block.formType}</div>
        <div className="text-[4.2px] text-slate-500 dark:text-zinc-400">CIK: {block.cik} | Symbol: {block.symbol}</div>
      </div>
    );
  }
  if (block.type === 'financial_table') {
    return (
      <div className="my-0.5 border border-slate-200 dark:border-zinc-700 rounded-2xs overflow-hidden">
        {block.title && <div className="text-[4.8px] font-bold text-center bg-slate-50 dark:bg-zinc-800 py-0.2 truncate">{block.title}</div>}
        <div className="grid grid-cols-3 bg-slate-100 dark:bg-zinc-800 text-[3.8px] font-semibold border-b border-slate-200 dark:border-zinc-700 py-0.2 px-0.5">
          {block.headers.slice(0, 3).map((h, i) => <div key={i} className="truncate">{h}</div>)}
        </div>
        {block.rows.slice(0, 3).map((r, ri) => (
          <div key={ri} className="grid grid-cols-3 text-[3.5px] py-0.2 px-0.5 border-b border-slate-100 dark:border-zinc-800/40">
            {r.cells.slice(0, 3).map((c, ci) => <div key={ci} className="truncate">{c}</div>)}
          </div>
        ))}
      </div>
    );
  }
  if (block.type === 'signature') {
    return (
      <div className="my-0.5 border-t border-slate-300 dark:border-zinc-700 pt-0.5 space-y-0.5">
        {block.officers.slice(0, 2).map((off, oi) => (
          <div key={oi} className="flex justify-between text-[4.5px]">
            <span className="font-mono text-blue-800 dark:text-blue-300">{off.signatureText || `/s/ ${off.name}`}</span>
            <span className="text-slate-400">{off.title}</span>
          </div>
        ))}
      </div>
    );
  }
  if (block.type === 'divider') {
    return <div className="h-px bg-slate-200 dark:bg-zinc-700 my-0.5" />;
  }
  return null;
}

export function DocumentThumbnailPreview({ doc }: { doc: SecDocumentSummary }) {
  const isLoaded = docStoreInternals.getRevision(doc.id) !== null || !docStoreInternals.isServerBacked();
  const fullDoc = useMemo(() => {
    return isLoaded ? secFilingService.getDocumentContent(doc.id) : null;
  }, [doc.id, isLoaded]);

  const page1Blocks = useMemo(() => {
    const preview = getDocumentPreviewBlocks(doc.id) as SecBlock[] | null;
    if (!fullDoc || !fullDoc.blocks || fullDoc.blocks.length === 0) {
      return preview && preview.length > 0 ? preview.slice(0, 6) : [];
    }
    try {
      const pages = paginateBlocks(fullDoc.blocks);
      return pages.length > 0 && pages[0].blocks.length > 0 ? pages[0].blocks : fullDoc.blocks.slice(0, 6);
    } catch {
      return fullDoc.blocks.slice(0, 6);
    }
  }, [doc.id, fullDoc]);

  return (
    <div className="w-full h-full bg-white dark:bg-zinc-900 text-slate-800 dark:text-zinc-200 p-2 text-[5.5px] leading-[7.5px] flex flex-col justify-between overflow-hidden select-none pointer-events-none font-sans">
      <div className="space-y-1 overflow-hidden">
        {page1Blocks.map((block, idx) => (
          <ThumbnailBlock key={block.id || idx} block={block} />
        ))}
      </div>

      <div className="border-t border-slate-200 dark:border-zinc-800 pt-0.5 flex items-center justify-between text-[4.2px] text-slate-400 dark:text-zinc-500 font-mono select-none">
        <span className="truncate max-w-[80px]">{fullDoc?.symbol || 'ZENA'} • {doc.formType || 'SEC Report'}</span>
        <span>Page 1</span>
      </div>
    </div>
  );
}
