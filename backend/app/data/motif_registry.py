from __future__ import annotations

from ..schemas import MotifDefinition


MOTIF_REGISTRY: list[MotifDefinition] = [
    MotifDefinition(type="farMountain", displayName="Distant mountain", layer=2, requiredAnchors=["mountainZones"], triggerFeatures=["mid"]),
    MotifDefinition(type="mainMountain", displayName="Main mountain", layer=4, requiredAnchors=["mountainZones"], triggerFeatures=["bass", "mid"]),
    MotifDefinition(type="cloudMist", displayName="Cloud and mountain mist", layer=5, requiredAnchors=["cloudZones", "mountainZones"], triggerFeatures=["volume", "mid"]),
    MotifDefinition(type="waterfall", displayName="Mountain waterfall", layer=6, requiredAnchors=["waterfall", "riverPath"], triggerFeatures=["treble"]),
    MotifDefinition(type="river", displayName="Ink river", layer=6, requiredAnchors=["riverPath", "waterZones"], triggerFeatures=["treble"]),
    MotifDefinition(type="boat", displayName="Mist boat", layer=7, requiredAnchors=["boatRoutes", "waterZones"], triggerFeatures=["stillness"]),
    MotifDefinition(type="birdGroup", displayName="Flying birds", layer=8, requiredAnchors=["birdRoutes", "cloudZones"], triggerFeatures=["treble"]),
    MotifDefinition(type="fishShadow", displayName="Fish shadow", layer=7, requiredAnchors=["waterZones"], triggerFeatures=["treble"]),
    MotifDefinition(type="localRipple", displayName="Local water ripple", layer=7, requiredAnchors=["waterZones"], triggerFeatures=["treble"]),
    MotifDefinition(type="rain", displayName="Fine rain", layer=8, requiredAnchors=["cloudZones"], triggerFeatures=["treble"]),
    MotifDefinition(type="reed", displayName="Reed", layer=7, requiredAnchors=["shoreZones"], triggerFeatures=["mid"]),
    MotifDefinition(type="bridgeDetail", displayName="Bridge detail", layer=6, requiredAnchors=["shoreZones", "waterZones"], triggerFeatures=["stillness"]),
    MotifDefinition(type="inkSplash", displayName="Heavy ink splash", layer=9, requiredAnchors=["mountainZones"], triggerFeatures=["bass"]),
    MotifDefinition(type="pineTree", displayName="Pine tree", layer=6, requiredAnchors=["forestZones", "mountainZones"], triggerFeatures=["mid"]),
]
