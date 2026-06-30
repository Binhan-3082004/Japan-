import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import styles from '../styles/admin-vocabulary.module.css';

interface GrammarImportModalProps {
    isOpen: boolean;
    onClose: () => void;
    lessonId: string;
    onSuccess: () => void;
}

export const GrammarImportModal: React.FC<GrammarImportModalProps> = ({ isOpen, onClose, lessonId, onSuccess }) => {
    const [file, setFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selected = e.target.files?.[0];
        if (selected) {
            setFile(selected);
            setError('');
        }
    };

    const processExcel = async () => {
        if (!file || !lessonId) return;
        setLoading(true);
        setError('');

        try {
            const data = await file.arrayBuffer();
            const workbook = XLSX.read(data);

            // Read Sheets
            const sheet1 = XLSX.utils.sheet_to_json<any>(workbook.Sheets['GrammarSections']);
            const sheet2 = XLSX.utils.sheet_to_json<any>(workbook.Sheets['GrammarStructures']);
            const sheet3 = XLSX.utils.sheet_to_json<any>(workbook.Sheets['Examples']);
            const sheet4 = XLSX.utils.sheet_to_json<any>(workbook.Sheets['Quizzes']);

            // Transform data into nested structure
            const sections = sheet1.map(s => {
                const sectionOrder = s.SectionOrder || s.order;
                
                // Get structures for this section
                const structures = sheet2
                    .filter(st => st.SectionOrder === sectionOrder)
                    .map((st, stIdx) => {
                        const structIndex = stIdx + 1;
                        // Get examples for this structure
                        const examples = sheet3
                            .filter(ex => ex.SectionOrder === sectionOrder && ex.StructureIndex === structIndex)
                            .map(ex => ({
                                japanese: ex.Japanese,
                                furigana: ex.Furigana,
                                vietnamese: ex.Vietnamese,
                                order: ex.Order || 0
                            }));

                        return {
                            structure: st.Structure,
                            meaning: st.Meaning,
                            usage: st.Usage,
                            note: st.Note,
                            patternType: st.PatternType,
                            structureHighlight: st.StructureHighlight,
                            examples
                        };
                    });

                // Get quizzes for this section
                const quizzes = sheet4
                    .filter(q => q.SectionOrder === sectionOrder)
                    .map(q => ({
                        type: q.Type || 'grammar',
                        difficulty: q.Difficulty || 'easy',
                        question: q.Question,
                        furigana: q.Furigana,
                        answers: [q.Answer0, q.Answer1, q.Answer2, q.Answer3].filter(a => a !== undefined).map(a => String(a)),
                        correctAnswer: isNaN(parseInt(q.CorrectAnswer)) ? 0 : parseInt(q.CorrectAnswer),
                        explanation: q.Explanation,
                        hint: q.Hint,
                        timeLimit: isNaN(parseInt(q.TimeLimit)) ? 30 : parseInt(q.TimeLimit),
                        points: isNaN(parseInt(q.Points)) ? 10 : parseInt(q.Points)
                    }));

                return {
                    order: sectionOrder,
                    title: s.Title,
                    shortDescription: s.ShortDescription,
                    difficulty: s.Difficulty || 'easy',
                    icon: s.Icon,
                    grammarPoints: s.GrammarPoints,
                    isPublished: s.IsPublished === 1 || s.IsPublished === true,
                    structures,
                    quizzes
                };
            });

            // Send to API
            const token = localStorage.getItem('access_token');
            const res = await fetch('http://localhost:5000/api/admin/grammar/import', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ lessonId, sections })
            });

            if (res.ok) {
                const text = await res.text();
                if (!text) {
                    alert("Nhập dữ liệu thành công (Server không trả về nội dung).");
                    onSuccess();
                    onClose();
                    return;
                }
                const result = JSON.parse(text);
                alert(`Thành công! Đã nhập ${result.imported.sections} sections.`);
                onSuccess();
                onClose();
            } else {
                const text = await res.text();
                try {
                    const errData = JSON.parse(text);
                    setError(errData.message || 'Lỗi khi gửi dữ liệu lên server.');
                } catch (e) {
                    setError(`Lỗi Server (${res.status}): ${text.substring(0, 100)}...`);
                }
            }
        } catch (err: any) {
            console.error(err);
            setError('Lỗi xử lý file Excel: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const downloadTemplate = () => {
        const wb = XLSX.utils.book_new();

        // Sheet 1: GrammarSections
        const sectionsHeader = ['SectionOrder', 'Title', 'ShortDescription', 'Difficulty', 'Icon', 'GrammarPoints', 'IsPublished'];
        const sectionsData = [
            [1, 'Khẳng định và phủ định của danh từ', 'Cấu trúc căn bản trong bài 1', 'easy', 'book', 'N1 は N2 です', 1]
        ];
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([sectionsHeader, ...sectionsData]), 'GrammarSections');

        // Sheet 2: GrammarStructures
        const structuresHeader = ['SectionOrder', 'Structure', 'Meaning', 'Usage', 'Note', 'PatternType', 'StructureHighlight'];
        const structuresData = [
            [1, 'N1 は N2 です', 'N1 là N2', 'Dùng để khẳng định một sự việc', 'Phụ thuộc vào ngữ cảnh', 'Basic', 'は, です']
        ];
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([structuresHeader, ...structuresData]), 'GrammarStructures');

        // Sheet 3: Examples
        const examplesHeader = ['SectionOrder', 'StructureIndex', 'Japanese', 'Furigana', 'Vietnamese', 'Order'];
        const examplesData = [
            [1, 1, 'わたしは　がくせいです。', 'わたし は がくせい です', 'Tôi là sinh viên.', 1]
        ];
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([examplesHeader, ...examplesData]), 'Examples');

        // Sheet 4: Quizzes
        const quizzesHeader = ['SectionOrder', 'Type', 'Difficulty', 'Question', 'Furigana', 'Answer0', 'Answer1', 'Answer2', 'Answer3', 'CorrectAnswer', 'Explanation', 'Hint'];
        const quizzesData = [
            [1, 'grammar', 'easy', 'わたし___가くせいです。', 'わたし ___ がくせい です', 'は', 'が', 'を', 'に', 0, 'Sử dụng trợ từ は để chỉ chủ ngữ.', 'Trợ từ chủ ngữ']
        ];
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([quizzesHeader, ...quizzesData]), 'Quizzes');

        XLSX.writeFile(wb, 'grammar-import-template.xlsx');
    };

    if (!isOpen) return null;

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modal} onClick={e => e.stopPropagation()} style={{ maxWidth: '500px' }}>
                <div className={styles.modalHeader}>
                    <h2>📥 Nhập Ngữ pháp từ Excel</h2>
                    <button className={styles.closeBtn} onClick={onClose}>✕</button>
                </div>
                
                <div className={styles.formSection} style={{ padding: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                        <p style={{ color: '#666', margin: 0 }}>
                            Chọn file .xlsx chứa 4 sheets chuẩn.
                        </p>
                        <button 
                            onClick={downloadTemplate}
                            style={{ 
                                background: 'none', 
                                border: 'none', 
                                color: '#7F77DD', 
                                cursor: 'pointer', 
                                fontSize: '14px',
                                textDecoration: 'underline',
                                fontWeight: 600
                            }}
                        >
                            📥 Tải file mẫu
                        </button>
                    </div>
                    
                    <div className={styles.formGroup}>
                        <input 
                            type="file" 
                            accept=".xlsx, .xls" 
                            onChange={handleFileChange}
                            className={styles.formInput}
                        />
                    </div>

                    {error && <p className={styles.formError}>{error}</p>}

                    <div className={styles.formActions} style={{ marginTop: '20px' }}>
                        <button className={styles.btnCancel} onClick={onClose}>Hủy</button>
                        <button 
                            className={styles.btnSave} 
                            disabled={!file || loading}
                            onClick={processExcel}
                        >
                            {loading ? 'Đang xử lý...' : 'Xác nhận Import'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
