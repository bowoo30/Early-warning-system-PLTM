export default interface GeneratorProps {
    id: number;
    device_name: string;
    gen_p: number; // Active Power (MW)
    gen_q: number; // Reactive Power (MVAR)
    gen_f: number; // Frequency (Hz)
    gen_vr: number; // Voltage RS (V)
    gen_vs: number; // Voltage ST (V)
    gen_vt: number; // Voltage TR (V)
    gen_ir: number; // Current IA (A)
    gen_is: number; // Current IB (A)
    gen_it: number; // Current IC (A)
}