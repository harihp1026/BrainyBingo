import { Component } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-aitest',
  templateUrl: './aitest.component.html',
  styleUrls: ['./aitest.component.scss']
})
export class AitestComponent {

  gender = '';
  profession = '';
  experience = '';
  description = '';

  //vicky
  genderForTitle = '';
  selectedTitle = '';
  generatedFunction = '';
  generatedExplanation = '';
  isLoading = false;

  constructor(private http: HttpClient) { }

  generateDescription() {
    if (!this.gender || !this.profession || !this.experience) return;

    const prompt = `Generate a short professional summary for a ${this.gender} ${this.profession} with ${this.experience} years of experience.`;

    //taken from browser related to claude ai and it is anthropic developed text reponse API.
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'x-api-key': '',  // Replace with your actual Claude key
      'anthropic-version': '2023-06-01'
    });

    const body = {
      model: 'claude-3-haiku-20240307', // or 'claude-3-sonnet-20240229'
      max_tokens: 1000,
      temperature: 0.7,
      messages: [
        {
          role: "user",
          content: prompt
        }
      ]
    };

    this.http.post<any>('https://thingproxy.freeboard.io/fetch/https://api.anthropic.com/v1/messages', body, { headers })
      .subscribe({
        next: (res) => {
          console.log("Claude API response:", res);
          const fullText = res.content?.[0]?.text || '';
          const cleanedText = this.cleanDescription(fullText);
          this.description = cleanedText;
        },
        error: (err) => {
          console.error('Claude API error', err);
          this.description = "Error generating description.";
        }
      });
  }
  cleanDescription(text: string): string {
    // 1. Remove introductory line (before first colon + newline)
    const parts = text.split(/:\s*\n|\n\n/); // Split on colon + new line or double line break
    let mainContent = parts.length > 1 ? parts.slice(1).join(' ') : text;

    // 2. Trim to 500 words
    const words = mainContent.trim().split(/\s+/);
    if (words.length > 500) {
      mainContent = words.slice(0, 500).join(' ') + '...';
    }

    return mainContent.trim();
  }

  generateCodeFromGender() {
    if (!this.genderForTitle) return;

    // Auto-select radio based on gender
    this.selectedTitle = this.genderForTitle === 'Male' ? 'Mr' : 'Mrs';

    const prompt = `
I want to auto-select a title (Mr/Mrs) based on a selected gender (Male/Female) using Angular.

Please do the following:
1. Write a simple TypeScript function that sets 'Mr' if the gender is 'Male' and 'Mrs' if it's 'Female'.
2. Then write a plain English explanation of what this function does.

IMPORTANT: 
- First output the function as plain text (not inside a code block), then
- Add the delimiter: ===END_FUNCTION===
- Then provide the English explanation (also plain text, no code block).

Strictly follow this format.
`;

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'x-api-key': '', // use your Claude key
      'anthropic-version': '2023-06-01'
    });

    const body = {
      model: 'claude-3-haiku-20240307',
      max_tokens: 800,
      temperature: 0.3,
      messages: [
        {
          role: "user",
          content: prompt
        }
      ]
    };

    this.isLoading = true;

    this.http.post<any>(
      'https://thingproxy.freeboard.io/fetch/https://api.anthropic.com/v1/messages',
      body,
      { headers }
    ).subscribe({
      next: (res) => {
        const content = res.content?.[0]?.text || '';

        // Split using the delimiter
        const [func, explanation] = content.split('===END_FUNCTION===');

        this.generatedFunction = func?.trim() || 'Function not found.';
        this.generatedExplanation = explanation?.trim() || 'Explanation not found.';
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Claude code-gen error:', err);
        this.generatedFunction = 'Error generating function.';
        this.generatedExplanation = 'Error generating explanation.';
        this.isLoading = false;
      }
    });
  }


}