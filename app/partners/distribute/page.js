"use client";

import Footer from "@/Components/home/Footer";
import Header from "@/Components/home/Header";
import CallToActionSection from "@/Components/partners/distributors/CallToActionSection";
import DistributorHeader from "@/Components/partners/distributors/DistributorHeader";
import DistributorHero from "@/Components/partners/distributors/DistributorHero";
import ImpactStatsSection from "@/Components/partners/distributors/ImpactStatsSection";
import InteractiveGlobe from "@/Components/partners/distributors/InteractiveGlobe";
import LocalStoriesHeader from "@/Components/partners/distributors/LocalStoriesHeader";
import MoreStoriesSection from "@/Components/partners/distributors/MoreStoriesSection";
import { getDistributorData } from "@/lib/api/distributorData";
import React, { Suspense, useEffect, useState } from "react";

function page() {
  const [distriLogo, setDistriLogo] = useState([]);
  const [distriGlobal, setDistriGlobal] = useState([]);

  useEffect(() => {
    const DistData = () => {
      getDistributorData()
        .then((data) => {
          setDistriLogo(data?.distributor_logo);
          setDistriGlobal(data?.distributor_data);
        })
        .catch((error) => {
          console.log("DISTRI_DATA_ERROR", error);
        })
        .finally(() => {});
    };
    DistData();
  }, []);

  return (
    <div>
      {/* <DistributorHeader /> */}
      <Header />
      <DistributorHero POSTER_DATA={distriLogo} />
      <ImpactStatsSection />
      <InteractiveGlobe MARKERS={distriGlobal} />
      <MoreStoriesSection />
      <Suspense fallback={null}>
        <CallToActionSection />
      </Suspense>
      <Footer />
    </div>
  );
}

export default page;
