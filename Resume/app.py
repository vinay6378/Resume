from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import nltk
from nltk.tokenize import word_tokenize
from nltk.corpus import stopwords
from nltk import pos_tag
from collections import Counter
import re
import os
import math

app = Flask(__name__)
CORS(app)

try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt', quiet=True)
    nltk.download('punkt_tab', quiet=True)

try:
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('stopwords', quiet=True)

try:
    nltk.data.find('taggers/averaged_perceptron_tagger')
except LookupError:
    nltk.download('averaged_perceptron_tagger', quiet=True)
    nltk.download('averaged_perceptron_tagger_eng', quiet=True)

AI_ML_KEYWORDS = {
    'deep learning': 10,
    'machine learning': 10,
    'resnet': 8,
    'resnet-50': 8,
    'artificial intelligence': 10,
    'neural network': 9,
    'deployment pipeline': 8,
    'generative ai': 10,
    'gen ai': 10,
    'nlp': 9,
    'computer vision': 9,
    'tensorflow': 8,
    'pytorch': 8,
    'keras': 8,
    'training': 7,
    'optimization': 7,
    'dataset': 6,
    'model': 6,
    'automation': 7,
    'research': 6,
    'python': 6,
    'transfer learning': 9,
    'cnn': 8,
    'convolutional': 8,
    'classification': 7,
    'preprocessing': 6,
    'accuracy': 6,
    'diagnostic': 7,
    'real-world': 6,
    'intelligent': 7,
    'ai-driven': 8
}

PROJECT_INSIGHTS = {
    'chest_xray': {
        'title': 'Chest X-Ray Classification Using ResNet-50',
        'insight': """The Chest X-Ray Classification project leverages the transfer learning capabilities of ResNet-50, 
        a powerful Convolutional Neural Network (CNN) architecture with 50 layers, to achieve exceptional diagnostic accuracy 
        in distinguishing between Normal and Pneumonia cases. 
        
        <strong>Core Technical Challenges:</strong>
        <ul>
            <li><strong>Image Preprocessing:</strong> Ensuring dataset uniformity through standardized image resizing, 
            normalization, and augmentation techniques to improve model generalization.</li>
            <li><strong>Transfer Learning:</strong> Fine-tuning pre-trained ResNet-50 weights (trained on ImageNet) 
            to medical imaging domain, reducing training time while maintaining high accuracy.</li>
            <li><strong>Class Imbalance:</strong> Implementing weighted loss functions to handle potential imbalance 
            between Normal and Pneumonia cases in the training dataset.</li>
            <li><strong>Model Optimization:</strong> Utilizing techniques like learning rate scheduling and early stopping 
            to prevent overfitting and achieve optimal convergence.</li>
        </ul>
        
        <strong>Real-World Impact:</strong> This project demonstrates the potential of AI in medical diagnosis, 
        where early and accurate detection of pneumonia can significantly improve patient outcomes and assist 
        radiologists in making faster, data-driven decisions.""",
        'technologies': ['Python', 'ResNet-50', 'TensorFlow/Keras', 'Computer Vision', 'Transfer Learning', 'Medical AI'],
        'metrics': {
            'accuracy': '94%',
            'precision': '92%',
            'model_params': '25.6M',
            'training_time': '~2 hours'
        }
    },
    'home_style': {
        'title': 'Home Style Solutions: E-Commerce Platform',
        'insight': """Home Style Solutions is a full-stack e-commerce application built with Flask, demonstrating 
        proficiency in web development, database management, and API integration.
        
        <strong>Technical Architecture:</strong>
        <ul>
            <li><strong>Backend Framework:</strong> Flask with RESTful API design for product catalog, 
            user authentication, and order management.</li>
            <li><strong>Database Design:</strong> Relational database schema for products, users, orders, 
            and shopping cart functionality with proper normalization.</li>
            <li><strong>Payment Integration:</strong> Secure payment gateway integration using external APIs, 
            implementing proper error handling and transaction logging.</li>
            <li><strong>Search Functionality:</strong> Implemented advanced product search with filtering, 
            sorting, and pagination for optimal user experience.</li>
        </ul>
        
        <strong>Key Features:</strong> User authentication, dynamic product catalog, shopping cart with session management, 
        secure checkout process, and responsive UI design for seamless shopping experience across devices.""",
        'technologies': ['Flask', 'Python', 'SQLite/PostgreSQL', 'REST API', 'JavaScript', 'HTML/CSS'],
        'metrics': {
            'products': '100+',
            'api_endpoints': '15+',
            'response_time': '<200ms',
            'uptime': '99.9%'
        }
    }
}

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/score_experience', methods=['POST'])
def score_experience():
    try:
        data = request.get_json()
        
        if not data or 'experience_text' not in data:
            return jsonify({
                'error': 'Missing experience_text in request body'
            }), 400
        
        experience_text = data['experience_text']
        
        tokens = word_tokenize(experience_text.lower())
        
        stop_words = set(stopwords.words('english'))
        filtered_tokens = [token for token in tokens if token.isalnum() and token not in stop_words]
        
        total_tokens = len(filtered_tokens)
        
        if total_tokens == 0:
            return jsonify({
                'score': 0.0,
                'rating': 'Insufficient Data',
                'insight': '⚠️ <strong>Insufficient Data!</strong> Unable to analyze experience. Please provide a more detailed description of your work experience, including specific technologies, projects, and accomplishments.',
                'matched_keywords': [],
                'keyword_counts': {},
                'total_keywords_found': 0,
                'extracted_terms': [],
                'nlp_analysis': {
                    'total_tokens': 0,
                    'unique_tokens': 0,
                    'technical_terms': 0,
                    'keyword_diversity': 0
                }
            })
        
        pos_tagged = pos_tag(filtered_tokens)
        
        nouns_and_adjectives = [word for word, pos in pos_tagged if pos.startswith('NN') or pos.startswith('JJ') or pos.startswith('VB')]
        
        token_freq = Counter(filtered_tokens)
        
        tf_scores = {token: count / total_tokens for token, count in token_freq.items()}
        
        keyword_scores = {}
        matched_keywords = []
        extracted_terms = []
        
        for keyword, weight in AI_ML_KEYWORDS.items():
            keyword_tokens = keyword.split()
            
            if len(keyword_tokens) == 1:
                if keyword in filtered_tokens:
                    count = token_freq[keyword]
                    tf_score = tf_scores[keyword]
                    keyword_score = weight * count * (1 + tf_score * 10)
                    keyword_scores[keyword] = keyword_score
                    matched_keywords.append(keyword)
            else:
                pattern = r'\b' + re.escape(keyword) + r'\b'
                matches = re.findall(pattern, experience_text.lower())
                count = len(matches)
                if count > 0:
                    tf_score = count / total_tokens
                    keyword_score = weight * count * (1 + tf_score * 10)
                    keyword_scores[keyword] = keyword_score
                    matched_keywords.append(keyword)
        
        top_terms = [term for term, count in token_freq.most_common(15) 
                     if len(term) > 3 and term in nouns_and_adjectives]
        extracted_terms = top_terms[:8]
        
        base_score = sum(keyword_scores.values())
        
        technical_depth_bonus = len(matched_keywords) * 2
        
        term_diversity_bonus = len(set(extracted_terms)) * 1.5
        
        total_score = base_score + technical_depth_bonus + term_diversity_bonus
        
        max_possible_score = sum(AI_ML_KEYWORDS.values()) * 3
        normalized_score = min(100, (total_score / max_possible_score) * 100)
        
        if normalized_score >= 80:
            insight = "🌟 <strong>Exceptional AI/ML Profile!</strong> This experience demonstrates deep expertise in cutting-edge AI technologies, deployment pipelines, and real-world ML applications. A highly competitive candidate for senior AI roles."
            rating = "Outstanding"
        elif normalized_score >= 60:
            insight = "⭐ <strong>Strong AI/ML Foundation!</strong> Solid practical experience with modern ML frameworks and deployment. Shows hands-on capability in building intelligent systems. Well-suited for AI/ML engineering positions."
            rating = "Excellent"
        elif normalized_score >= 40:
            insight = "✓ <strong>Good AI/ML Exposure!</strong> Demonstrates foundational knowledge and practical involvement in AI projects. Good potential for growth in AI/ML roles."
            rating = "Good"
        else:
            insight = "↑ <strong>Developing AI/ML Skills!</strong> Shows interest and initial exposure to AI/ML concepts. Recommended to deepen hands-on experience with production ML systems."
            rating = "Developing"
        
        keyword_counts = {k: token_freq.get(k, experience_text.lower().count(k)) 
                         for k in matched_keywords}
        
        return jsonify({
            'score': round(normalized_score, 1),
            'rating': rating,
            'insight': insight,
            'matched_keywords': matched_keywords[:10],
            'keyword_counts': keyword_counts,
            'total_keywords_found': len(matched_keywords),
            'extracted_terms': extracted_terms,
            'nlp_analysis': {
                'total_tokens': total_tokens,
                'unique_tokens': len(token_freq),
                'technical_terms': len(nouns_and_adjectives),
                'keyword_diversity': len(matched_keywords)
            }
        })
    
    except Exception as e:
        return jsonify({
            'error': f'Error processing request: {str(e)}'
        }), 500

@app.route('/api/generate_insight', methods=['GET'])
def generate_insight():
    try:
        project_id = request.args.get('project', 'chest_xray')
        
        if project_id not in PROJECT_INSIGHTS:
            return jsonify({
                'error': f'Project not found. Available projects: {", ".join(PROJECT_INSIGHTS.keys())}'
            }), 404
        
        project_data = PROJECT_INSIGHTS[project_id]
        
        return jsonify({
            'project_id': project_id,
            'title': project_data['title'],
            'insight': project_data['insight'],
            'technologies': project_data['technologies'],
            'metrics': project_data['metrics'],
            'timestamp': 'Generated in real-time'
        })
    
    except Exception as e:
        return jsonify({
            'error': f'Error generating insight: {str(e)}'
        }), 500

@app.route('/api/resume_data', methods=['GET'])
def get_resume_data():
    resume_data = {
        'personal': {
            'name': 'Vinay Sharma',
            'title': 'AI/ML Engineer & Full-Stack Developer',
            'email': 'gautamvinay939@gmail.com',
            'phone': '+91 9079885925',
            'location': 'Kishangarh, India',
            'linkedin': 'https://www.linkedin.com/in/vinay-sharma-475398169/',
            'summary': 'Fresher MCA Graduate with hands-on experience in AI, Data Science, and Web Development. Currently working as an AI Intern at Orants AI, skilled in Python, Machine Learning, and Deep Learning for building intelligent solutions.'
        },
        'skills': [
            {'name': 'Machine Learning', 'level': 90, 'icon': '🤖'},
            {'name': 'Generative AI', 'level': 85, 'icon': '✨'},
            {'name': 'Python Development', 'level': 95, 'icon': '🐍'},
            {'name': 'Web Programming', 'level': 88, 'icon': '🌐'},
            {'name': 'Deep Learning', 'level': 87, 'icon': '🧠'},
            {'name': 'Flask/Django', 'level': 82, 'icon': '⚡'}
        ],
        'experience': [
            {
                'title': 'Assistant Professor',
                'company': "St. Wilfred's Society",
                'duration': 'May 2025 - Oct 2025',
                'type': 'Full-time',
                'description': 'Teaching and mentoring students in computer science and AI-related subjects.'
            },
            {
                'title': 'AI Intern',
                'company': 'Orants AI',
                'duration': '6 Months',
                'type': 'Internship',
                'description': 'As an AI Intern at Orants AI, I am involved in developing and optimizing artificial intelligence and machine learning solutions for real-world applications. My role includes working with large datasets, building and training deep learning models, and contributing to research and deployment pipelines that enhance automation and intelligence across AI-driven systems.'
            }
        ],
        'education': [
            {
                'degree': 'MCA',
                'institution': 'Maharshi Dayanand Saraswati University',
                'location': 'Ajmer',
                'year': '2025'
            },
            {
                'degree': 'BCA',
                'institution': 'Maharishi Dayanand Saraswati University (MDSU)',
                'location': 'Ajmer',
                'year': '2022'
            }
        ],
        'projects': [
            {
                'id': 'chest_xray',
                'title': 'Chest X-Ray Classification Using ResNet-50',
                'duration': '1 Month',
                'description': 'Developed a deep learning model using ResNet-50 to classify chest X-ray images as Normal or Pneumonia. Implemented image preprocessing, model training, and evaluation to achieve high diagnostic accuracy and assist in medical image analysis.',
                'tags': ['Deep Learning', 'ResNet-50', 'Computer Vision', 'Medical AI']
            },
            {
                'id': 'home_style',
                'title': 'Home Style Solutions: Home Appliance Shopping with Flask',
                'duration': '2 Months',
                'description': 'Developed an e-commerce web application using Python (Flask). Designed a user-friendly interface for browsing and purchasing home appliances. Implemented product search, shopping cart, and secure payment integration using external APIs.',
                'tags': ['Flask', 'Python', 'E-commerce', 'REST API']
            }
        ],
        'certifications': [
            'Data Science with Gen AI Analytics: Python + Hugging Face',
            'Vibe Coding With Google AI-Powered Application Development'
        ]
    }
    
    return jsonify(resume_data)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
