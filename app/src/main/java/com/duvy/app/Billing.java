package com.duvy.app;

import android.app.Activity;
import android.webkit.WebView;
import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.PurchasesUpdatedListener;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.json.JSONArray;
import org.json.JSONObject;

/** Google Play Billing bridge: two monthly subscriptions. Results go back to the page via window.__bill(json). */
class Billing implements PurchasesUpdatedListener {
    static final String[] SKUS = {"duvy_plus_couple", "duvy_plus_friends"};
    private final Activity act;
    private final WebView web;
    private BillingClient client;
    private final Map<String, ProductDetails> details = new HashMap<>();

    Billing(Activity a, WebView w) { act = a; web = w; }

    private void send(JSONObject o) {
        final String js = "window.__bill && window.__bill(" + o + ")";
        act.runOnUiThread(() -> web.evaluateJavascript(js, null));
    }

    private void err(String type, String msg) {
        try { send(new JSONObject().put("type", type).put("error", msg)); } catch (Exception ignored) {}
    }

    /** Runs r once the client is connected. */
    private void ready(Runnable r, String errType) {
        if (client != null && client.isReady()) { r.run(); return; }
        client = BillingClient.newBuilder(act).setListener(this)
            .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build()).build();
        client.startConnection(new BillingClientStateListener() {
            @Override public void onBillingSetupFinished(BillingResult br) {
                if (br.getResponseCode() == BillingClient.BillingResponseCode.OK) r.run();
                else err(errType, "setup " + br.getResponseCode());
            }
            @Override public void onBillingServiceDisconnected() { }
        });
    }

    void products() {
        ready(() -> {
            List<QueryProductDetailsParams.Product> list = new ArrayList<>();
            for (String s : SKUS) list.add(QueryProductDetailsParams.Product.newBuilder().setProductId(s).setProductType(BillingClient.ProductType.SUBS).build());
            client.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(list).build(), (br, pds) -> {
                try {
                    JSONObject out = new JSONObject().put("type", "products");
                    JSONObject prices = new JSONObject();
                    for (ProductDetails pd : pds) {
                        details.put(pd.getProductId(), pd);
                        List<ProductDetails.SubscriptionOfferDetails> offers = pd.getSubscriptionOfferDetails();
                        if (offers != null && !offers.isEmpty())
                            prices.put(pd.getProductId(), lastPrice(offers.get(0)));
                    }
                    send(out.put("prices", prices));
                } catch (Exception e) { err("products", String.valueOf(e)); }
            });
        }, "products");
    }

    private static String lastPrice(ProductDetails.SubscriptionOfferDetails o) {
        List<ProductDetails.PricingPhase> ph = o.getPricingPhases().getPricingPhaseList();
        return ph.get(ph.size() - 1).getFormattedPrice();
    }

    void buy(String sku, String account) {
        ready(() -> {
            ProductDetails pd = details.get(sku);
            if (pd == null || pd.getSubscriptionOfferDetails() == null || pd.getSubscriptionOfferDetails().isEmpty()) { err("buy", "no product"); return; }
            List<BillingFlowParams.ProductDetailsParams> pl = new ArrayList<>();
            pl.add(BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(pd)
                .setOfferToken(pd.getSubscriptionOfferDetails().get(0).getOfferToken()).build());
            BillingFlowParams p = BillingFlowParams.newBuilder().setProductDetailsParamsList(pl).setObfuscatedAccountId(account).build();
            act.runOnUiThread(() -> {
                BillingResult br = client.launchBillingFlow(act, p);
                if (br.getResponseCode() != BillingClient.BillingResponseCode.OK) err("buy", "launch " + br.getResponseCode());
            });
        }, "buy");
    }

    void restore() {
        ready(() -> client.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.SUBS).build(),
            (br, list) -> sendPurchases(list, "restore")), "restore");
    }

    void ack(String token) {
        ready(() -> client.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder().setPurchaseToken(token).build(), br -> { }), "ack");
    }

    @Override public void onPurchasesUpdated(BillingResult br, List<Purchase> list) {
        if (br.getResponseCode() == BillingClient.BillingResponseCode.OK && list != null) sendPurchases(list, "purchase");
        else if (br.getResponseCode() == BillingClient.BillingResponseCode.USER_CANCELED) err("cancel", "canceled");
        else err("buy", "code " + br.getResponseCode());
    }

    private void sendPurchases(List<Purchase> list, String kind) {
        try {
            JSONArray arr = new JSONArray();
            if (list != null) for (Purchase p : list) {
                JSONObject o = new JSONObject().put("token", p.getPurchaseToken()).put("acked", p.isAcknowledged())
                    .put("state", p.getPurchaseState() == Purchase.PurchaseState.PURCHASED ? "purchased" : "pending");
                if (!p.getProducts().isEmpty()) o.put("sku", p.getProducts().get(0));
                arr.put(o);
            }
            send(new JSONObject().put("type", "purchases").put("kind", kind).put("list", arr));
        } catch (Exception e) { err("purchases", String.valueOf(e)); }
    }
}
