// Sora2 Video Generator - Main JavaScript

// DOM Elements
const promptInput = document.getElementById('prompt');
const charCount = document.getElementById('charCount');
const durationSelect = document.getElementById('duration');
const resolutionSelect = document.getElementById('resolution');
const styleSelect = document.getElementById('style');
const fpsSelect = document.getElementById('fps');
const generateBtn = document.getElementById('generateBtn');
const placeholder = document.getElementById('placeholder');
const loadingState = document.getElementById('loadingState');
const videoResult = document.getElementById('videoResult');
const loadingText = document.getElementById('loadingText');
const progressFill = document.getElementById('progressFill');
const progressPercent = document.getElementById('progressPercent');
const videoCanvas = document.getElementById('videoCanvas');
const playBtn = document.getElementById('playBtn');
const downloadBtn = document.getElementById('downloadBtn');
const regenerateBtn = document.getElementById('regenerateBtn');
const usedPrompt = document.getElementById('usedPrompt');
const videoSettings = document.getElementById('videoSettings');
const exampleTags = document.querySelectorAll('.example-tag');

// State
let isGenerating = false;
let currentVideoData = null;
let animationFrame = null;

// Character counter
promptInput.addEventListener('input', () => {
    const length = promptInput.value.length;
    charCount.textContent = length;
    
    if (length > 500) {
        promptInput.value = promptInput.value.substring(0, 500);
        charCount.textContent = 500;
    }
});

// Example tag click handlers
exampleTags.forEach(tag => {
    tag.addEventListener('click', () => {
        promptInput.value = tag.textContent;
        charCount.textContent = tag.textContent.length;
        promptInput.focus();
    });
});

// Generate button click handler
generateBtn.addEventListener('click', async () => {
    const prompt = promptInput.value.trim();
    
    if (!prompt) {
        alert('Please enter a video description');
        return;
    }
    
    if (isGenerating) return;
    
    await generateVideo(prompt);
});

// Main video generation function
async function generateVideo(prompt) {
    isGenerating = true;
    generateBtn.disabled = true;
    
    // Hide placeholder and result, show loading
    placeholder.style.display = 'none';
    videoResult.style.display = 'none';
    loadingState.style.display = 'block';
    
    const duration = parseInt(durationSelect.value);
    const resolution = resolutionSelect.value;
    const style = styleSelect.value;
    const fps = parseInt(fpsSelect.value);
    
    // Simulate generation process with realistic stages
    const stages = [
        { text: 'Analyzing prompt...', duration: 800 },
        { text: 'Generating scene composition...', duration: 1200 },
        { text: 'Rendering frames...', duration: 2000 },
        { text: 'Applying style filters...', duration: 1500 },
        { text: 'Optimizing video quality...', duration: 1000 },
        { text: 'Finalizing output...', duration: 800 }
    ];
    
    let totalProgress = 0;
    const progressPerStage = 100 / stages.length;
    
    for (let i = 0; i < stages.length; i++) {
        loadingText.textContent = stages[i].text;
        
        const stageProgress = await animateProgress(
            totalProgress,
            totalProgress + progressPerStage,
            stages[i].duration
        );
        
        totalProgress = stageProgress;
    }
    
    // Generate the video on canvas
    await createVideoOnCanvas(prompt, duration, style, fps);
    
    // Show result
    loadingState.style.display = 'none';
    videoResult.style.display = 'block';
    
    // Update video info
    usedPrompt.textContent = prompt;
    videoSettings.textContent = `${resolution} • ${duration}s • ${fps} FPS • ${style}`;
    
    isGenerating = false;
    generateBtn.disabled = false;
}

// Animate progress bar
function animateProgress(start, end, duration) {
    return new Promise(resolve => {
        const startTime = Date.now();
        
        function update() {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const currentProgress = start + (end - start) * progress;
            
            progressFill.style.width = currentProgress + '%';
            progressPercent.textContent = Math.round(currentProgress) + '%';
            
            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                resolve(currentProgress);
            }
        }
        
        update();
    });
}

// Create animated video on canvas
async function createVideoOnCanvas(prompt, duration, style, fps) {
    const ctx = videoCanvas.getContext('2d');
    const width = videoCanvas.width;
    const height = videoCanvas.height;
    
    // Generate a unique visual based on the prompt
    const seed = hashCode(prompt);
    
    // Create gradient background based on style
    const gradients = {
        realistic: ['#1e3c72', '#2a5298', '#7e8ba3'],
        cinematic: ['#0f0c29', '#302b63', '#24243e'],
        animated: ['#ff6b6b', '#4ecdc4', '#45b7d1'],
        artistic: ['#ee0979', '#ff6a00', '#ffd89b']
    };
    
    const colors = gradients[style] || gradients.realistic;
    
    // Draw initial frame
    drawFrame(ctx, width, height, colors, seed, 0);
    
    // Store video data
    currentVideoData = {
        prompt,
        duration,
        style,
        fps,
        colors,
        seed
    };
}

// Draw a single frame
function drawFrame(ctx, width, height, colors, seed, frame) {
    // Create gradient background
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, colors[0]);
    gradient.addColorStop(0.5, colors[1]);
    gradient.addColorStop(1, colors[2]);
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    
    // Add animated elements
    const time = frame * 0.05;
    
    // Draw floating particles
    for (let i = 0; i < 50; i++) {
        const x = (seed * i * 123.456) % width;
        const y = ((seed * i * 789.012 + time * 50 * (i % 3 + 1)) % height);
        const size = 2 + (seed * i) % 5;
        
        ctx.fillStyle = `rgba(255, 255, 255, ${0.3 + Math.sin(time + i) * 0.2})`;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // Draw animated waves
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 3;
    
    for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        for (let x = 0; x < width; x += 10) {
            const y = height / 2 + Math.sin((x + time * 100 + i * 100) * 0.01) * (50 + i * 30);
            if (x === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.stroke();
    }
    
    // Add text overlay
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    const text = 'AI Generated';
    ctx.fillText(text, width / 2, height / 2);
    
    // Add subtitle
    ctx.font = '24px Arial';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.fillText('Sora2 Video', width / 2, height / 2 + 60);
}

// Hash function for generating seed from string
function hashCode(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return Math.abs(hash);
}

// Play button handler
let isPlaying = false;
let currentFrame = 0;

playBtn.addEventListener('click', () => {
    if (!currentVideoData) return;
    
    if (isPlaying) {
        // Pause
        isPlaying = false;
        playBtn.textContent = '▶️ Play';
        if (animationFrame) {
            cancelAnimationFrame(animationFrame);
        }
    } else {
        // Play
        isPlaying = true;
        playBtn.textContent = '⏸️ Pause';
        playVideo();
    }
});

function playVideo() {
    if (!isPlaying || !currentVideoData) return;
    
    const ctx = videoCanvas.getContext('2d');
    const { colors, seed, fps, duration } = currentVideoData;
    const totalFrames = fps * duration;
    
    function animate() {
        if (!isPlaying) return;
        
        drawFrame(ctx, videoCanvas.width, videoCanvas.height, colors, seed, currentFrame);
        
        currentFrame++;
        if (currentFrame >= totalFrames) {
            currentFrame = 0;
        }
        
        animationFrame = requestAnimationFrame(animate);
    }
    
    animate();
}

// Download button handler
downloadBtn.addEventListener('click', () => {
    if (!currentVideoData) return;
    
    // Convert canvas to blob and download
    videoCanvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sora2-video-${Date.now()}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        // Show success message
        const originalText = downloadBtn.textContent;
        downloadBtn.textContent = '✅ Downloaded!';
        setTimeout(() => {
            downloadBtn.textContent = originalText;
        }, 2000);
    });
});

// Regenerate button handler
regenerateBtn.addEventListener('click', () => {
    if (isPlaying) {
        isPlaying = false;
        playBtn.textContent = '▶️ Play';
        if (animationFrame) {
            cancelAnimationFrame(animationFrame);
        }
    }
    
    const prompt = promptInput.value.trim();
    if (prompt) {
        generateVideo(prompt);
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Enter to generate
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        if (!isGenerating && promptInput.value.trim()) {
            generateBtn.click();
        }
    }
    
    // Space to play/pause (when not focused on input)
    if (e.key === ' ' && document.activeElement !== promptInput) {
        e.preventDefault();
        if (currentVideoData) {
            playBtn.click();
        }
    }
});

// Initialize
console.log('🎬 Sora2 Video Generator initialized');
console.log('💡 Tip: Press Ctrl+Enter to generate video quickly');
