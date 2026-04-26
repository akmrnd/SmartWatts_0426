import svgPaths from "./svg-liib91h7wo";

function Icon() {
  return (
    <div className="h-[23.992px] overflow-clip relative shrink-0 w-full" data-name="Icon">
      <div className="absolute inset-[8.32%_12.49%]" data-name="Vector">
        <div className="absolute inset-[-5%_-5.55%]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20 22">
            <path d={svgPaths.p3d3aa400} id="Vector" stroke="var(--stroke-0, white)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.99935" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function Container() {
  return (
    <div className="relative rounded-[12px] shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1),0px_4px_6px_-4px_rgba(0,0,0,0.1)] shrink-0 size-[39.962px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid box-border content-stretch flex flex-col items-start pb-0 pt-[7.985px] px-[7.985px] relative size-[39.962px]">
        <Icon />
      </div>
    </div>
  );
}

function Heading1() {
  return (
    <div className="h-[31.977px] relative shrink-0 w-[122.229px]" data-name="Heading 1">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid box-border content-stretch flex h-[31.977px] items-start relative w-[122.229px]">
        <p className="font-['Arial:Regular',sans-serif] leading-[32px] not-italic relative shrink-0 text-[24px] text-nowrap text-slate-900 whitespace-pre">SmartWatts</p>
      </div>
    </div>
  );
}

function Container1() {
  return (
    <div className="h-[39.962px] relative shrink-0 w-[170.177px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid box-border content-stretch flex gap-[7.985px] h-[39.962px] items-center relative w-[170.177px]">
        <Container />
        <Heading1 />
      </div>
    </div>
  );
}

function Icon1() {
  return (
    <div className="relative shrink-0 size-[15.989px]" data-name="Icon">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 16">
        <g id="Icon">
          <path d={svgPaths.peb2c500} id="Vector" stroke="var(--stroke-0, #0F172A)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.33239" />
        </g>
      </svg>
    </div>
  );
}

function Button() {
  return (
    <div className="bg-sky-50 relative rounded-[3.96025e+07px] shrink-0 size-[35.998px]" data-name="Button">
      <div aria-hidden="true" className="absolute border-[1.18px] border-slate-300 border-solid inset-0 pointer-events-none rounded-[3.96025e+07px]" />
      <div className="bg-clip-padding border-0 border-[transparent] border-solid box-border content-stretch flex items-center justify-center pl-[1.18px] pr-[1.199px] py-[1.18px] relative size-[35.998px]">
        <Icon1 />
      </div>
    </div>
  );
}

function Container2() {
  return (
    <div className="absolute content-stretch flex h-[39.962px] items-center justify-between left-[15.99px] top-[23.99px] w-[338.62px]" data-name="Container">
      <Container1 />
      <Button />
    </div>
  );
}

function Badge() {
  return (
    <div className="absolute bg-[#cefafe] h-[22.351px] left-[67.57px] rounded-[10px] top-[3.91px] w-[203.464px]" data-name="Badge">
      <div className="h-[22.351px] overflow-clip relative rounded-[inherit] w-[203.464px]">
        <p className="absolute font-['Arial:Regular',sans-serif] leading-[16px] left-[calc(50%+0.21px)] not-italic text-[#005f78] text-[12px] text-center text-nowrap top-[calc(50%-8.028px)] translate-x-[-50%] whitespace-pre">Smart Home Energy Management</p>
      </div>
      <div aria-hidden="true" className="absolute border-[#a2f4fd] border-[1.18px] border-solid inset-0 pointer-events-none rounded-[10px]" />
    </div>
  );
}

function Text() {
  return (
    <div className="absolute h-[41.475px] left-0 top-[37.49px] w-[338.62px]" data-name="Text">
      <p className="absolute bg-clip-text font-['Arial:Regular',sans-serif] leading-[37.5px] left-[169.43px] not-italic text-[30px] text-[rgba(0,0,0,0)] text-center text-nowrap top-[0.8px] translate-x-[-50%] whitespace-pre" style={{ WebkitTextFillColor: "transparent", backgroundImage: "linear-gradient(90deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0) 100%), linear-gradient(90deg, rgb(0, 146, 184) 0%, rgb(0, 150, 137) 100%)" }}>
        Electricity Usage
      </p>
    </div>
  );
}

function Heading2() {
  return (
    <div className="absolute h-[78.966px] left-0 top-[54.25px] w-[338.62px]" data-name="Heading 2">
      <p className="absolute font-['Arial:Regular',sans-serif] leading-[37.5px] left-[170.18px] not-italic text-[30px] text-center text-nowrap text-slate-900 top-[-3.18px] translate-x-[-50%] whitespace-pre">Take Control of Your</p>
      <Text />
    </div>
  );
}

function Paragraph() {
  return (
    <div className="absolute h-[104.009px] left-0 top-[161.21px] w-[338.62px]" data-name="Paragraph">
      <p className="absolute font-['Arial:Regular',sans-serif] leading-[26px] left-[169.54px] not-italic text-[16px] text-center text-slate-500 top-[-1.64px] translate-x-[-50%] w-[307px]">{`Monitor, control, and optimize your home's electricity consumption with our intelligent mobile platform. Prevent overloads, save money, and protect your appliances.`}</p>
    </div>
  );
}

function LandingPage() {
  return (
    <div className="content-stretch flex h-[31.977px] items-start relative shrink-0 w-full" data-name="LandingPage">
      <p className="basis-0 bg-clip-text font-['Arial:Regular',sans-serif] grow leading-[32px] min-h-px min-w-px not-italic relative shrink-0 text-[24px] text-[rgba(0,0,0,0)] text-center" style={{ WebkitTextFillColor: "transparent", backgroundImage: "linear-gradient(90deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0) 100%), linear-gradient(90deg, rgb(0, 146, 184) 0%, rgb(0, 150, 137) 100%)" }}>
        30%
      </p>
    </div>
  );
}

function LandingPage1() {
  return (
    <div className="h-[16.007px] relative shrink-0 w-full" data-name="LandingPage">
      <p className="absolute font-['Arial:Regular',sans-serif] leading-[16px] left-[51.03px] not-italic text-[12px] text-center text-nowrap text-slate-500 top-[-2.18px] translate-x-[-50%] whitespace-pre">Bill Reduction</p>
    </div>
  );
}

function Container3() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[3.983px] h-[51.968px] items-start left-0 top-[23.99px] w-[102.202px]" data-name="Container">
      <LandingPage />
      <LandingPage1 />
    </div>
  );
}

function LandingPage2() {
  return (
    <div className="content-stretch flex h-[31.977px] items-start relative shrink-0 w-full" data-name="LandingPage">
      <p className="basis-0 bg-clip-text font-['Arial:Regular',sans-serif] grow leading-[32px] min-h-px min-w-px not-italic relative shrink-0 text-[24px] text-[rgba(0,0,0,0)] text-center" style={{ WebkitTextFillColor: "transparent", backgroundImage: "linear-gradient(90deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0) 100%), linear-gradient(90deg, rgb(0, 150, 137) 0%, rgb(0, 153, 102) 100%)" }}>
        24/7
      </p>
    </div>
  );
}

function LandingPage3() {
  return (
    <div className="h-[16.007px] relative shrink-0 w-full" data-name="LandingPage">
      <p className="absolute font-['Arial:Regular',sans-serif] leading-[16px] left-[51.85px] not-italic text-[12px] text-center text-nowrap text-slate-500 top-[-2.18px] translate-x-[-50%] whitespace-pre">Monitoring</p>
    </div>
  );
}

function Container4() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[3.983px] h-[51.968px] items-start left-[118.19px] top-[23.99px] w-[102.22px]" data-name="Container">
      <LandingPage2 />
      <LandingPage3 />
    </div>
  );
}

function LandingPage4() {
  return (
    <div className="content-stretch flex h-[31.977px] items-start relative shrink-0 w-full" data-name="LandingPage">
      <p className="basis-0 bg-clip-text font-['Arial:Regular',sans-serif] grow leading-[32px] min-h-px min-w-px not-italic relative shrink-0 text-[24px] text-[rgba(0,0,0,0)] text-center" style={{ WebkitTextFillColor: "transparent", backgroundImage: "linear-gradient(90deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0) 100%), linear-gradient(90deg, rgb(0, 153, 102) 0%, rgb(0, 146, 184) 100%)" }}>
        Auto
      </p>
    </div>
  );
}

function LandingPage5() {
  return (
    <div className="h-[16.007px] relative shrink-0 w-full" data-name="LandingPage">
      <p className="absolute font-['Arial:Regular',sans-serif] leading-[16px] left-[51.31px] not-italic text-[12px] text-center text-nowrap text-slate-500 top-[-2.18px] translate-x-[-50%] whitespace-pre">Protection</p>
    </div>
  );
}

function Container5() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[3.983px] h-[51.968px] items-start left-[236.4px] top-[23.99px] w-[102.202px]" data-name="Container">
      <LandingPage4 />
      <LandingPage5 />
    </div>
  );
}

function Container6() {
  return (
    <div className="absolute h-[99.952px] left-0 top-[293.22px] w-[338.62px]" data-name="Container">
      <Container3 />
      <Container4 />
      <Container5 />
    </div>
  );
}

function Container7() {
  return (
    <div className="absolute h-[393.17px] left-[15.99px] top-[119.94px] w-[338.62px]" data-name="Container">
      <Badge />
      <Heading2 />
      <Paragraph />
      <Container6 />
    </div>
  );
}

function Heading3() {
  return (
    <div className="h-[24.011px] relative shrink-0 w-full" data-name="Heading 3">
      <p className="absolute font-['Arial:Regular',sans-serif] leading-[24px] left-[169.77px] not-italic text-[16px] text-center text-nowrap text-slate-900 top-[-1.82px] translate-x-[-50%] whitespace-pre">Key Features</p>
    </div>
  );
}

function Icon2() {
  return (
    <div className="relative shrink-0 size-[23.992px]" data-name="Icon">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 24 24">
        <g id="Icon">
          <path d={svgPaths.p40d4c00} id="Vector" stroke="var(--stroke-0, #0092B8)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.99935" />
        </g>
      </svg>
    </div>
  );
}

function LandingPage6() {
  return (
    <div className="h-[23.992px] relative shrink-0 w-full" data-name="LandingPage">
      <div className="flex flex-row justify-center size-full">
        <div className="box-border content-stretch flex h-[23.992px] items-start justify-center pl-0 pr-[0.018px] py-0 relative w-full">
          <Icon2 />
        </div>
      </div>
    </div>
  );
}

function LandingPage7() {
  return (
    <div className="h-[39.981px] relative shrink-0 w-full" data-name="LandingPage">
      <p className="absolute font-['Arial:Regular',sans-serif] leading-[20px] left-[60.76px] not-italic text-[14px] text-center text-slate-900 top-[-2px] translate-x-[-50%] w-[70px]">Real-Time Monitoring</p>
    </div>
  );
}

function LandingPage8() {
  return (
    <div className="h-[58.477px] relative shrink-0 w-full" data-name="LandingPage">
      <p className="absolute font-['Arial:Regular',sans-serif] leading-[19.5px] left-[60.82px] not-italic text-[12px] text-center text-slate-500 top-[-1.82px] translate-x-[-50%] w-[116px]">Track electricity usage of all your appliances in real-time</p>
    </div>
  );
}

function CardContent() {
  return (
    <div className="h-[190.407px] relative shrink-0 w-[160.956px]" data-name="CardContent">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid box-border content-stretch flex flex-col gap-[11.987px] h-[190.407px] items-start pb-0 pt-[19.99px] px-[19.99px] relative w-[160.956px]">
        <LandingPage6 />
        <LandingPage7 />
        <LandingPage8 />
      </div>
    </div>
  );
}

function Card() {
  return (
    <div className="absolute bg-[rgba(255,255,255,0.8)] box-border content-stretch flex flex-col h-[192.768px] items-start left-0 p-[1.18px] rounded-[16px] top-0 w-[163.317px]" data-name="Card">
      <div aria-hidden="true" className="absolute border-[1.18px] border-slate-300 border-solid inset-0 pointer-events-none rounded-[16px] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.1),0px_1px_2px_-1px_rgba(0,0,0,0.1)]" />
      <CardContent />
    </div>
  );
}

function Icon3() {
  return (
    <div className="relative shrink-0 size-[23.992px]" data-name="Icon">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 24 24">
        <g id="Icon">
          <path d={svgPaths.p1de4a3c0} id="Vector" stroke="var(--stroke-0, #0092B8)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.99935" />
        </g>
      </svg>
    </div>
  );
}

function LandingPage9() {
  return (
    <div className="h-[23.992px] relative shrink-0 w-full" data-name="LandingPage">
      <div className="flex flex-row justify-center size-full">
        <div className="box-border content-stretch flex h-[23.992px] items-start justify-center pl-0 pr-[0.018px] py-0 relative w-full">
          <Icon3 />
        </div>
      </div>
    </div>
  );
}

function LandingPage10() {
  return (
    <div className="content-stretch flex h-[19.99px] items-start relative shrink-0 w-full" data-name="LandingPage">
      <p className="basis-0 font-['Arial:Regular',sans-serif] grow leading-[20px] min-h-px min-w-px not-italic relative shrink-0 text-[14px] text-center text-slate-900">Auto Protection</p>
    </div>
  );
}

function LandingPage11() {
  return (
    <div className="h-[77.97px] relative shrink-0 w-full" data-name="LandingPage">
      <p className="absolute font-['Arial:Regular',sans-serif] leading-[19.5px] left-[60.94px] not-italic text-[12px] text-center text-slate-500 top-[-1.82px] translate-x-[-50%] w-[111px]">Automatic shutdown when appliances exceed safe usage limits</p>
    </div>
  );
}

function CardContent1() {
  return (
    <div className="h-[189.909px] relative shrink-0 w-[160.956px]" data-name="CardContent">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid box-border content-stretch flex flex-col gap-[11.987px] h-[189.909px] items-start pb-0 pt-[19.99px] px-[19.99px] relative w-[160.956px]">
        <LandingPage9 />
        <LandingPage10 />
        <LandingPage11 />
      </div>
    </div>
  );
}

function Card1() {
  return (
    <div className="absolute bg-[rgba(255,255,255,0.8)] box-border content-stretch flex flex-col h-[192.27px] items-start left-[175.3px] p-[1.18px] rounded-[16px] top-0 w-[163.317px]" data-name="Card">
      <div aria-hidden="true" className="absolute border-[1.18px] border-slate-300 border-solid inset-0 pointer-events-none rounded-[16px] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.1),0px_1px_2px_-1px_rgba(0,0,0,0.1)]" />
      <CardContent1 />
    </div>
  );
}

function Icon4() {
  return (
    <div className="relative shrink-0 size-[23.992px]" data-name="Icon">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 24 24">
        <g id="Icon">
          <path d={svgPaths.p3341d380} id="Vector" stroke="var(--stroke-0, #0092B8)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.99935" />
          <path d={svgPaths.p32dbb080} id="Vector_2" stroke="var(--stroke-0, #0092B8)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.99935" />
        </g>
      </svg>
    </div>
  );
}

function LandingPage12() {
  return (
    <div className="h-[23.992px] relative shrink-0 w-full" data-name="LandingPage">
      <div className="flex flex-row justify-center size-full">
        <div className="box-border content-stretch flex h-[23.992px] items-start justify-center pl-0 pr-[0.018px] py-0 relative w-full">
          <Icon4 />
        </div>
      </div>
    </div>
  );
}

function LandingPage13() {
  return (
    <div className="content-stretch flex h-[19.99px] items-start relative shrink-0 w-full" data-name="LandingPage">
      <p className="basis-0 font-['Arial:Regular',sans-serif] grow leading-[20px] min-h-px min-w-px not-italic relative shrink-0 text-[14px] text-center text-slate-900">Smart Alerts</p>
    </div>
  );
}

function LandingPage14() {
  return (
    <div className="h-[77.97px] relative shrink-0 w-full" data-name="LandingPage">
      <p className="absolute font-['Arial:Regular',sans-serif] leading-[19.5px] left-[60.84px] not-italic text-[12px] text-center text-slate-500 top-[-1.82px] translate-x-[-50%] w-[100px]">Get instant notifications about high electricity consumption</p>
    </div>
  );
}

function CardContent2() {
  return (
    <div className="h-[189.909px] relative shrink-0 w-[160.956px]" data-name="CardContent">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid box-border content-stretch flex flex-col gap-[11.987px] h-[189.909px] items-start pb-0 pt-[19.99px] px-[19.99px] relative w-[160.956px]">
        <LandingPage12 />
        <LandingPage13 />
        <LandingPage14 />
      </div>
    </div>
  );
}

function Card2() {
  return (
    <div className="absolute bg-[rgba(255,255,255,0.8)] box-border content-stretch flex flex-col h-[192.27px] items-start left-0 p-[1.18px] rounded-[16px] top-[204.75px] w-[163.317px]" data-name="Card">
      <div aria-hidden="true" className="absolute border-[1.18px] border-slate-300 border-solid inset-0 pointer-events-none rounded-[16px] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.1),0px_1px_2px_-1px_rgba(0,0,0,0.1)]" />
      <CardContent2 />
    </div>
  );
}

function Icon5() {
  return (
    <div className="relative shrink-0 size-[23.992px]" data-name="Icon">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 24 24">
        <g id="Icon">
          <path d={svgPaths.p32683380} id="Vector" stroke="var(--stroke-0, #0092B8)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.99935" />
          <path d={svgPaths.p3eb19540} id="Vector_2" stroke="var(--stroke-0, #0092B8)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.99935" />
        </g>
      </svg>
    </div>
  );
}

function LandingPage15() {
  return (
    <div className="h-[23.992px] relative shrink-0 w-full" data-name="LandingPage">
      <div className="flex flex-row justify-center size-full">
        <div className="box-border content-stretch flex h-[23.992px] items-start justify-center pl-0 pr-[0.018px] py-0 relative w-full">
          <Icon5 />
        </div>
      </div>
    </div>
  );
}

function LandingPage16() {
  return (
    <div className="content-stretch flex h-[19.99px] items-start relative shrink-0 w-full" data-name="LandingPage">
      <p className="basis-0 font-['Arial:Regular',sans-serif] grow leading-[20px] min-h-px min-w-px not-italic relative shrink-0 text-[14px] text-center text-slate-900">Cost Savings</p>
    </div>
  );
}

function LandingPage17() {
  return (
    <div className="h-[58.477px] relative shrink-0 w-full" data-name="LandingPage">
      <p className="absolute font-['Arial:Regular',sans-serif] leading-[19.5px] left-[60.72px] not-italic text-[12px] text-center text-slate-500 top-[-1.82px] translate-x-[-50%] w-[120px]">Reduce your electricity bills with intelligent usage insights</p>
    </div>
  );
}

function CardContent3() {
  return (
    <div className="h-[170.417px] relative shrink-0 w-[160.956px]" data-name="CardContent">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid box-border content-stretch flex flex-col gap-[11.987px] h-[170.417px] items-start pb-0 pt-[19.99px] px-[19.99px] relative w-[160.956px]">
        <LandingPage15 />
        <LandingPage16 />
        <LandingPage17 />
      </div>
    </div>
  );
}

function Card3() {
  return (
    <div className="absolute bg-[rgba(255,255,255,0.8)] box-border content-stretch flex flex-col h-[192px] items-start left-[175.01px] p-[1.18px] rounded-[16px] top-[204.89px] w-[164px]" data-name="Card">
      <div aria-hidden="true" className="absolute border-[1.18px] border-slate-300 border-solid inset-0 pointer-events-none rounded-[16px] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.1),0px_1px_2px_-1px_rgba(0,0,0,0.1)]" />
      <CardContent3 />
    </div>
  );
}

function Icon6() {
  return (
    <div className="relative shrink-0 size-[23.992px]" data-name="Icon">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 24 24">
        <g id="Icon">
          <path d={svgPaths.p8ea8000} id="Vector" stroke="var(--stroke-0, #0092B8)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.99935" />
          <path d="M11.9961 17.9942H12.0061" id="Vector_2" stroke="var(--stroke-0, #0092B8)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.99935" />
        </g>
      </svg>
    </div>
  );
}

function LandingPage18() {
  return (
    <div className="h-[23.992px] relative shrink-0 w-full" data-name="LandingPage">
      <div className="flex flex-row justify-center size-full">
        <div className="box-border content-stretch flex h-[23.992px] items-start justify-center pl-0 pr-[0.018px] py-0 relative w-full">
          <Icon6 />
        </div>
      </div>
    </div>
  );
}

function LandingPage19() {
  return (
    <div className="content-stretch flex h-[19.99px] items-start relative shrink-0 w-full" data-name="LandingPage">
      <p className="basis-0 font-['Arial:Regular',sans-serif] grow leading-[20px] min-h-px min-w-px not-italic relative shrink-0 text-[14px] text-center text-slate-900">Mobile Control</p>
    </div>
  );
}

function LandingPage20() {
  return (
    <div className="h-[58.477px] relative shrink-0 w-full" data-name="LandingPage">
      <p className="absolute font-['Arial:Regular',sans-serif] leading-[19.5px] left-[60.76px] not-italic text-[12px] text-center text-slate-500 top-[-1.82px] translate-x-[-50%] w-[112px]">Control and monitor your appliances from anywhere</p>
    </div>
  );
}

function CardContent4() {
  return (
    <div className="h-[170.417px] relative shrink-0 w-[160.956px]" data-name="CardContent">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid box-border content-stretch flex flex-col gap-[11.987px] h-[170.417px] items-start pb-0 pt-[19.99px] px-[19.99px] relative w-[160.956px]">
        <LandingPage18 />
        <LandingPage19 />
        <LandingPage20 />
      </div>
    </div>
  );
}

function Card4() {
  return (
    <div className="absolute bg-[rgba(255,255,255,0.8)] box-border content-stretch flex flex-col h-[172.777px] items-start left-0 p-[1.18px] rounded-[16px] top-[409.01px] w-[163.317px]" data-name="Card">
      <div aria-hidden="true" className="absolute border-[1.18px] border-slate-300 border-solid inset-0 pointer-events-none rounded-[16px] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.1),0px_1px_2px_-1px_rgba(0,0,0,0.1)]" />
      <CardContent4 />
    </div>
  );
}

function Icon7() {
  return (
    <div className="relative shrink-0 size-[23.992px]" data-name="Icon">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 24 24">
        <g id="Icon">
          <path d="M11.9961 1.99935V11.9961" id="Vector" stroke="var(--stroke-0, #0092B8)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.99935" />
          <path d={svgPaths.p36186cc0} id="Vector_2" stroke="var(--stroke-0, #0092B8)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.99935" />
        </g>
      </svg>
    </div>
  );
}

function LandingPage21() {
  return (
    <div className="h-[23.992px] relative shrink-0 w-full" data-name="LandingPage">
      <div className="flex flex-row justify-center size-full">
        <div className="box-border content-stretch flex h-[23.992px] items-start justify-center pl-0 pr-[0.018px] py-0 relative w-full">
          <Icon7 />
        </div>
      </div>
    </div>
  );
}

function LandingPage22() {
  return (
    <div className="content-stretch flex h-[19.99px] items-start relative shrink-0 w-full" data-name="LandingPage">
      <p className="basis-0 font-['Arial:Regular',sans-serif] grow leading-[20px] min-h-px min-w-px not-italic relative shrink-0 text-[14px] text-center text-slate-900">Remote Control</p>
    </div>
  );
}

function LandingPage23() {
  return (
    <div className="h-[58.477px] relative shrink-0 w-full" data-name="LandingPage">
      <p className="absolute font-['Arial:Regular',sans-serif] leading-[19.5px] left-[60.77px] not-italic text-[12px] text-center text-slate-500 top-[-1.82px] translate-x-[-50%] w-[120px]">Turn appliances on/off and extend usage limits remotely</p>
    </div>
  );
}

function CardContent5() {
  return (
    <div className="h-[170.417px] relative shrink-0 w-[160.956px]" data-name="CardContent">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid box-border content-stretch flex flex-col gap-[11.987px] h-[170.417px] items-start pb-0 pt-[19.99px] px-[19.99px] relative w-[160.956px]">
        <LandingPage21 />
        <LandingPage22 />
        <LandingPage23 />
      </div>
    </div>
  );
}

function Card5() {
  return (
    <div className="absolute bg-[rgba(255,255,255,0.8)] box-border content-stretch flex flex-col h-[172.777px] items-start left-[175.3px] p-[1.18px] rounded-[16px] top-[409.01px] w-[163.317px]" data-name="Card">
      <div aria-hidden="true" className="absolute border-[1.18px] border-slate-300 border-solid inset-0 pointer-events-none rounded-[16px] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.1),0px_1px_2px_-1px_rgba(0,0,0,0.1)]" />
      <CardContent5 />
    </div>
  );
}

function Container8() {
  return (
    <div className="h-[581.788px] relative shrink-0 w-full" data-name="Container">
      <Card />
      <Card1 />
      <Card2 />
      <Card3 />
      <Card4 />
      <Card5 />
    </div>
  );
}

function Container9() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[27.994px] h-[633.793px] items-start left-[15.99px] top-[577.1px] w-[338.62px]" data-name="Container">
      <Heading3 />
      <Container8 />
    </div>
  );
}

function Heading5() {
  return (
    <div className="h-[24.011px] relative shrink-0 w-full" data-name="Heading 3">
      <p className="absolute font-['Arial:Regular',sans-serif] leading-[24px] left-[169.45px] not-italic text-[16px] text-center text-nowrap text-slate-900 top-[-1.82px] translate-x-[-50%] whitespace-pre">How It Works</p>
    </div>
  );
}

function LandingPage24() {
  return (
    <div className="relative rounded-[3.96025e+07px] shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1),0px_4px_6px_-4px_rgba(0,0,0,0.1)] shrink-0 size-[31.996px]" data-name="LandingPage">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid box-border content-stretch flex items-center justify-center relative size-[31.996px]">
        <p className="font-['Arial:Regular',sans-serif] leading-[20px] not-italic relative shrink-0 text-[14px] text-nowrap text-white whitespace-pre">1</p>
      </div>
    </div>
  );
}

function Heading4() {
  return (
    <div className="h-[24.011px] relative shrink-0 w-full" data-name="Heading 4">
      <p className="absolute font-['Arial:Regular',sans-serif] leading-[24px] left-0 not-italic text-[16px] text-nowrap text-slate-900 top-[-1.82px] whitespace-pre">Connect Your Appliances</p>
    </div>
  );
}

function Paragraph1() {
  return (
    <div className="h-[39.981px] relative shrink-0 w-full" data-name="Paragraph">
      <p className="absolute font-['Arial:Regular',sans-serif] leading-[20px] left-0 not-italic text-[14px] text-slate-500 top-[-2px] w-[223px]">Set up monitoring for all your home appliances</p>
    </div>
  );
}

function LandingPage25() {
  return (
    <div className="h-[67.975px] relative shrink-0 w-[256.298px]" data-name="LandingPage">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid box-border content-stretch flex flex-col gap-[3.983px] h-[67.975px] items-start relative w-[256.298px]">
        <Heading4 />
        <Paragraph1 />
      </div>
    </div>
  );
}

function Container10() {
  return (
    <div className="bg-[rgba(255,255,255,0.6)] h-[102.313px] relative rounded-[12px] shrink-0 w-full" data-name="Container">
      <div aria-hidden="true" className="absolute border-[1.18px] border-slate-300 border-solid inset-0 pointer-events-none rounded-[12px]" />
      <div className="size-full">
        <div className="box-border content-stretch flex gap-[15.989px] h-[102.313px] items-start pb-[1.18px] pl-[17.169px] pr-[1.18px] pt-[17.169px] relative w-full">
          <LandingPage24 />
          <LandingPage25 />
        </div>
      </div>
    </div>
  );
}

function LandingPage26() {
  return (
    <div className="relative rounded-[3.96025e+07px] shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1),0px_4px_6px_-4px_rgba(0,0,0,0.1)] shrink-0 size-[31.996px]" data-name="LandingPage">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid box-border content-stretch flex items-center justify-center relative size-[31.996px]">
        <p className="font-['Arial:Regular',sans-serif] leading-[20px] not-italic relative shrink-0 text-[14px] text-nowrap text-white whitespace-pre">2</p>
      </div>
    </div>
  );
}

function Heading6() {
  return (
    <div className="h-[24.011px] relative shrink-0 w-full" data-name="Heading 4">
      <p className="absolute font-['Arial:Regular',sans-serif] leading-[24px] left-0 not-italic text-[16px] text-nowrap text-slate-900 top-[-1.82px] whitespace-pre">Monitor in Real-Time</p>
    </div>
  );
}

function Paragraph2() {
  return (
    <div className="h-[39.981px] relative shrink-0 w-full" data-name="Paragraph">
      <p className="absolute font-['Arial:Regular',sans-serif] leading-[20px] left-0 not-italic text-[14px] text-slate-500 top-[-2px] w-[225px]">Track electricity usage and get smart insights</p>
    </div>
  );
}

function LandingPage27() {
  return (
    <div className="h-[67.975px] relative shrink-0 w-[256.298px]" data-name="LandingPage">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid box-border content-stretch flex flex-col gap-[3.983px] h-[67.975px] items-start relative w-[256.298px]">
        <Heading6 />
        <Paragraph2 />
      </div>
    </div>
  );
}

function Container11() {
  return (
    <div className="bg-[rgba(255,255,255,0.6)] h-[102.313px] relative rounded-[12px] shrink-0 w-full" data-name="Container">
      <div aria-hidden="true" className="absolute border-[1.18px] border-slate-300 border-solid inset-0 pointer-events-none rounded-[12px]" />
      <div className="size-full">
        <div className="box-border content-stretch flex gap-[15.989px] h-[102.313px] items-start pb-[1.18px] pl-[17.169px] pr-[1.18px] pt-[17.169px] relative w-full">
          <LandingPage26 />
          <LandingPage27 />
        </div>
      </div>
    </div>
  );
}

function LandingPage28() {
  return (
    <div className="relative rounded-[3.96025e+07px] shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1),0px_4px_6px_-4px_rgba(0,0,0,0.1)] shrink-0 size-[31.996px]" data-name="LandingPage">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid box-border content-stretch flex items-center justify-center relative size-[31.996px]">
        <p className="font-['Arial:Regular',sans-serif] leading-[20px] not-italic relative shrink-0 text-[14px] text-nowrap text-white whitespace-pre">3</p>
      </div>
    </div>
  );
}

function Heading7() {
  return (
    <div className="h-[24.011px] relative shrink-0 w-full" data-name="Heading 4">
      <p className="absolute font-['Arial:Regular',sans-serif] leading-[24px] left-0 not-italic text-[16px] text-nowrap text-slate-900 top-[-1.82px] whitespace-pre">{`Save Money & Stay Safe`}</p>
    </div>
  );
}

function Paragraph3() {
  return (
    <div className="h-[39.981px] relative shrink-0 w-full" data-name="Paragraph">
      <p className="absolute font-['Arial:Regular',sans-serif] leading-[20px] left-0 not-italic text-[14px] text-slate-500 top-[-2px] w-[225px]">Automatic protection and optimized usage patterns</p>
    </div>
  );
}

function LandingPage29() {
  return (
    <div className="h-[67.975px] relative shrink-0 w-[256.298px]" data-name="LandingPage">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid box-border content-stretch flex flex-col gap-[3.983px] h-[67.975px] items-start relative w-[256.298px]">
        <Heading7 />
        <Paragraph3 />
      </div>
    </div>
  );
}

function Container12() {
  return (
    <div className="bg-[rgba(255,255,255,0.6)] h-[102.313px] relative rounded-[12px] shrink-0 w-full" data-name="Container">
      <div aria-hidden="true" className="absolute border-[1.18px] border-slate-300 border-solid inset-0 pointer-events-none rounded-[12px]" />
      <div className="size-full">
        <div className="box-border content-stretch flex gap-[15.989px] h-[102.313px] items-start pb-[1.18px] pl-[17.169px] pr-[1.18px] pt-[17.169px] relative w-full">
          <LandingPage28 />
          <LandingPage29 />
        </div>
      </div>
    </div>
  );
}

function Container13() {
  return (
    <div className="content-stretch flex flex-col gap-[15.989px] h-[338.915px] items-start relative shrink-0 w-full" data-name="Container">
      <Container10 />
      <Container11 />
      <Container12 />
    </div>
  );
}

function Container14() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[27.994px] h-[390.92px] items-start left-[15.99px] top-[1274.89px] w-[338.62px]" data-name="Container">
      <Heading5 />
      <Container13 />
    </div>
  );
}

function Heading8() {
  return (
    <div className="absolute h-[24.011px] left-[29.17px] top-[29.17px] w-[280.272px]" data-name="Heading 3">
      <p className="absolute font-['Arial:Regular',sans-serif] leading-[24px] left-[139.68px] not-italic text-[16px] text-center text-nowrap text-slate-900 top-[-1.82px] translate-x-[-50%] whitespace-pre">Ready to Get Started?</p>
    </div>
  );
}

function Paragraph4() {
  return (
    <div className="absolute h-[45.476px] left-[29.17px] top-[65.17px] w-[280.272px]" data-name="Paragraph">
      <p className="absolute font-['Arial:Regular',sans-serif] leading-[22.75px] left-[140.32px] not-italic text-[14px] text-center text-slate-500 top-[-1.82px] translate-x-[-50%] w-[246px]">Join thousands of homeowners who are already saving on their electricity bills.</p>
    </div>
  );
}

function Button1() {
  return (
    <div className="absolute bg-gradient-to-r from-[#0092b8] h-[47.984px] left-[29.17px] rounded-[16px] shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1),0px_4px_6px_-4px_rgba(0,0,0,0.1)] to-[#009689] top-[138.64px] w-[280.272px]" data-name="Button">
      <p className="absolute font-['Arial:Regular',sans-serif] leading-[20px] left-[104.06px] not-italic text-[14px] text-nowrap text-white top-[12px] whitespace-pre">Get Started</p>
    </div>
  );
}

function Paragraph5() {
  return (
    <div className="absolute h-[16.007px] left-[29.17px] top-[198.61px] w-[280.272px]" data-name="Paragraph">
      <p className="absolute font-['Arial:Regular',sans-serif] leading-[16px] left-[139.85px] not-italic text-[12px] text-center text-nowrap text-slate-500 top-[-2.18px] translate-x-[-50%] whitespace-pre">Free to start • No credit card required</p>
    </div>
  );
}

function Container15() {
  return (
    <div className="absolute bg-[rgba(255,255,255,0.8)] h-[243.795px] left-[15.99px] rounded-[16px] top-[1729.8px] w-[338.62px]" data-name="Container">
      <div aria-hidden="true" className="absolute border-[#a2f4fd] border-[1.18px] border-solid inset-0 pointer-events-none rounded-[16px] shadow-[0px_20px_25px_-5px_rgba(0,0,0,0.1),0px_8px_10px_-6px_rgba(0,0,0,0.1)]" />
      <Heading8 />
      <Paragraph4 />
      <Button1 />
      <Paragraph5 />
    </div>
  );
}

function Button2() {
  return (
    <div className="h-[24.011px] relative shrink-0 w-[98.053px]" data-name="Button">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid box-border h-[24.011px] relative w-[98.053px]">
        <p className="absolute font-['Arial:Regular',sans-serif] leading-[24px] left-0 not-italic text-[#0092b8] text-[16px] text-nowrap top-[-1.82px] whitespace-pre">Privacy Policy</p>
      </div>
    </div>
  );
}

function Text1() {
  return (
    <div className="h-[24.011px] relative shrink-0 w-[2.877px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid box-border h-[24.011px] relative w-[2.877px]">
        <p className="absolute font-['Arial:Regular',sans-serif] leading-[16px] left-px not-italic text-[12px] text-center text-nowrap text-slate-500 top-[-2.18px] translate-x-[-50%] whitespace-pre">|</p>
      </div>
    </div>
  );
}

function Button3() {
  return (
    <div className="h-[24.011px] relative shrink-0 w-[141.353px]" data-name="Button">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid box-border h-[24.011px] relative w-[141.353px]">
        <p className="absolute font-['Arial:Regular',sans-serif] leading-[24px] left-0 not-italic text-[#0092b8] text-[16px] text-nowrap top-[-1.82px] whitespace-pre">{`Terms & Conditions`}</p>
      </div>
    </div>
  );
}

function Container16() {
  return (
    <div className="h-[24.011px] relative shrink-0 w-full" data-name="Container">
      <div className="flex flex-row justify-center size-full">
        <div className="content-stretch flex gap-[15.989px] h-[24.011px] items-start justify-center relative w-full">
          <Button2 />
          <Text1 />
          <Button3 />
        </div>
      </div>
    </div>
  );
}

function Paragraph6() {
  return (
    <div className="h-[32.014px] relative shrink-0 w-full" data-name="Paragraph">
      <p className="absolute font-['Arial:Regular',sans-serif] leading-[16px] left-[169.65px] not-italic text-[12px] text-center text-slate-500 top-[-2.18px] translate-x-[-50%] w-[321px]">© 2025 SmartWatts. Smart electricity monitoring for modern homes.</p>
    </div>
  );
}

function Container17() {
  return (
    <div className="content-stretch flex flex-col gap-[11.987px] h-[68.012px] items-start relative shrink-0 w-full" data-name="Container">
      <Container16 />
      <Paragraph6 />
    </div>
  );
}

function Container18() {
  return (
    <div className="absolute box-border content-stretch flex flex-col h-[117.176px] items-start left-0 pb-0 pt-[25.172px] px-[15.989px] top-[2021.58px] w-[370.598px]" data-name="Container">
      <div aria-hidden="true" className="absolute border-[#a2f4fd] border-[1.18px_0px_0px] border-solid inset-0 pointer-events-none" />
      <Container17 />
    </div>
  );
}

export default function Start() {
  return (
    <div className="relative size-full" data-name="Start" style={{ backgroundImage: "linear-gradient(99.8183deg, rgb(236, 254, 255) 0%, rgb(239, 246, 255) 50%, rgb(240, 253, 250) 100%), linear-gradient(90deg, rgb(240, 249, 255) 0%, rgb(240, 249, 255) 100%)" }}>
      <Container2 />
      <Container7 />
      <Container9 />
      <Container14 />
      <Container15 />
      <Container18 />
    </div>
  );
}