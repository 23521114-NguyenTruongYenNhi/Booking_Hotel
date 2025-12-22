import React, { useState } from 'react';
import { Tag, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { api } from '../api';

interface PromotionSectionProps {
    onApply: (promo: any) => void; // Hàm trả về dữ liệu khuyến mãi cho trang cha
    onRemove: () => void;
}

const PromotionSection: React.FC<PromotionSectionProps> = ({ onApply, onRemove }) => {
    const [code, setCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [applied, setApplied] = useState<any>(null);
    const [error, setError] = useState('');

    const handleCheck = async () => {
        if (!code) return;
        setLoading(true);
        setError('');
        try {
            const result = await api.validatePromotion(code);
            if (result.valid) {
                setApplied(result);
                onApply(result); // Gửi dữ liệu về trang Booking chính
            }
        } catch (err: any) {
            setError(err.response?.data?.message || "Mã không hợp lệ.");
            setApplied(null);
            onRemove();
        } finally {
            setLoading(false);
        }
    };

    const handleRemove = () => {
        setApplied(null);
        setCode('');
        onRemove();
    };

    return (
        <div className="bg-stone-50 p-6 border border-stone-100 rounded-sm">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 mb-4 block italic">
                Promotion Code
            </label>
            
            {!applied ? (
                <div className="flex gap-2">
                    <input 
                        type="text" 
                        value={code}
                        onChange={(e) => setCode(e.target.value.toUpperCase())}
                        placeholder="ENTER CODE (E.G. RUBY2025)"
                        className="flex-1 bg-white border border-stone-200 px-4 py-3 text-xs font-serif focus:border-zinc-900 outline-none transition-all uppercase"
                    />
                    <button 
                        onClick={handleCheck}
                        disabled={loading || !code}
                        className="px-6 bg-zinc-900 text-white text-[10px] font-black uppercase tracking-widest hover:bg-zinc-800 disabled:opacity-50 flex items-center"
                    >
                        {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : "Apply"}
                    </button>
                </div>
            ) : (
                <div className="flex items-center justify-between bg-emerald-50 border border-emerald-100 p-3 animate-in fade-in duration-500">
                    <div className="flex items-center gap-3">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <div>
                            <p className="text-[10px] font-black text-emerald-900 uppercase leading-none">{code}</p>
                            <p className="text-[9px] text-emerald-600 font-bold mt-1">
                                Applied: {applied.discountValue}{applied.discountType === 'percentage' ? '%' : ' VND'} OFF
                            </p>
                        </div>
                    </div>
                    <button onClick={handleRemove} className="text-[9px] font-black uppercase text-rose-400 hover:text-rose-600 italic">Remove</button>
                </div>
            )}

            {error && (
                <p className="mt-3 text-[9px] font-bold text-rose-500 flex items-center gap-1.5 animate-in slide-in-from-top-1">
                    <AlertCircle className="w-3 h-3" /> {error}
                </p>
            )}
        </div>
    );
};

export default PromotionSection;