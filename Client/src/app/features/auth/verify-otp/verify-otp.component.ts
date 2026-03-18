import { Component, ElementRef, OnInit, QueryList, ViewChildren, ViewContainerRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FeaturesService } from '../../services/features.service';

@Component({
  selector: 'app-verify-otp',
  templateUrl: './verify-otp.component.html',
  styleUrls: ['./verify-otp.component.scss']
})
export class VerifyOtpComponent implements OnInit {
  email: string = '';
  otp: string[] = ['','','','','',''];
  otpArray = Array(6);
  countdown: number = 300;
  countdownDisplay: string = '05:00';
  isExpired: boolean = false;
  errorMessage: string = '';
  canResend: boolean = false;
  maskedEmail: string = '';

  @ViewChildren('otpInput') otpInputs!: QueryList<ElementRef>;

  constructor(private route: ActivatedRoute,
              private router: Router,
              private featureService: FeaturesService
  ){}

  ngOnInit(): void {
    const email = localStorage.getItem('email');

    if(!email){
      this.errorMessage = 'Missing Email. Please register again';
    }

    this.maskedEmail = this.maskEmail(email);
    this.startCountdown();
  }

  moveFocus(event: KeyboardEvent, index: number){
    const input = event.target as HTMLInputElement
    if(input.value.length === 1 && index < 5){
      this.otpInputs.toArray()[index+1].nativeElement.focus();
    }
    else if(event.key === 'Backspace' && index > 0){
      this.otpInputs.toArray()[index-1].nativeElement.focus();
    }
  }

  verifyOtp():void{
    const enteredOtp = this.otp.join('');
    if(enteredOtp.length < 6){
      this.errorMessage = 'Please enter the complete 6 digit OTP.';
    }
    console.log('OTP to be sent to API');
    const email = localStorage.getItem('email');

    if(!email){
      this.errorMessage = 'Email not found. Please try again';
      return;
    }

    const payload = {email, otp: enteredOtp};

    this.featureService.verifyOtp(payload).subscribe({
      next: (res)=>{
        console.log('OTP verified successfully');
        alert('OTP Verified Successfully! Redirecting to login.... ')

        this.router.navigate(['/feature/login']);
      },
      error: (err) =>{
        console.error(err);
        this.errorMessage = 'Invalid OTP or expired'
      }
    });
  }

  resendOtp(): void{
    this.canResend = false;
    this.countdown = 300;
    this.startCountdown();

    //Resend OTP API call
    this.featureService.resendOtp().subscribe({
      next: () => console.log('OTP resent'),
      error: () => this.errorMessage = 'Failed to resend OTP. Try again.'
    });
  }

  goBack(): void{
    this.router.navigate(['/feature/register']);
  }

  startCountdown(): void{
    const timer = setInterval(()=>{
      if(this.countdown > 0){
        this.countdown--;
        this.countdownDisplay = this.formatTime(this.countdown);
      }
      else{
        this.isExpired = true;
        clearInterval(timer);
        this.canResend = true;
      }
    },1000);
  }

  formatTime(seconds: number): string{
    const m = Math.floor(seconds/60).toString().padStart(2,'0');
    const s = (seconds%60).toString().padStart(2,'0');
    return `${m}:${s}`;
  }

  maskEmail(email: string | null): string{
    if(email){
      const[local,domain] = email.split('@');
      return local[0]+ '*****' +local.slice(-1)+'@'+domain;
    }
    else{
      this.errorMessage = 'Email is not passsed successfully for masking';
      return this.errorMessage;
    }
  }

  //Do the verify ts file and think about how we can verify the otp?
}
