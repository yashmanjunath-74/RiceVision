import os
import random
import numpy as np
from PIL import Image

import torch
import torchvision.transforms as transforms
import torch.nn.functional as F
import torch.nn as nn

MODEL_PATH = 'model_data/rice_classification_model.pth'
RICE_CLASSES = [
    'Arborio ದಪ್ಪ ಅಕ್ಕಿ', 
    'Basmati ಬಾಸುಮತಿ', 
    'Ipsala ಸೋನಾ ಮಸೂರಿ', 
    'Jasmine (ಮಲ್ಲಿಗೆ ಅಕ್ಕಿ)', 
    'Karacadag (ರಾಜಮುಡಿ)'
]

class CNN(nn.Module):
    def __init__(self):
        super(CNN, self).__init__()
        self.conv_layers = nn.Sequential(
            nn.Conv2d(3, 32, kernel_size=3),
            nn.ReLU(),
            nn.MaxPool2d(2),
            nn.BatchNorm2d(32),
            
            nn.Conv2d(32, 64, kernel_size=3),
            nn.ReLU(),
            nn.MaxPool2d(2),
            nn.BatchNorm2d(64),
            
            nn.Conv2d(64, 128, kernel_size=3),
            nn.ReLU(),
            nn.MaxPool2d(2),
            nn.BatchNorm2d(128)
        )
        self.dense_layers = nn.Sequential(
            nn.Linear(107648, 128),
            nn.ReLU(),
            nn.Dropout(p=0.5),
            nn.Linear(128, 64),
            nn.ReLU(),
            nn.Linear(64, 5)
        )
        
    def forward(self, x):
        x = self.conv_layers(x)
        x = x.view(x.size(0), -1)
        x = self.dense_layers(x)
        return x

# Initialize the model globally
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model = None
if os.path.exists(MODEL_PATH):
    try:
        model = CNN()
        state_dict = torch.load(MODEL_PATH, map_location=device, weights_only=True)
        model.load_state_dict(state_dict)
        model.to(device)
        model.eval()
        print(f"Model loaded from {MODEL_PATH} on {device}")
    except Exception as e:
        print(f"Failed to load model: {e}")
        model = None
else:
    print(f"Warning: Model not found at {MODEL_PATH}. Using mock prediction.")

def preprocess_image(img):
    """
    Preprocess the image to match the input shape expected by the PyTorch model.
    """
    if img.mode != 'RGB':
        img = img.convert('RGB')
    
    # The CNN expects 250x250 input based on the linear layer feature size
    transform = transforms.Compose([
        transforms.Resize((250, 250)),
        transforms.ToTensor(),
    ])
    input_tensor = transform(img)
    input_batch = input_tensor.unsqueeze(0).to(device)
    return input_batch

def predict_rice_class(img):
    """
    Predict the rice class using the loaded PyTorch model.
    """
    try:
        # Extra AI Layer: Extract the rice grain and place it on a pitch-black background
        try:
            from rembg import remove
            # rembg returns an RGBA image where the background is completely transparent
            extracted_rgba = remove(img)
            
            # Create a solid black background matching the image size
            black_bg = Image.new("RGB", extracted_rgba.size, (0, 0, 0))
            
            # Paste the extracted grain onto the black background using its alpha channel as a mask
            black_bg.paste(extracted_rgba, (0, 0), extracted_rgba)
            
            # Replace the original image with the newly composed black-background image
            img = black_bg
        except Exception as e:
            print("Background extraction failed, using original image:", e)
            
        # Preprocess the image
        input_batch = preprocess_image(img)
        
        # Real prediction logic:
        if model is not None:
            with torch.no_grad():
                output = model(input_batch)
                # Get probabilities using softmax
                probabilities = F.softmax(output[0], dim=0)
                
            predicted_idx = torch.argmax(probabilities).item()
            confidence = probabilities[predicted_idx].item()
            
            # Format confidences
            all_confidences = {
                RICE_CLASSES[i]: probabilities[i].item() for i in range(len(RICE_CLASSES))
            }
            
            return {
                'class': RICE_CLASSES[predicted_idx],
                'confidence': confidence,
                'all_confidences': all_confidences,
                'is_mock': False
            }
        
        # Mock prediction logic (since we don't have the trained model here)
        import time
        time.sleep(1.5)  # Simulate model inference time
        
        # Generate some mock probabilities that sum to 1
        probs = np.random.dirichlet(np.ones(len(RICE_CLASSES)), size=1)[0]
        # Make one class prominent
        prominent_idx = random.randint(0, len(RICE_CLASSES) - 1)
        probs[prominent_idx] += 2.0
        probs = probs / np.sum(probs) # Re-normalize
        
        predicted_idx = prominent_idx
        confidence = float(probs[predicted_idx])
        
        all_confidences = {
            RICE_CLASSES[i]: float(probs[i]) for i in range(len(RICE_CLASSES))
        }
        
        return {
            'class': RICE_CLASSES[predicted_idx],
            'confidence': confidence,
            'all_confidences': all_confidences,
            'is_mock': True,
            'message': 'This is a mock prediction. Provide best_model.pth in model_data directory to enable real predictions.'
        }
        
    except Exception as e:
        raise Exception(f"Failed to predict: {str(e)}")
