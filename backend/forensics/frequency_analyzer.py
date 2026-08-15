import cv2
import numpy as np
import io
import base64
from typing import Dict, Any

class FrequencyAnalyzer:
    """
    Frequency Domain Artifact Analysis (FFT / DCT).
    GAN-generated deepfakes (ProGAN, StyleGAN, Diffusion models) display
    characteristic periodic grid artifacts and high-frequency spectral decays
    in the 2D Fourier spectrum due to upsampling and transposed convolutions.
    """
    def analyze(self, image_np: np.ndarray) -> Dict[str, Any]:
        if len(image_np.shape) == 3:
            gray = cv2.cvtColor(image_np, cv2.COLOR_RGB2GRAY)
        else:
            gray = image_np

        # Resize to standard power of 2 for clean FFT
        gray_512 = cv2.resize(gray, (512, 512))
        
        # 2D Fast Fourier Transform with shift
        f = np.fft.fft2(gray_512)
        fshift = np.fft.fftshift(f)
        magnitude_spectrum = 20 * np.log(np.abs(fshift) + 1e-6)
        
        # Calculate radial frequency profile
        center_y, center_x = 256, 256
        y, x = np.ogrid[:512, :512]
        r = np.sqrt((x - center_x)**2 + (y - center_y)**2)
        
        # Energy in high frequency ring (r > 150) vs mid frequency (50 < r < 150)
        high_freq_mask = (r > 150) & (r <= 250)
        mid_freq_mask = (r > 50) & (r <= 150)
        low_freq_mask = (r <= 50)
        
        high_freq_energy = float(np.mean(magnitude_spectrum[high_freq_mask]))
        mid_freq_energy = float(np.mean(magnitude_spectrum[mid_freq_mask]))
        low_freq_energy = float(np.mean(magnitude_spectrum[low_freq_mask]))
        
        # Ratio of high-to-mid energy
        spectral_decay_ratio = high_freq_energy / (mid_freq_energy + 1e-6)
        
        # Check for periodic grid spikes in high frequencies (GAN checkerboard artifact)
        # Compute azimuthal standard deviation
        azimuthal_var = float(np.std(magnitude_spectrum[high_freq_mask]))
        
        # Anomaly score based on abnormal spectral spikes
        # Typical real photos have smooth continuous 1/f power law decay
        spectral_anomaly_score = min(100.0, max(0.0, (spectral_decay_ratio - 0.45) * 120.0 + (azimuthal_var / 15.0) * 40.0))
        
        # Generate base64 visualization of magnitude spectrum
        norm_spectrum = cv2.normalize(magnitude_spectrum, None, 0, 255, cv2.NORM_MINMAX)
        color_spectrum = cv2.applyColorMap(norm_spectrum.astype(np.uint8), cv2.COLORMAP_JET)
        
        _, buffer = cv2.imencode('.jpg', color_spectrum)
        spectrum_b64 = "data:image/jpeg;base64," + base64.b64encode(buffer).decode('utf-8')
        
        return {
            "frequency_anomaly_score": round(spectral_anomaly_score, 2),
            "high_freq_energy": round(high_freq_energy, 2),
            "mid_freq_energy": round(mid_freq_energy, 2),
            "spectral_decay_ratio": round(spectral_decay_ratio, 3),
            "azimuthal_variance": round(azimuthal_var, 2),
            "has_gan_checkerboard_artifacts": spectral_anomaly_score > 55.0,
            "spectrum_visualization_b64": spectrum_b64
        }
