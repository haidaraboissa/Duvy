/* Rename the friends group from the group settings screen */
Object.assign(T.ar, {fr_rename:"اسم المجموعة", fr_rename_save:"حفظ الاسم", fr_renamed:"انغيّر اسم المجموعة ✅", fr_rename_bad:"اكتب اسم من 1 إلى 30 حرف"});
Object.assign(T.en, {fr_rename:"Group name", fr_rename_save:"Save name", fr_renamed:"Group renamed ✅", fr_rename_bad:"Enter a name of 1 to 30 characters"});
{
  const prev = showFriendSettings;
  showFriendSettings = function(){
    prev();
    const anchor = $("finv"); if (!anchor || !friendGroup) return;
    const box = el("div","card");
    const inp = el("input"); inp.maxLength = 30; inp.value = friendGroup.name || ""; inp.setAttribute("aria-label", t("fr_rename")); inp.id = "grpname";
    const lab = el("b","",t("fr_rename")), btn = el("button","alt",t("fr_rename_save"));
    btn.onclick = () => {
      const v = inp.value.trim();
      if (!v || v.length > 30) return toast(t("fr_rename_bad"), ()=>{});
      run(btn, async()=>{ await rpc("rename_group", {p_name:v}); friendGroup = await rpc("my_group") || friendGroup; toast(t("fr_renamed"), ()=>{}); });
    };
    box.append(lab, inp, btn);
    anchor.before(box);
  };
}
