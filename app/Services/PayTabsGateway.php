<?php

namespace App\Services;

use Paytabs\Sdk\Enums\TranClass;
use Paytabs\Sdk\Enums\TranType;
use Paytabs\Sdk\Http\Http;
use Paytabs\Sdk\Paytabs;
use Paytabs\Sdk\Profile\ProfilesFactory;
use Paytabs\Sdk\Request\Payload\Parts\CustomerDetails;
use Paytabs\Sdk\Request\Payload\PayloadsFactory;
use Paytabs\Sdk\Request\RequestsFactory;
use Symfony\Component\HttpFoundation\RedirectResponse;

class PayTabsGateway
{
    public function redirect(string $region, int|string $profileId, string $serverKey, string $cartId, float $amount, string $currency, string $description, string $name, string $email, string $phone, string $returnUrl, string $callbackUrl): RedirectResponse
    {
        $profile = ProfilesFactory::createProfile($region, (int) $profileId, $serverKey);
        $customer = CustomerDetails::init($name, $phone, $email)->setAddress('SA', 'State', 'City', 'Address', '12345');
        $customer->ip = request()->ip();
        $payload = PayloadsFactory::createHostedPage()
            ->buildTransaction(TranType::Sale, TranClass::Ecom)
            ->buildCart($cartId, $currency, $amount, $description)
            ->buildCustomerDetails($customer)
            ->buildURLs($returnUrl, $callbackUrl)
            ->buildPaypageConfig('en');
        // Each request has its own profile; credentials are never cached between tenants.
        $response = Paytabs::getInstance($profile, app(Http::class))
            ->setRequest(RequestsFactory::createPaymentRequest($payload))->submit();
        if (!$response->isRedirect()) {
            throw new \RuntimeException('PayTabs did not return a hosted payment URL.');
        }
        $url = $response->getRedirect()->redirect_url;
        if (filter_var($url, FILTER_VALIDATE_URL) === false || parse_url($url, PHP_URL_SCHEME) !== 'https') {
            throw new \RuntimeException('Invalid PayTabs payment URL.');
        }
        return new RedirectResponse($url);
    }
}
