# AI Recommendation API Documentation

## Overview

The AI Recommendation system uses Natural Language Processing (NLP) to analyze user search history and provide personalized tutor recommendations. The system learns from user behavior patterns to improve recommendation accuracy over time.

## Features

- **Search History Tracking**: Automatically tracks user search queries and filters
- **NLP Analysis**: Extracts keywords, subjects, and user intent from search patterns
- **Personalized Recommendations**: Scores tutors based on user preferences and behavior
- **Similar Tutor Discovery**: Finds tutors with similar profiles to ones the user views
- **User Profiling**: Builds preference profiles based on search history

## API Endpoints

### 1. Get Personalized Recommendations

```http
GET /api/recommendations/recommendations?limit=10
```

**Response:**
```json
{
  "success": true,
  "data": {
    "recommendations": [
      {
        "id": "tutor_id",
        "user": { "name": "John Doe", "email": "john@example.com" },
        "bio": "Experienced math tutor...",
        "subjects": "math algebra calculus",
        "hourlyRate": 50,
        "experienceYears": 5,
        "location": "New York",
        "score": 85
      }
    ],
    "userProfile": {
      "subjects": { "math": 3, "science": 2 },
      "preferences": { "algebra": 2, "experienced": 1 },
      "intent": "quality_focused",
      "searchCount": 15
    },
    "totalTutors": 50
  }
}
```

### 2. Track Search (Manual)

```http
POST /api/recommendations/track-search
```

**Body:**
```json
{
  "query": "math tutor for calculus",
  "filters": {
    "subject": "math",
    "location": "New York",
    "maxRate": 60
  }
}
```

### 3. Get Similar Tutors

```http
GET /api/recommendations/similar-tutors/:tutorId?limit=5
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "similar_tutor_id",
      "bio": "Math and physics tutor...",
      "subjects": "math physics algebra",
      "similarity": 75
    }
  ]
}
```

### 4. Get User Profile

```http
GET /api/recommendations/user-profile
```

**Response:**
```json
{
  "success": true,
  "data": {
    "subjects": { "math": 3, "programming": 2 },
    "preferences": { "algebra": 2, "javascript": 1 },
    "intent": "active_searcher",
    "searchCount": 20
  }
}
```

### 5. Get Search History

```http
GET /api/recommendations/search-history?limit=20
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "search_id",
      "query": "experienced math tutor",
      "filters": "{\"subject\":\"math\",\"experience\":5}",
      "timestamp": "2024-01-15T10:30:00Z"
    }
  ]
}
```

## NLP Processing

### Keyword Extraction
- Tokenizes search queries
- Removes stopwords
- Applies stemming (Porter Stemmer)
- Extracts nouns and adjectives using compromise.js

### Subject Identification
Maps keywords to subject categories:
- **Math**: math, algebra, calculus, geometry, statistics
- **Science**: physics, chemistry, biology, astronomy
- **English**: literature, writing, grammar, reading
- **Programming**: code, javascript, python, web development
- **History**: history, geography, social studies
- **Languages**: spanish, french, german, chinese

### User Intent Analysis
- **price_sensitive**: Searches for cost-related terms
- **quality_focused**: Looks for experience/expertise
- **active_searcher**: High search frequency
- **general**: Default behavior

## Scoring Algorithm

Tutor scores are calculated based on:

1. **Subject Matching** (10 points per match)
2. **Keyword Frequency** (2 points per occurrence)
3. **Experience Bonus** (2 points per year, max 10)
4. **Intent Adjustments**:
   - Price-sensitive: Rate-based bonus
   - Quality-focused: Experience bonus (3 points per year)

## Automatic Search Tracking

The system automatically tracks searches when users:
- Visit `/api/tutors/search` endpoints
- Include search parameters (`q`, `search`, `subject`, etc.)

## Database Schema

### SearchHistory Model
```prisma
model SearchHistory {
  id        String   @id @default(cuid())
  userId    String
  query     String
  filters   String?  // JSON string
  timestamp DateTime @default(now())
  user      User     @relation(fields: [userId], references: [id])
}
```

## Installation & Setup

1. Install dependencies:
```bash
npm install natural node-nlp compromise stopword
```

2. Run database migration:
```bash
npx prisma migrate dev
```

3. Generate Prisma client:
```bash
npx prisma generate
```

## Usage Examples

### Frontend Integration

```javascript
// Get recommendations
const getRecommendations = async () => {
  const response = await fetch('/api/recommendations/recommendations');
  const data = await response.json();
  return data.data.recommendations;
};

// Track search manually (optional - automatic tracking available)
const trackSearch = async (query, filters) => {
  await fetch('/api/recommendations/track-search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, filters })
  });
};

// Get similar tutors
const getSimilarTutors = async (tutorId) => {
  const response = await fetch(`/api/recommendations/similar-tutors/${tutorId}`);
  return await response.json();
};
```

## Performance Considerations

- NLP processing is optimized for English language
- Search history is limited to recent queries for performance
- Recommendations are cached for 5 minutes
- Similarity calculations use efficient scoring algorithms

## Future Enhancements

- Multi-language support
- Machine learning model for improved predictions
- Real-time recommendation updates
- Collaborative filtering based on similar users
- Content-based filtering using tutor profiles
